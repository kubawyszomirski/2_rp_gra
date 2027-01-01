// Polish foreign policy (Z — 2.27): the hidden state of the relations of Poland with its neighbours and with the West, the four events
// of chapter I (the recognition of the eastern border in 1923, the raid on Stołpce in 1924, Beneš in Warsaw and Locarno in 1925), the
// two events of chapter II (Z — 2.28: the officers from Prague in April 1927 and the dispute with Lithuania in December 1927), the five events
// of chapter III (Z — 2.29: the pact with Moscow in August 1932, the pact of friendship with Czechoslovakia in February 1933, the declaration
// with Germany in February 1934, the minorities treaty in September 1934 and the eastern pact in October 1934), the events of chapter IV
// (Z — 2.30: the loan from France and Spain in the autumn of 1936, Lithuania in March 1938, Zaolzie in October 1938, the demands of Hitler, the
// broken agreement and the last days of peace in 1939), four pages of news from the world, the concessions to Hitler (Z — 2.31, alternate
// history: Gdańsk in the winter and Pomerania in the summer of 1939), the alliance of the authoritarian right with Hitler (Z — 2.32, alternate
// history: the pact of January 1939 and the four events that follow it), the alliance with Czechoslovakia and the war of autumn 1938 (Z — 2.33,
// alternate history: the Poles beyond the Olza, the proposal of Prague and its call), the army (Z — 2.34: the four
// cards of 1936–1939 on its readiness), the alliance with the Soviet Union (Z — 2.35, alternate history: the pact of mutual assistance, the
// Comintern, the air force, the garrisons and the coup), the strong West (Z — 2.36, alternate history: the talks of the staffs in Paris in May 1939
// and the passage of the Red Army in August 1939), the card
// „Sprawy zagraniczne” of our premier and the news from abroad on the month page. The premier decides on foreign policy: PPS itself
// with its own premier; under another one it leaves the matter to him, persuades him or threatens to leave the cabinet. The numbers are gameplay simplifications (P), never
// shown to the player.
//
// Plain JavaScript without dependencies, like polish_rules.js. `npm run build` copies it to out/html/; the page loads it after
// polish_security.js as `window.PolishForeign`, and Node tests load it with require().
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./polish_rules.js'), require('./polish_electorate.js'), require('./polish_economy.js'),
      require('./polish_government.js'), require('./polish_projects.js'), require('./polish_party.js'), require('./polish_politics.js'),
      require('./polish_security.js'));
  } else {
    root.PolishForeign = factory(root.PolishRules, root.PolishElectorate, root.PolishEconomy, root.PolishGovernment, root.PolishProjects,
      root.PolishParty, root.PolishPolitics, root.PolishSecurity);
  }
}(typeof self !== 'undefined' ? self : this, function (rules, electorate, economy, government, projects, party, politics, security) {
  'use strict';

  if (!rules || !electorate || !economy || !government || !projects || !party || !politics || !security) {
    throw new Error('PolishForeign needs polish_rules.js, polish_electorate.js, polish_economy.js, polish_government.js, polish_projects.js, polish_party.js, polish_politics.js and polish_security.js first');
  }

  const clip = (value, low, high) => Math.max(low, Math.min(high, value));
  const L = rules.L, T = rules.timeOf;
  const OK = Object.freeze({available: true, reason: ''});
  const no = reason => ({available: false, reason: reason});

  // ---- The hidden state ----------------------------------------------------------------------------------------------

  // Z — 2.27 (P): `west` (the alliance with the West) and `army` (the readiness of the army) are 0–100; the ladders are 0–3 — `prague`:
  // 1 the trade and arbitration agreements, 2 the cooperation of the staffs, 3 a defensive alliance; `moscow`: 1 the non-aggression pact,
  // 2 the pact of mutual assistance, 3 the garrisons of the Red Army (Z — 2.35);
  // `berlin` (Z — 2.31): 1 Gdańsk and the road across Pomerania given up to Germany, 2 all Pomerania given up.
  const START = Object.freeze({west: 50, army: 20, prague: 0, moscow: 0, berlin: 0});
  const LIMITS = Object.freeze({west: 100, army: 100, prague: 3, moscow: 3, berlin: 3});
  // The months in which each event may come: [first, last].
  const WINDOWS = Object.freeze({border_1923: Object.freeze([T(1923, 3), T(1923, 5)]), stolpce: Object.freeze([T(1924, 8), T(1924, 8)]),
    benes: Object.freeze([T(1925, 4), T(1925, 4)]), locarno: Object.freeze([T(1925, 10), T(1925, 12)]),
    prague_staffs: Object.freeze([T(1927, 4), T(1927, 4)]), lithuania: Object.freeze([T(1927, 12), T(1927, 12)]),
    moscow_pact: Object.freeze([T(1932, 8), T(1932, 8)]), prague_friendship: Object.freeze([T(1933, 2), T(1933, 2)]),
    berlin_declaration: Object.freeze([T(1934, 2), T(1934, 2)]), minorities_treaty: Object.freeze([T(1934, 9), T(1934, 9)]),
    eastern_pact: Object.freeze([T(1934, 10), T(1934, 10)]),
    // Z — 2.30: a page of news has a second month, for a game in which another event took its month (a strike that begins at once).
    hitler_chancellor: Object.freeze([T(1933, 2), T(1933, 3)]), rhineland: Object.freeze([T(1936, 3), T(1936, 4)]),
    french_loan: Object.freeze([T(1936, 9), T(1936, 9)]), spain_aid: Object.freeze([T(1936, 10), T(1936, 10)]), spain_arms: Object.freeze([T(1936, 10), T(1936, 10)]),
    anschluss: Object.freeze([T(1938, 3), T(1938, 4)]), kowno: Object.freeze([T(1938, 3), T(1938, 3)]),
    sudetes: Object.freeze([T(1938, 10), T(1938, 11)]), zaolzie: Object.freeze([T(1938, 10), T(1938, 10)]),
    hitler_demands: Object.freeze([T(1939, 1), T(1939, 1)]), hitler_breaks: Object.freeze([T(1939, 5), T(1939, 5)]), last_days: Object.freeze([T(1939, 8), T(1939, 8)]),
    // Z — 2.31: the pages of a cabinet that gave up Gdańsk or Pomerania have a second month, like the pages of news.
    gdansk_ceded: Object.freeze([T(1939, 2), T(1939, 3)]), pomerania_demand: Object.freeze([T(1939, 6), T(1939, 6)]), pomerania_ceded: Object.freeze([T(1939, 7), T(1939, 8)]),
    // Z — 2.32: the alliance of the authoritarian right with Hitler.
    pact: Object.freeze([T(1939, 2), T(1939, 3)]), pact_strike: Object.freeze([T(1939, 3), T(1939, 4)]),
    pact_officers: Object.freeze([T(1939, 6), T(1939, 7)]), pact_coup: Object.freeze([T(1939, 7), T(1939, 8)]),
    // Z — 2.33: the alliance with Czechoslovakia; the accord on the Poles beyond the Olza has no fixed month.
    olza: Object.freeze([T(1935, 7), T(1938, 7)]), prague_alliance: Object.freeze([T(1938, 4), T(1938, 5)]), prague_call: Object.freeze([T(1938, 9), T(1938, 9)]),
    // Z — 2.34: the army; each card has two months.
    army_money_36: Object.freeze([T(1936, 11), T(1936, 12)]), army_money_37: Object.freeze([T(1937, 11), T(1937, 12)]), army_money_38: Object.freeze([T(1938, 11), T(1938, 12)]),
    army_command: Object.freeze([T(1938, 1), T(1938, 2)]), army_people: Object.freeze([T(1938, 6), T(1938, 7)]), army_plan: Object.freeze([T(1939, 3), T(1939, 4)]),
    // Z — 2.35: the alliance with the Soviet Union.
    comintern: Object.freeze([T(1938, 11), T(1939, 1)]), soviet_air: Object.freeze([T(1939, 2), T(1939, 4)]), soviet_garrisons: Object.freeze([T(1939, 5), T(1939, 7)]),
    soviet_coup: Object.freeze([T(1939, 4), T(1939, 8)]),
    // Z — 2.36: the strong West; the talks in Paris have a second month for a cabinet that is still being formed in the first one.
    paris_talks: Object.freeze([T(1939, 5), T(1939, 6)]), passage: Object.freeze([T(1939, 8), T(1939, 8)])});
  // Z — 2.28: the chapter in which an event may come; the others belong to chapter I.
  const EVENT_CHAPTER = Object.freeze({prague_staffs: 2, lithuania: 2,
    moscow_pact: 3, prague_friendship: 3, berlin_declaration: 3, minorities_treaty: 3, eastern_pact: 3,
    hitler_chancellor: 3, rhineland: 4, french_loan: 4, spain_aid: 4, spain_arms: 4, anschluss: 4, kowno: 4, sudetes: 4, zaolzie: 4,
    hitler_demands: 4, hitler_breaks: 4, last_days: 4, gdansk_ceded: 4, pomerania_demand: 4, pomerania_ceded: 4,
    pact: 4, pact_strike: 4, pact_officers: 4, pact_coup: 4, olza: 4, prague_alliance: 4, prague_call: 4,
    army_money_36: 4, army_money_37: 4, army_money_38: 4, army_command: 4, army_people: 4, army_plan: 4,
    comintern: 4, soviet_air: 4, soviet_garrisons: 4, soviet_coup: 4,
    paris_talks: 4, passage: 4});
  // The historical course for a game that meets this module later (an older save): what each date has already settled. Its event is marked
  // as done, so that it does not come again with the same effect. Later releases extend the list.
  const HISTORICAL_COURSE = Object.freeze([
    Object.freeze({from: WINDOWS.border_1923[0], event: 'border_1923', set: Object.freeze({west: 55})}),
    Object.freeze({from: WINDOWS.stolpce[0], event: 'stolpce', set: Object.freeze({army: 23, kop: true})}),
    Object.freeze({from: WINDOWS.benes[0], event: 'benes', set: Object.freeze({prague: 1})}),
    Object.freeze({from: WINDOWS.locarno[0], event: 'locarno', set: Object.freeze({west: 45})}),
    Object.freeze({from: WINDOWS.prague_staffs[0], event: 'prague_staffs', set: Object.freeze({prague: 2, army: 25})}),
    Object.freeze({from: WINDOWS.lithuania[0], event: 'lithuania', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.moscow_pact[0], event: 'moscow_pact', set: Object.freeze({moscow: 1, west: 43})}),
    Object.freeze({from: WINDOWS.hitler_chancellor[0], event: 'hitler_chancellor', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.prague_friendship[0], event: 'prague_friendship', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.berlin_declaration[0], event: 'berlin_declaration', set: Object.freeze({west: 38, prague: 1})}),
    Object.freeze({from: WINDOWS.minorities_treaty[0], event: 'minorities_treaty', set: Object.freeze({west: 35})}),
    Object.freeze({from: WINDOWS.eastern_pact[0], event: 'eastern_pact', set: Object.freeze({west: 30})}),
    Object.freeze({from: WINDOWS.rhineland[0], event: 'rhineland', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.french_loan[0], event: 'french_loan', set: Object.freeze({west: 35, army: 29})}),
    Object.freeze({from: WINDOWS.spain_aid[0], event: 'spain_aid', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.spain_arms[0], event: 'spain_arms', set: Object.freeze({army: 31})}),
    Object.freeze({from: WINDOWS.anschluss[0], event: 'anschluss', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.kowno[0], event: 'kowno', set: Object.freeze({west: 30, lithuania_relations: true})}),
    Object.freeze({from: WINDOWS.prague_alliance[0], event: 'prague_alliance', set: Object.freeze({})}),
    // Z — 2.33: the accord on the Poles beyond the Olza may come until the end of its window, so only then is it settled.
    Object.freeze({from: WINDOWS.olza[1], event: 'olza', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.prague_call[0], event: 'prague_call', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.sudetes[0], event: 'sudetes', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.zaolzie[0], event: 'zaolzie', set: Object.freeze({west: 20, zaolzie: 'taken'})}),
    Object.freeze({from: WINDOWS.hitler_demands[0], event: 'hitler_demands', set: Object.freeze({demands: 'secret'})}),
    Object.freeze({from: WINDOWS.gdansk_ceded[0], event: 'gdansk_ceded', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.pact[0], event: 'pact', set: Object.freeze({})}),
    Object.freeze({from: T(1939, 3), event: 'spring_1939', set: Object.freeze({west: 40, army: 36, guarantee: T(1939, 3)})}),
    Object.freeze({from: WINDOWS.pact_strike[0], event: 'pact_strike', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.hitler_breaks[0], event: 'hitler_breaks', set: Object.freeze({west: 35})}),
    Object.freeze({from: WINDOWS.paris_talks[0], event: 'paris_talks', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.pomerania_demand[0], event: 'pomerania_demand', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.pact_officers[0], event: 'pact_officers', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.pomerania_ceded[0], event: 'pomerania_ceded', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.pact_coup[0], event: 'pact_coup', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.passage[0], event: 'passage', set: Object.freeze({passage: 'refused'})}),
    Object.freeze({from: WINDOWS.last_days[0], event: 'last_days', set: Object.freeze({})}),
  ]);
  function applyHistoricalCourse(F, t) {
    for (const step of HISTORICAL_COURSE) {
      if (t < step.from) continue;
      Object.assign(F, step.set);
      F.done[step.event] = {t: step.from, choice: 'historical'};
    }
    return F;
  }
  // The state, created at the first call with the course of the month `t`.
  function state(S, t) {
    if (!S.foreign) {
      S.foreign = applyHistoricalCourse(Object.assign({}, START, {moscow_talks: 0, prague_offer: false, prague_plan: false, prague_friendship: false, prague_blocked_until: null, kop: false,
        lithuania_open: false,
        // Z — 2.30: chapter IV. A save of 2.27–2.29 has none of these fields, so every reader takes undefined as the default.
        loan: null, loan_at: null, loan_delivered: false, loan_stopped: false, spain: null, spain_checked: false, lithuania_relations: false, kowno_talks: null,
        zaolzie: null, zaolzie_talks: null, zaolzie_condemned: false, demands: null, demands_ours: false,
        // Z — 2.31: the concessions to Hitler; a save of 2.27–2.30 has none of these fields, and undefined means no concession.
        concession: null, concede: null, concede2: null, army_shift: 0, plot_due: null, guarantee: null,
        // Z — 2.32: the pact with Hitler; a save of 2.27–2.31 has none of these fields, and undefined means no pact.
        ally: null, pact_front: null, pact_plot: null,
        // Z — 2.33: the alliance with Czechoslovakia; a save of 2.27–2.32 has none of these fields, and undefined means the default.
        olza: null, olza_by: null, alliance_closed: false, prague_proposal: null, prague_call: null, war38: null,
        // Z — 2.34: the army; a save of 2.27–2.33 has none of these fields, and undefined means the default.
        army_orders: [], army_raise_years: [], army_cut_years: [], army_early: 0, army_money: [], army_cuts: [], army_goodwill: 0, army_command: null,
        battalions: false, war_plan: null, army_note_t: null,
        // Z — 2.35: the alliance with the Soviet Union; a save of 2.27–2.34 has none of these fields, and undefined means the default.
        mutual: null, mutual_closed: false, comintern: null, comintern_t: null, air: null, air_t: null, air_gone: null, garrisons: null, garrisons_t: null,
        soviet_coup: null, army_moscow: 0,
        // Z — 2.36: the strong West; a save of 2.27–2.35 has none of these fields, and undefined means the default.
        paris: null, passage: null, convention: false,
        card_used_at: null, done: {}, log: [], notes: [], notes_t: null}), t || 0);
    }
    return S.foreign;
  }
  function change(F, t, key, delta, reason) {
    const before = F[key];
    F[key] = clip(before + delta, 0, LIMITS[key]);
    F.log.push({t: t, key: key, delta: F[key] - before, reason: reason});
    return F[key];
  }

  // ---- Who decides ---------------------------------------------------------------------------------------------------

  const cabinetActive = S => !!S && !!S.cabinet && S.cabinet.status === 'active';
  const inCabinet = S => cabinetActive(S) && S.cabinet.pps_mode === 'member';
  // Z — 2.27: the premier decides on foreign policy. PPS decides itself only with its own premier; with ministers under another premier (a
  // cabinet of the sanacja included) it may leave the matter to him, persuade him or threaten to leave the cabinet.
  // Z — 2.46: our premier of the Government of National Defence of 1939 left foreign affairs and the army to the sanacja (cabinet.camp_foreign).
  const leads = S => inCabinet(S) && S.cabinet.party === 'pps' && !S.cabinet.camp_foreign;
  const partner = S => inCabinet(S) && !leads(S);
  // Whose relation is „the relation with the premier”: his party, or a non-party premier himself (as convinceChance of PolishGovernment).
  function premierActor(S) {
    if (!cabinetActive(S)) return null;
    return S.cabinet.sanacja ? projects.governmentActor(S) : S.cabinet.camp_foreign ? 'bbwr' : S.cabinet.party || S.cabinet.pm;
  }

  // ---- Common steps of the answers --------------------------------------------------------------------------------------

  const chapterRuns = (Q, number) => !!Q && !!Q.S && !!Q.S.chapter && !!Q.polish_politics_rules && Q.S.chapter.status !== 'ended' && rules.chapterNumber(Q.S) === number;
  const eventOpen = (Q, id) => chapterRuns(Q, EVENT_CHAPTER[id] || 1) && Q.time >= WINDOWS[id][0] && Q.time <= WINDOWS[id][1] && !(Q.S.foreign && Q.S.foreign.done[id]);
  const cash = (S, cost) => projects.partyCashStatus(S, cost);
  function pay(S, cost) {
    S.party_orgs.cash = Math.max(0, Math.round((S.party_orgs.cash - cost) * 1e6) / 1e6);
  }
  // Z — 2.47 (decision 7 A of 1 I 2027): the talks of our own cabinet with other states are paid from the budget of the state, not by the party.
  const treasury = (Q, cost) => projects.affordStatus(Q, cost);
  const payState = (Q, cost, cause, en, pl) => economy.changePool(Q.S, -cost, Q.time, cause, en, pl);
  // `cap` is the most points that one cell may lose or gain (3 by default, PolishElectorate.shiftPps).
  const moveVoters = (Q, national, cap) => {
    if (!electorate.hasCells(Q.S)) return;
    electorate.shiftPps(Q.S, cell => cell.identity_id === 'polish', national, cap);
    electorate.writeClassMirrors(Q);
  };
  // The trust of the minorities in PPS: the same recipients and field as the trust of the project border_protection (settleRewards of
  // polish_party.js), at once.
  function minoritiesTrust(Q, delta) {
    if (!electorate.hasCells(Q.S)) return;
    electorate.changeCells(Q.S, electorate.filterOfList(projects.PROJECT_TYPES.border_protection.beneficiaries), {trust_pps: delta});
    electorate.writeClassMirrors(Q);
  }
  const hasRelation = (S, id) => !!id && Object.prototype.hasOwnProperty.call(S.actors.relations, id);
  const dissent = (Q, list, cause) => government.factionReactions(Q, list.filter(r => Q.S.actors.pps.factions[r.faction]).map(r => Object.assign({}, r)),
    {id: cause, kind: 'foreign_policy', reverse: null});
  // An answer of an event: refused when it is not open, then the effects, the record of the answer (`run` may add to it) and the action
  // without the month.
  function answer(Q, id, choice, due, status, run) {
    if (!due(Q)) throw new Error('PolishForeign: the event ' + id + ' is not due');
    const st = status(Q, choice);
    if (!st.available) throw new Error('PolishForeign: ' + id + '.' + choice + ': ' + st.reason);
    party.syncMirrors(Q);
    government.syncRelations(Q);
    const F = state(Q.S, WINDOWS[id][0] - 1), record = {t: Q.time, choice: choice}, text = run(F, 'foreign:' + id + ':' + choice, record);
    F.done[id] = record;
    Q.S.history.actions.push({t: Q.time, action_id: 'event.foreign.' + id + '.' + choice, cost_t: 0});
    party.writeMirrors(Q);
    return text;
  }
  // A reform of the card „Kresy i mniejszości” decided on an event: the same conditions and effects (extra.event of PolishProjects). Returns
  // what the reform adds to its result — the objections of the partners and of the clubs.
  const KRESY = 'minorities_kresy', EVENT = Object.freeze({event: true});
  function kresyReform(Q, option) {
    const out = projects.chooseOption(Q, KRESY, option, EVENT), page = String(Q.pl_gc_result || '');
    Q.pl_gc_result = '';
    const lines = out && out.text ? page.split('<br>') : [], added = lines.findIndex(line => out.text.indexOf(line) < 0);
    return added < 0 ? '' : '<br>' + lines.slice(added).join('<br>');
  }

  // ---- Under another premier -------------------------------------------------------------------------------------------------

  // Z — 2.27 (P): the answers of PPS on an event while another party's premier decides. Persuading him costs the resources of
  // convinceCabinet (PolishGovernment) and has its chance: the relation with the premier; the threat works only when the cabinet has no
  // majority without PPS, and then always, but it costs the relation with him. Z — 2.28 (the user: „zalezy od naszej sily”): a cabinet of
  // the sanacja gives way as on the card „Cena miejsca w rządzie” (PolishSecurity.resistChance): for certain when Piłsudski needs the
  // votes of PPS, otherwise by the chance that the strength of our unions and the Milicja makes.
  const PARTNER_CHOICES = Object.freeze(['leave', 'persuade', 'threat']);
  const PARTNER = Object.freeze({cost: government.CONVINCE_COST, threat: -3});
  // Who the premier is for PPS: 'party', 'pilsudski', 'sanacja', or 'none' for a non-party premier without a recorded relation.
  function premierKind(S) {
    const actor = premierActor(S);
    if (!hasRelation(S, actor)) return 'none';
    return actor === 'pilsudski' ? 'pilsudski' : campDecides(S) ? 'sanacja' : 'party';
  }
  function persuadeChance(S) {
    const actor = premierActor(S);
    return clip(hasRelation(S, actor) ? S.actors.relations[actor] : 50, 10, 90) / 100;
  }
  // A cabinet before which PPS once backed down does not take its threats seriously (pps_threat_discounted of PolishGovernment).
  // The sanacja may rule without a majority of the Sejm, so a majority without PPS does not close the threat before its cabinet.
  const sanacjaCabinet = S => !!S.cabinet && !!S.cabinet.sanacja;
  // Z — 2.46: the sanacja also decides on foreign affairs and the army in the Government of National Defence of our premier (1939).
  const campDecides = S => sanacjaCabinet(S) || !!(S.cabinet && S.cabinet.camp_foreign);
  const threatStatus = S => (!campDecides(S) && government.majorityWithoutPPS(S) ?
    no(L('The cabinet has a majority without us as well, so a threat means nothing.', 'Rząd ma większość także bez nas, więc groźba nic nie znaczy.')) :
    S.cabinet && S.cabinet.pps_threat_discounted ?
      no(L('Since we once backed down, the cabinet does not take our threats seriously.', 'Odkąd raz się wycofaliśmy, rząd nie traktuje poważnie naszych gróźb.')) : OK);
  // Pays and rolls; the record of the answer keeps the outcome.
  function persuade(Q, id, record) {
    const chance = persuadeChance(Q.S);
    pay(Q.S, PARTNER.cost);
    record.won = rules.roll(Q.S, 'foreign:' + id + ':persuade') < chance;
    return record.won;
  }
  function threaten(Q, cause) {
    const actor = premierActor(Q.S);
    if (hasRelation(Q.S, actor)) government.changeRelation(Q, actor, PARTNER.threat, cause);
  }
  // The threat of an event that may meet a cabinet of the sanacja (chapter II): the chance is read before the relation falls, a certain one
  // is not rolled, and the record of the answer keeps the outcome. After a lost threat PPS backs down and stays in the cabinet.
  const threatChance = Q => (campDecides(Q.S) ? security.resistChance(Q) : 1);
  function threatWins(Q, id, record, cause) {
    const chance = threatChance(Q);
    record.won = chance >= 1 || rules.roll(Q.S, 'foreign:' + id + ':threat') < chance;
    threaten(Q, cause);
    if (!record.won) Q.S.cabinet.pps_threat_discounted = true;
    return record.won;
  }
  const PERSUADED = () => L('The premier lets himself be persuaded. ', 'Premier daje się przekonać. ');
  const NOT_PERSUADED = () => L('The premier does not let himself be persuaded. ', 'Premier nie daje się przekonać. ');
  const THREATENED = () => L('The premier gives way before the threat. ', 'Premier ustępuje przed groźbą. ');
  const NOT_THREATENED = () => L('The premier does not give way before the threat, and we stay in the cabinet. ', 'Premier nie ustępuje przed groźbą, a my zostajemy w rządzie. ');
  // The mirrors of the two options. Outside the variant the texts are not shown.
  function partnerView(Q, status) {
    const S = Q.S, ours = partner(S), kind = premierKind(S);
    Q.pl_fr_persuade_why = ours ? status(Q, 'persuade').reason : '';
    Q.pl_fr_threat_why = ours ? status(Q, 'threat').reason : '';
    // What the threat does is shown only while it is open.
    Q.pl_fr_threat_open = ours && status(Q, 'threat').available ? 1 : 0;
    Q.pl_fr_persuade_line = {
      party: L('The better our relations with the party of the premier, the greater the chance that he agrees.', 'Im lepsze nasze stosunki z partią premiera, tym większa szansa, że się zgodzi.'),
      pilsudski: L('The better our relations with Piłsudski, the greater the chance that the cabinet agrees.', 'Im lepsze nasze stosunki z Piłsudskim, tym większa szansa, że rząd się zgodzi.'),
      sanacja: L('The better our relations with the sanacja, the greater the chance that the cabinet agrees.', 'Im lepsze nasze stosunki z sanacją, tym większa szansa, że rząd się zgodzi.'),
      none: L('The premier belongs to no party, and the chances that he agrees are even.', 'Premier nie należy do żadnej partii i szanse, że się zgodzi, są równe.'),
    }[kind];
    // The clause carries its own punctuation: an empty insert would show as 0.
    Q.pl_fr_threat_cost = {
      party: L(', but his party will hold it against us (−3).', ', ale jego partia będzie miała nam to za złe (−3).'),
      pilsudski: L(', but Piłsudski will hold it against us (−3).', ', ale Piłsudski będzie miał nam to za złe (−3).'),
      sanacja: L(', but the sanacja will hold it against us (−3).', ', ale sanacja będzie miała nam to za złe (−3).'),
      none: '.',
    }[kind];
    Q.pl_fr_threat_line = Q.pl_fr_threat_open ? threatLine(Q, kind) : '';
    // 0 only while an open threat may fail (a cabinet of the sanacja that can do without our votes): the option then has two short sentences.
    Q.pl_fr_threat_sure = Q.pl_fr_threat_open && threatChance(Q) < 1 ? 0 : 1;
    Q.pl_fr_threat_after = Q.pl_fr_threat_sure ? '' : threatAfter(kind, !!S.cabinet.camp_foreign);
  }
  // What the threat does, whole sentences with their own punctuation.
  function threatLine(Q, kind) {
    if (!campDecides(Q.S)) {
      return L('The cabinet has no majority without us, so the premier will give way', 'Rząd nie ma bez nas większości, więc premier ustąpi') + Q.pl_fr_threat_cost;
    }
    if (threatChance(Q) >= 1) {
      return {
        pilsudski: L('Piłsudski needs our votes, so he will give way, but he will hold it against us (−3).', 'Piłsudski potrzebuje naszych głosów, więc ustąpi, ale będzie miał nam to za złe (−3).'),
        sanacja: L('The sanacja needs our votes, so it will give way, but it will hold it against us (−3).', 'Sanacja potrzebuje naszych głosów, więc ustąpi, ale będzie miała nam to za złe (−3).'),
        none: L('The sanacja needs our votes, so it will give way.', 'Sanacja potrzebuje naszych głosów, więc ustąpi.'),
      }[kind];
    }
    if (Q.S.cabinet.camp_foreign) return L('The stronger our unions and the Milicja, the greater the chance that the sanacja gives way.', 'Im silniejsze nasze związki i Milicja, tym większa szansa, że sanacja ustąpi.');
    return L('The stronger our unions and the Milicja, the greater the chance that the premier gives way.',
      'Im silniejsze nasze związki i Milicja, tym większa szansa, że premier ustąpi.');
  }
  // The second sentence while an open threat may fail: the relation and the price of a failure. Never empty.
  function threatAfter(kind, ownPremier) {
    if (ownPremier) return L('It will hold it against us (−3), and if it does not give way, it will not believe any threat of ours again.', 'Będzie miała nam to za złe (−3), a jeśli nie ustąpi, nie uwierzy już w żadną naszą groźbę.');
    return {
      pilsudski: L('Piłsudski will hold it against us (−3), and if the premier does not give way, the cabinet will not believe any threat of ours again.',
        'Piłsudski będzie miał nam to za złe (−3), a jeśli premier nie ustąpi, rząd nie uwierzy już w żadną naszą groźbę.'),
      sanacja: L('The sanacja will hold it against us (−3), and if the premier does not give way, the cabinet will not believe any threat of ours again.',
        'Sanacja będzie miała nam to za złe (−3), a jeśli premier nie ustąpi, rząd nie uwierzy już w żadną naszą groźbę.'),
      none: L('If the premier does not give way, the cabinet will not believe any threat of ours again.', 'Jeśli premier nie ustąpi, rząd nie uwierzy już w żadną naszą groźbę.'),
    }[kind];
  }

  // ---- The eastern border, March 1923 ------------------------------------------------------------------------------------
  // H: on 15 III 1923 the Conference of Ambassadors recognised the eastern border of Poland; the act on the voivodeship self-government of
  // 26 IX 1922 was not carried out. P: the relation with the West.
  const BORDER = Object.freeze({west: 5, west_autonomy: 8, trust: -3});
  const borderDue = Q => eventOpen(Q, 'border_1923');
  // 'outside': PPS is not in the cabinet; 'done': our self-government already works; 'decision': our premier decides;
  // 'partner': another premier does.
  function borderVariant(S) {
    if (!inCabinet(S)) return 'outside';
    return projects.projectsOf(S, 'limited_autonomy', p => p.sponsor === 'pps' && (projects.liveProject(p) || p.status === 'completed')).length ? 'done' :
      leads(S) ? 'decision' : 'partner';
  }
  // The conditions of the act on self-government itself.
  function selfGovernmentStatus(Q) {
    if (['zln', 'pschd'].some(id => Q.S.cabinet.partner_ids.indexOf(id) >= 0)) {
      return no(L('Our coalition partners on the right will not allow it.', 'Nasi koalicjanci z prawicy na to nie pozwolą.'));
    }
    return projects.optionStatus(Q, KRESY, 'self_government', EVENT);
  }
  function borderStatus(Q, choice) {
    const S = Q.S, variant = borderVariant(S), open = {decision: ['act', 'promise'], partner: PARTNER_CHOICES}[variant];
    if (choice === 'seen') return open ? no(L('Our cabinet has to answer.', 'Nasz rząd musi odpowiedzieć.')) : OK;
    if (!open || open.indexOf(choice) < 0) return no(L('Unknown answer.', 'Nieznana odpowiedź.'));
    if (choice === 'promise' || choice === 'leave') return OK;
    const act = selfGovernmentStatus(Q);
    if (!act.available || choice === 'act') return act;
    return choice === 'persuade' ? cash(S, PARTNER.cost) : threatStatus(S);
  }
  function borderView(Q) {
    Q.pl_fr_border = {outside: 1, done: 2, decision: 3, partner: 4}[borderVariant(Q.S)];
    Q.pl_fr_act_why = Q.pl_fr_border === 3 ? borderStatus(Q, 'act').reason : '';
    // The partners that object to the reform, as on the card „Kresy i mniejszości”.
    Q.pl_fr_act_coalition = Q.pl_fr_border >= 3 ? government.reformEffectText(Q, KRESY + '.self_government') : '';
    partnerView(Q, borderStatus);
    Q.pl_fr_result = '';
  }
  function carryOutSelfGovernment(Q, F, cause) {
    const added = kresyReform(Q, 'self_government');
    change(F, Q.time, 'west', BORDER.west_autonomy, cause);
    return L('The cabinet carries out the act on self-government: the voivodeships of Lwów, Tarnopol and Stanisławów will elect diets of their own. The Conference of Ambassadors recognises the eastern border of Poland, and London welcomes it. The National and the Christian Democrats protest.',
      'Rząd wykonuje ustawę o samorządzie: województwa lwowskie, tarnopolskie i stanisławowskie wybiorą własne sejmiki. Rada Ambasadorów uznaje wschodnią granicę Polski, a Londyn przyjmuje to z uznaniem. Endecja i chadecja protestują.') + added;
  }
  // Another premier stops at a promise: the course outside the cabinet; the Ukrainians do not hold it against PPS.
  function premierPromises(Q, F, cause) {
    change(F, Q.time, 'west', BORDER.west, cause);
    return L('The cabinet assures the powers that the autonomy will come, and the Conference of Ambassadors recognises the eastern border of Poland. The act on self-government still waits.',
      'Rząd zapewnia mocarstwa, że autonomia będzie, i Rada Ambasadorów uznaje wschodnią granicę Polski. Ustawa o samorządzie nadal czeka.');
  }
  function borderChoose(Q, choice) {
    return answer(Q, 'border_1923', choice, borderDue, borderStatus, (F, cause, record) => {
      const S = Q.S, t = Q.time;
      if (choice === 'seen') {
        change(F, t, 'west', borderVariant(S) === 'done' ? BORDER.west_autonomy : BORDER.west, cause);
        return '';
      }
      if (choice === 'act') return carryOutSelfGovernment(Q, F, cause);
      if (choice === 'leave') return premierPromises(Q, F, cause);
      if (choice === 'persuade') {
        return persuade(Q, 'border_1923', record) ? PERSUADED() + carryOutSelfGovernment(Q, F, cause) : NOT_PERSUADED() + premierPromises(Q, F, cause);
      }
      if (choice === 'threat') {
        threaten(Q, cause);
        return THREATENED() + carryOutSelfGovernment(Q, F, cause);
      }
      minoritiesTrust(Q, BORDER.trust);
      change(F, t, 'west', BORDER.west, cause);
      return L('The cabinet assures the powers that the autonomy will come, and the Conference of Ambassadors recognises the eastern border of Poland. The act on self-government still waits, and the Ukrainians stop believing the promises of Warsaw.',
        'Rząd zapewnia mocarstwa, że autonomia będzie, i Rada Ambasadorów uznaje wschodnią granicę Polski. Ustawa o samorządzie nadal czeka, a Ukraińcy przestają wierzyć w obietnice Warszawy.');
    });
  }

  // ---- The raid on Stołpce, August 1924 ------------------------------------------------------------------------------------
  // H: the raid of the night of 3/4 VIII 1924 and the Border Protection Corps (KOP) created after it. P: the effects.
  const STOLPCE = Object.freeze({army: 3, violence: 3, zln: -5, pressure: 3});
  const borderProject = S => projects.projectsOf(S, 'border_protection').length > 0;
  const corpsStands = S => !!(S && S.foreign && S.foreign.kop);
  const stolpceDue = Q => eventOpen(Q, 'stolpce') && inCabinet(Q.S) && !corpsStands(Q.S) && !borderProject(Q.S);
  function stolpceStatus(Q, choice) {
    if (choice === 'police') return OK;
    return choice === 'corps' ? projects.optionStatus(Q, KRESY, 'border', EVENT) : no(L('Unknown answer.', 'Nieznana odpowiedź.'));
  }
  function stolpceView(Q) {
    projects.costWords(Q);
    Q.pl_fr_corps_why = stolpceStatus(Q, 'corps').reason;
    Q.pl_fr_corps_coalition = government.reformEffectText(Q, KRESY + '.border');
    Q.pl_fr_result = '';
  }
  function foundCorps(F, t, cause) {
    F.kop = true;
    change(F, t, 'army', STOLPCE.army, cause);
  }
  function stolpceChoose(Q, choice) {
    return answer(Q, 'stolpce', choice, stolpceDue, stolpceStatus, (F, cause) => {
      const S = Q.S, t = Q.time;
      if (choice === 'corps') {
        const added = kresyReform(Q, 'border');
        foundCorps(F, t, cause);
        const price = projects.profilePrice(S, 'border_protection', projects.PROJECT_TYPES.border_protection.variants.border.price, 'pps');
        return L('The cabinet creates the Border Protection Corps: the army guards the eastern border instead of the police. The raids from across the border stop. It costs ' + rules.units(price, 'budget') + '.',
          'Rząd powołuje Korpus Ochrony Pogranicza: granicę wschodnią zamiast policji obejmuje wojsko. Napady zza granicy ustają. Kosztuje to ' + rules.units(price, 'budget', 'acc') + '.') + added;
      }
      politics.violenceEffect(Q, cause, STOLPCE.violence, 'eastern_border');
      government.changeRelation(Q, 'zln', STOLPCE.zln, cause);
      politics.applyImpulse(Q, cause, STOLPCE.pressure, 'eastern_border');
      return L('The border stays in the care of the police. The raids on small towns and trains go on, the National Democrats accuse the cabinet of doing nothing, and in the army there is talk of the weakness of the governments of the Sejm.',
        'Granica zostaje pod opieką policji. Napady na miasteczka i pociągi trwają, endecja zarzuca rządowi bezczynność, a w wojsku słychać skargi na słabość rządów sejmowych.');
    });
  }

  // ---- Beneš in Warsaw, April 1925 --------------------------------------------------------------------------------------------
  // H: the trade agreement and the arbitration treaty with Czechoslovakia of April 1925. P: the offer of an alliance and its chance.
  const BENES = Object.freeze({output: 0.1, months: 6, cost: 1, chance: 0.10, army: 2, voters: 0.3, blocked_until: T(1927, 4)});
  const benesDue = Q => eventOpen(Q, 'benes') && inCabinet(Q.S);
  function benesStatus(Q, choice) {
    if ((leads(Q.S) ? ['sign', 'alliance', 'demand'] : PARTNER_CHOICES).indexOf(choice) < 0) return no(L('Unknown answer.', 'Nieznana odpowiedź.'));
    if (choice === 'alliance') return treasury(Q, BENES.cost);
    if (choice === 'persuade') return cash(Q.S, PARTNER.cost);
    return choice === 'threat' ? threatStatus(Q.S) : OK;
  }
  // `pl_fr_benes`: 1 our premier decides, 2 another premier does.
  function benesView(Q) {
    Q.pl_fr_benes = leads(Q.S) ? 1 : 2;
    Q.pl_fr_alliance_why = Q.pl_fr_benes === 1 ? benesStatus(Q, 'alliance').reason : '';
    partnerView(Q, benesStatus);
    Q.pl_fr_result = '';
  }
  function signWithPrague(Q, F, cause) {
    const t = Q.time;
    change(F, t, 'prague', 1 - F.prague, cause);
    economy.addShock(Q.S.economy, {id: 'foreign_benes:output', channel: 'output', value: BENES.output, starts_at: t, ends_at: t + BENES.months});
    return L('Poland and Czechoslovakia sign the trade agreement and the arbitration treaty. Trade between the two countries grows.',
      'Polska i Czechosłowacja podpisują umowę handlową i traktat arbitrażowy. Handel między oboma krajami rośnie.');
  }
  // The agreements and the offer of an alliance; who pays for it, and how, is the matter of the answer.
  function proposeAlliance(Q, F, cause) {
    const t = Q.time;
    signWithPrague(Q, F, cause);
    F.prague_offer = true;
    if (rules.roll(Q.S, 'foreign:benes_alliance') >= BENES.chance) return L('The agreements are signed. Beneš refuses the offer of a military alliance, but the Czechoslovak general staff received it kindly.',
      'Umowy są podpisane. Na propozycję sojuszu wojskowego Beneš odpowiada odmownie, ale w czechosłowackim sztabie przyjęto ją życzliwie.');
    change(F, t, 'prague', 1, cause);
    change(F, t, 'army', BENES.army, cause);
    return L('The agreements are signed. Beneš does not want an alliance, but he agrees that the staffs of both armies begin to exchange information about Germany.',
      'Umowy są podpisane. Sojuszu Beneš nie chce, ale zgadza się, żeby sztaby obu armii zaczęły wymieniać wiadomości o Niemczech.');
  }
  function benesChoose(Q, choice) {
    return answer(Q, 'benes', choice, benesDue, benesStatus, (F, cause, record) => {
      if (choice === 'demand') {
        F.prague_blocked_until = BENES.blocked_until;
        moveVoters(Q, BENES.voters);
        return L('Beneš leaves Warsaw without signatures. The press praises the cabinet for its firmness on the Poles of Zaolzie, and the talks with Prague come to a halt.',
          'Beneš wyjeżdża z Warszawy bez podpisów. Prasa chwali rząd za twardość w sprawie Polaków na Zaolziu, a rozmowy z Pragą stają.');
      }
      if (choice === 'alliance') {
        payState(Q, BENES.cost, cause, 'The talks with Prague', 'Rozmowy z Pragą');
        return proposeAlliance(Q, F, cause);
      }
      if (choice === 'persuade') {
        return persuade(Q, 'benes', record) ? PERSUADED() + proposeAlliance(Q, F, cause) : NOT_PERSUADED() + signWithPrague(Q, F, cause);
      }
      if (choice === 'threat') {
        threaten(Q, cause);
        return THREATENED() + proposeAlliance(Q, F, cause);
      }
      return signWithPrague(Q, F, cause);
    });
  }

  // ---- Locarno, October 1925 -----------------------------------------------------------------------------------------------------
  // H: the treaties of Locarno (X 1925) and the new, weaker guarantee treaty with France. P: the reactions.
  const LOCARNO = Object.freeze({
    support: Object.freeze({west: -10, lewica: -3, pilsudczycy: 4, pilsudski: -4, premier: 3}),
    reject: Object.freeze({west: -10, lewica: 4, pilsudczycy: -4, pilsudski: 4, premier: -4, premier_member: -8}),
    sign: Object.freeze({west: -10, lewica: -3, zln: -5, pilsudski: -4}),
    refuse: Object.freeze({west: -20, zln: 5, pilsudski: 5, voters: 0.5, credit: 4, months: 6})});
  const locarnoDue = Q => eventOpen(Q, 'locarno');
  // Our premier signs or refuses; otherwise — also with ministers under another premier — the club of PPS votes in the Sejm.
  const locarnoStatus = (Q, choice) => (leads(Q.S) ? ['sign', 'refuse'] : ['support', 'reject']).indexOf(choice) >= 0 ? OK :
    no(L('Unknown answer.', 'Nieznana odpowiedź.'));
  // The premier whose relation with PPS can change: none without an active cabinet or for a non-party premier without a recorded relation;
  // Piłsudski as the premier has his own change.
  function locarnoPremier(S) {
    const actor = premierActor(S);
    return actor !== 'pps' && actor !== 'pilsudski' && hasRelation(S, actor) ? actor : null;
  }
  const rejectPremier = S => (inCabinet(S) ? LOCARNO.reject.premier_member : LOCARNO.reject.premier);
  function locarnoView(Q) {
    const S = Q.S, premier = locarnoPremier(S);
    Q.pl_fr_leads = leads(S) ? 1 : 0;
    // The clause carries the words around it: an empty insert would show as 0.
    Q.pl_fr_pm_up = premier ? L(' and our relations with the premier improve (+3), but', ' i stosunki z premierem się poprawiają (+3), ale') : L(', but', ', ale');
    const n = '(−' + Math.abs(rejectPremier(S)) + ')';
    Q.pl_fr_pm_down = premier ? L(', and our relations with the premier worsen ' + n + '.', ', a stosunki z premierem się psują ' + n + '.') : '.';
    Q.pl_fr_result = '';
  }
  function locarnoChoose(Q, choice) {
    return answer(Q, 'locarno', choice, locarnoDue, locarnoStatus, (F, cause) => {
      const S = Q.S, t = Q.time, e = LOCARNO[choice], premier = locarnoPremier(S), premierDelta = choice === 'reject' ? rejectPremier(S) : e.premier;
      const changes = ['lewica', 'pilsudczycy'].filter(id => e[id]).map(id => ({faction: id, dissent: e[id]}));
      if (changes.length) dissent(Q, changes, cause);
      if (premier && premierDelta) government.changeRelation(Q, premier, premierDelta, cause);
      if (e.zln) government.changeRelation(Q, 'zln', e.zln, cause);
      government.changeRelation(Q, 'pilsudski', e.pilsudski, cause);
      change(F, t, 'west', e.west, cause);
      if (e.voters) moveVoters(Q, e.voters);
      // In the channel of credit a positive shock is a tighter credit, as in the crisis of 1925 (SCENARIO_SHOCKS).
      if (e.credit) economy.addShock(S.economy, {id: 'foreign_locarno:credit', channel: 'credit', value: e.credit, starts_at: t, ends_at: t + e.months});
      return {
        support: L('The club of PPS votes for the treaties of Locarno. The Sejm accepts them after a stormy debate.',
          'Klub PPS głosuje za układami z Locarno. Sejm przyjmuje je po burzliwej debacie.'),
        reject: L('The club of PPS votes against the treaties of Locarno. The Sejm accepts them all the same.',
          'Klub PPS głosuje przeciw układom z Locarno. Sejm i tak je przyjmuje.'),
        sign: L('Poland signs the arbitration treaty with Germany and the guarantee treaty with France. The National Democrats and Piłsudski accuse the cabinet of leaving the western border without a guarantee.',
          'Polska podpisuje traktat arbitrażowy z Niemcami i traktat gwarancyjny z Francją. Endecja i Piłsudski zarzucają rządowi, że zostawił granicę zachodnią bez gwarancji.'),
        refuse: L('Poland refuses to sign. At home the cabinet is praised, but in Paris and London they say that Warsaw stands in the way of the reconciliation with Germany, and foreign banks hold back credit.',
          'Polska odmawia podpisu. W kraju rząd zbiera pochwały, ale Paryż i Londyn uważają, że Warszawa przeszkadza w pojednaniu z Niemcami, a zagraniczne banki wstrzymują kredyt.'),
      }[choice];
    });
  }

  // ---- Officers from Prague, April 1927 (chapter II) --------------------------------------------------------------------------------
  // Z — 2.28. H: the talks of the Polish and Czechoslovak staffs of 1927. P: the choices and the effects; the joint plan makes a later
  // alliance easier (CARD.prague.plan).
  const STAFFS = Object.freeze({budget: 1, army_plan: 4, west_plan: 2, pilsudski: -3});
  // Without a recorded state (an older save) the course of the previous month holds: the agreements of 1925 are signed.
  const staffsDue = Q => eventOpen(Q, 'prague_staffs') && inCabinet(Q.S) && (Q.S.foreign ? Q.S.foreign.prague : 1) === 1;
  // Piłsudski minds a joint plan (and, in chapter III, the pacts of our cabinet) only when the cabinet is not his: in his own one it is his
  // decision.
  const pilsudskiMinds = Q => pilsudskiCounts(Q) && !Q.S.cabinet.sanacja && premierActor(Q.S) !== 'pilsudski';
  function staffsStatus(Q, choice) {
    if ((leads(Q.S) ? ['refuse', 'intelligence', 'plan'] : PARTNER_CHOICES).indexOf(choice) < 0) return no(L('Unknown answer.', 'Nieznana odpowiedź.'));
    if (choice === 'intelligence' || choice === 'plan') return projects.affordStatus(Q, STAFFS.budget);
    if (choice === 'persuade') return cash(Q.S, PARTNER.cost);
    return choice === 'threat' ? threatStatus(Q.S) : OK;
  }
  // `pl_fr_staffs`: 1 our premier decides, 2 another premier does.
  function staffsView(Q) {
    Q.pl_fr_staffs = leads(Q.S) ? 1 : 2;
    Q.pl_fr_staffs_why = Q.pl_fr_staffs === 1 ? staffsStatus(Q, 'plan').reason : '';
    Q.pl_fr_plan_pils = pilsudskiMinds(Q) ? 1 : 0;
    partnerView(Q, staffsStatus);
    Q.pl_fr_result = '';
  }
  function intelligenceWithPrague(F, t, cause) {
    change(F, t, 'prague', 1, cause);
    change(F, t, 'army', CARD.prague.staffs_army, cause);
  }
  function planWithPrague(Q, F, cause) {
    const t = Q.time, minds = pilsudskiMinds(Q);
    change(F, t, 'prague', 1, cause);
    change(F, t, 'army', STAFFS.army_plan, cause);
    change(F, t, 'west', STAFFS.west_plan, cause);
    F.prague_plan = true;
    if (minds) government.changeRelation(Q, 'pilsudski', STAFFS.pilsudski, cause);
    return L('The intelligence services of both armies begin to cooperate, and the officers of both staffs settle what each army does when Germany attacks Poland or Czechoslovakia.',
      'Wywiady obu wojsk zaczynają współpracować, a oficerowie obu sztabów ustalają, co zrobi każde wojsko, gdy Niemcy napadną na Polskę albo na Czechosłowację.');
  }
  function staffsChoose(Q, choice) {
    return answer(Q, 'prague_staffs', choice, staffsDue, staffsStatus, (F, cause, record) => {
      const S = Q.S, t = Q.time;
      const premierAgrees = () => {
        intelligenceWithPrague(F, t, cause);
        return L('The cabinet agrees to the cooperation of the intelligence services: both armies begin to pass on to each other what they know about the German army.',
          'Rząd zgadza się na współpracę wywiadów: oba wojska zaczynają sobie przekazywać, co wiedzą o armii niemieckiej.');
      };
      if (choice === 'refuse') return L('The Czechoslovak officers leave Warsaw without any arrangements.', 'Czechosłowaccy oficerowie wyjeżdżają z Warszawy bez żadnych ustaleń.');
      if (choice === 'leave') return premierAgrees();
      if (choice === 'persuade') return persuade(Q, 'prague_staffs', record) ? PERSUADED() + planWithPrague(Q, F, cause) : NOT_PERSUADED() + premierAgrees();
      if (choice === 'threat') return threatWins(Q, 'prague_staffs', record, cause) ? THREATENED() + planWithPrague(Q, F, cause) : NOT_THREATENED() + premierAgrees();
      economy.changePool(S, -STAFFS.budget, t, cause, 'Purchase of Czechoslovak arms', 'Zakup czechosłowackiej broni');
      if (choice === 'plan') return planWithPrague(Q, F, cause) + L(' The army orders arms in Czechoslovak factories.', ' Wojsko zamawia broń w czechosłowackich zakładach.');
      intelligenceWithPrague(F, t, cause);
      return L('The intelligence services of both armies begin to pass on to each other what they know about the German army, and the army orders arms in Czechoslovak factories.',
        'Wywiady obu wojsk zaczynają sobie przekazywać, co wiedzą o armii niemieckiej, a wojsko zamawia broń w czechosłowackich zakładach.');
    });
  }

  // ---- The dispute with Lithuania, December 1927 (chapter II) -----------------------------------------------------------------------
  // Z — 2.28. H: the complaint of Lithuania and the resolution of the Council of the League of Nations of December 1927. P: the offer to
  // open the border and its chance; nothing reads `lithuania_open` yet.
  const LITHUANIA = Object.freeze({cost: 1, chance: 0.25, output: 0.1, months: 6});
  const lithuaniaDue = Q => eventOpen(Q, 'lithuania') && leads(Q.S);
  const lithuaniaStatus = (Q, choice) => (choice === 'offer' ? treasury(Q, LITHUANIA.cost) : choice === 'nothing' ? OK :
    no(L('Unknown answer.', 'Nieznana odpowiedź.')));
  function lithuaniaView(Q) {
    Q.pl_fr_lithuania_why = lithuaniaStatus(Q, 'offer').reason;
    Q.pl_fr_result = '';
  }
  function lithuaniaChoose(Q, choice) {
    return answer(Q, 'lithuania', choice, lithuaniaDue, lithuaniaStatus, (F, cause, record) => {
      const S = Q.S, t = Q.time;
      if (choice === 'nothing') return L('The League of Nations declares that there is no war between Poland and Lithuania. The border stays closed.',
        'Liga Narodów ogłasza, że wojny między Polską a Litwą nie ma. Granica zostaje zamknięta.');
      payState(Q, LITHUANIA.cost, cause, 'The talks with Lithuania', 'Rozmowy z Litwą');
      record.won = rules.roll(S, 'foreign:lithuania:offer') < LITHUANIA.chance;
      if (!record.won) return L('Lithuania refuses: without Wilno it wants no agreement. The League of Nations declares that there is no war between Poland and Lithuania, but the border stays closed.',
        'Litwa odmawia: bez Wilna nie chce żadnej umowy. Liga Narodów ogłasza, że wojny między Polską a Litwą nie ma, ale granica zostaje zamknięta.');
      F.lithuania_open = true;
      economy.addShock(S.economy, {id: 'foreign_lithuania:output', channel: 'output', value: LITHUANIA.output, starts_at: t, ends_at: t + LITHUANIA.months});
      return L('Lithuania accepts the proposal: the border opens for trains, post and goods, and both governments put off the dispute over Wilno. The League of Nations declares that there is no war between Poland and Lithuania.',
        'Litwa przyjmuje propozycję: granica zostaje otwarta dla pociągów, poczty i towarów, a spór o Wilno oba rządy odkładają. Liga Narodów ogłasza, że wojny między Polską a Litwą nie ma.');
    });
  }

  // ---- Chapter III: common conditions and steps (Z — 2.29) ---------------------------------------------------------------------------

  // During a civil war and under the government of a won revolution (the Tymczasowy Rząd Ludowy until its election, the people's republic,
  // Soviet Poland) none of the five events of 1932–1934 happens.
  const quietAbroad = S => security.warActive(S) || security.revolutionWon(S) || government.revolutionCabinet(S) || !!security.demandsOf(S);
  const lateDue = (Q, id) => eventOpen(Q, id) && !quietAbroad(Q.S) && cabinetActive(Q.S) && !government.formationPending(Q);
  // The Left is still in the party (after a split its record is spent), as factionHere of PolishSecurity.
  function leftHere(S) {
    const f = S.actors.pps.factions.lewica;
    return !!f && !f.spent;
  }
  function leftDissent(Q, value, cause) {
    if (leftHere(Q.S)) dissent(Q, [{faction: 'lewica', dissent: value}], cause);
  }
  function relate(Q, id, delta, cause) {
    if (hasRelation(Q.S, id)) government.changeRelation(Q, id, delta, cause);
  }
  // The status of an answer: `open` are the answers of the variant; persuading and threatening have their common conditions.
  function openStatus(Q, open, choice) {
    if (open.indexOf(choice) < 0) return no(L('Unknown answer.', 'Nieznana odpowiedź.'));
    if (choice === 'persuade') return cash(Q.S, PARTNER.cost);
    return choice === 'threat' ? threatStatus(Q.S) : OK;
  }
  // Persuading or threatening another premier: `won` and `lost` carry out the outcome and return its text.
  function pressPremier(Q, id, choice, record, cause, won, lost) {
    if (Q.S.cabinet.camp_foreign) {
      const agreed = choice === 'persuade' ? persuade(Q, id, record) : threatWins(Q, id, record, cause);
      return (agreed ? L('The sanacja gives way. ', 'Sanacja ustępuje. ') : L('The sanacja does not give way. ', 'Sanacja nie ustępuje. ')) + (agreed ? won() : lost());
    }
    if (choice === 'persuade') return persuade(Q, id, record) ? PERSUADED() + won() : NOT_PERSUADED() + lost();
    return threatWins(Q, id, record, cause) ? THREATENED() + won() : NOT_THREATENED() + lost();
  }

  // ---- The non-aggression pact with Moscow, August 1932 (chapter III) ----------------------------------------------------------------
  // H: the pact signed in Moscow on 25 VII 1932 for three years. P: the effects; our premier signs the pact of the card „Sprawy zagraniczne”
  // without its penalties with the National Democrats and Piłsudski.
  const MOSCOW = Object.freeze({sign_west: -2, wait_west: 2});
  const moscowDue = Q => lateDue(Q, 'moscow_pact') && (Q.S.foreign ? Q.S.foreign.moscow : 0) < 1;
  const moscowStatus = (Q, choice) => openStatus(Q, leads(Q.S) ? ['sign', 'wait'] : ['seen'], choice);
  // `pl_fr_moscow`: 1 our premier decides, 2 the page only informs.
  function moscowView(Q) {
    Q.pl_fr_moscow = leads(Q.S) ? 1 : 2;
    Q.pl_fr_result = '';
  }
  function cabinetSignsWithMoscow(F, t, cause) {
    change(F, t, 'moscow', 1, cause);
    change(F, t, 'west', MOSCOW.sign_west, cause);
  }
  function moscowChoose(Q, choice) {
    return answer(Q, 'moscow_pact', choice, moscowDue, moscowStatus, (F, cause, record) => {
      const t = Q.time;
      if (choice === 'wait') {
        change(F, t, 'west', MOSCOW.wait_west, cause);
        F.moscow_talks = Math.max(F.moscow_talks, 1);
        return L('Poland puts off the signature until Moscow comes to terms with Romania. Paris and Bucharest are satisfied.',
          'Polska odkłada podpis do czasu, aż Moskwa porozumie się z Rumunią. Paryż i Bukareszt są zadowolone.');
      }
      cabinetSignsWithMoscow(F, t, cause);
      if (choice === 'seen') {
        record.choice = 'cabinet';
        return '';
      }
      politics.violenceEffect(Q, cause, CARD.moscow.violence, 'moscow_pact');
      relate(Q, 'kpp', CARD.moscow.kpp, cause);
      return L('Poland and the Soviet Union sign a non-aggression pact in Moscow for three years. France and Romania receive it coolly.',
        'Polska i Związek Sowiecki podpisują w Moskwie pakt o nieagresji na trzy lata. Francja i Rumunia przyjmują go chłodno.');
    });
  }

  // ---- The pact of friendship with Czechoslovakia, February 1933 (chapter III) ---------------------------------------------------------
  // H: the proposal of Beneš of a pact of perpetual friendship. P: the effects; the pact makes a later alliance easier (CARD.prague.friendship).
  const FRIENDSHIP = Object.freeze({west: 2, zln: -3, pilsudski: -3});
  // Without a recorded state (an older save) the historical course holds: the cooperation of the staffs.
  const friendshipDue = Q => lateDue(Q, 'prague_friendship') && inCabinet(Q.S) && (Q.S.foreign ? Q.S.foreign.prague : 2) < 3;
  const friendshipStatus = (Q, choice) => openStatus(Q, leads(Q.S) ? ['sign', 'evade'] : PARTNER_CHOICES, choice);
  // `pl_fr_friendship`: 1 our premier decides, 2 another premier does.
  function friendshipView(Q) {
    Q.pl_fr_friendship = leads(Q.S) ? 1 : 2;
    Q.pl_fr_pils = pilsudskiMinds(Q) ? 1 : 0;
    partnerView(Q, friendshipStatus);
    Q.pl_fr_result = '';
  }
  function friendshipChoose(Q, choice) {
    return answer(Q, 'prague_friendship', choice, friendshipDue, friendshipStatus, (F, cause, record) => {
      const signs = () => {
        change(F, Q.time, 'west', FRIENDSHIP.west, cause);
        F.prague_friendship = true;
        return L('Poland and Czechoslovakia sign a pact of perpetual friendship. Paris receives the news with satisfaction.',
          'Polska i Czechosłowacja podpisują pakt wieczystej przyjaźni. Paryż przyjmuje tę wiadomość z zadowoleniem.');
      };
      const evades = () => L('The cabinet thanks Prague for the proposal and does not return to it.', 'Rząd dziękuje Pradze za propozycję i do niej nie wraca.');
      if (choice === 'evade') return L('Poland thanks for the proposal and does not return to it.', 'Polska dziękuje za propozycję i do niej nie wraca.');
      if (choice === 'leave') return evades();
      if (choice !== 'sign') return pressPremier(Q, 'prague_friendship', choice, record, cause, signs, evades);
      const minds = pilsudskiMinds(Q);
      relate(Q, 'zln', FRIENDSHIP.zln, cause);
      if (minds) relate(Q, 'pilsudski', FRIENDSHIP.pilsudski, cause);
      return signs();
    });
  }

  // ---- The declaration with Germany, February 1934 (chapter III) -----------------------------------------------------------------------
  // H: the declaration on the non-use of force signed in Berlin on 26 I 1934 for ten years; the end of the customs war. P: the effects.
  const DECLARATION = Object.freeze({west: 5, output: 0.1, months: 12, prague: 1, sign: Object.freeze({lsi: -5, lewica: 4}), leave: Object.freeze({lewica: 3}),
    criticise: Object.freeze({lewica: -3, lsi: 3, camp: -3, credibility: -2}), silent: Object.freeze({lewica: 3})});
  const declarationDue = Q => lateDue(Q, 'berlin_declaration');
  // PPS can speak in the Sejm: the cabinet was not imposed by a coup (it answers to no Sejm), no dissolved Sejm waits for its election and PPS
  // has deputies. Leaders in prison (ppsBarred of PolishSecurity) close only the way to a cabinet: the party stays legal and keeps its club.
  function sejmHearsPPS(S) {
    const next = S.parliament.next_election;
    return !government.imposedCabinet(S) && !(next && next.kind === 'dissolution') && (S.parliament.clubs || []).some(c => c.id === 'pps' && c.seats > 0);
  }
  // `pl_fr_declaration`: 1 our premier decides, 2 another premier does with us in the cabinet, 3 PPS outside speaks in the Sejm, 4 it cannot.
  const declarationVariant = S => (leads(S) ? 1 : partner(S) ? 2 : sejmHearsPPS(S) ? 3 : 4);
  const DECLARATION_CHOICES = Object.freeze({1: Object.freeze(['sign', 'refuse']), 2: PARTNER_CHOICES, 3: Object.freeze(['criticise', 'silent']), 4: Object.freeze(['seen'])});
  const declarationStatus = (Q, choice) => openStatus(Q, DECLARATION_CHOICES[declarationVariant(Q.S)], choice);
  // The camp that governs without PPS, when its relation with PPS is recorded.
  function governingCamp(S) {
    const id = sanacjaCabinet(S) ? projects.governmentActor(S) : S.cabinet.party;
    return id !== 'pps' && hasRelation(S, id) ? id : null;
  }
  // Z — 2.41 (A16): a PPS that backs the cabinet that signs, and criticises it, loses credibility.
  const backsCabinet = S => !!S.cabinet && S.cabinet.party !== 'pps' && S.cabinet.pps_mode === 'external_support';
  // The second part of the option „Skrytykuj umowę w Sejmie”: only what really changes.
  function criticiseLine(S) {
    const camp = governingCamp(S), left = leftHere(S);
    const name = sanacjaCabinet(S) ? L('with the sanacja', 'z sanacją') : camp === 'zln' ? L('with the National Democrats', 'z endecją') : L('with the premier’s party', 'z partią premiera');
    const first = left ? L('The discontent of the Left of PPS falls (−3) and the International appreciates it', 'Niezadowolenie Lewicy PPS spada (−3) i Międzynarodówka to docenia') :
      L('The International appreciates it', 'Międzynarodówka to docenia');
    return first + (camp ? L(', but our relations ' + name + ' worsen (−3).', ', ale stosunki ' + name + ' się pogarszają (−3).') : '.') +
      (backsCabinet(S) ? L(' Our credibility falls (−2), because we go on voting for the cabinet that we criticise.', ' Nasza wiarygodność spada (−2), bo dalej głosujemy za rządem, który krytykujemy.') : '');
  }
  function declarationView(Q) {
    Q.pl_fr_declaration = declarationVariant(Q.S);
    Q.pl_fr_left = leftHere(Q.S) ? 1 : 0;
    Q.pl_fr_criticise_line = Q.pl_fr_declaration === 3 ? criticiseLine(Q.S) : '';
    partnerView(Q, declarationStatus);
    Q.pl_fr_result = '';
  }
  function berlinTrade(S, t) {
    economy.addShock(S.economy, {id: 'foreign_declaration:output', channel: 'output', value: DECLARATION.output, starts_at: t, ends_at: t + DECLARATION.months});
  }
  // The cabinet without our premier signs: the cooperation of the armies with Czechoslovakia ends too.
  function cabinetSignsWithBerlin(S, F, t, cause) {
    change(F, t, 'west', -DECLARATION.west, cause);
    berlinTrade(S, t);
    if (F.prague > DECLARATION.prague) change(F, t, 'prague', DECLARATION.prague - F.prague, cause);
  }
  function declarationChoose(Q, choice) {
    return answer(Q, 'berlin_declaration', choice, declarationDue, declarationStatus, (F, cause, record) => {
      const S = Q.S, t = Q.time, spec = DECLARATION[choice];
      const rejects = () => {
        change(F, t, 'west', DECLARATION.west, cause);
        return L('Poland rejects the proposal of Berlin. Paris sees that Poland holds to its alliance with France.',
          'Polska odrzuca propozycję Berlina. Paryż widzi, że Polska trzyma się sojuszu z Francją.');
      };
      // Z — 2.33: an alliance with Prague ends with the signature, and every result says so.
      const allied = F.prague === 3;
      const pragueLeaves = text => sentences([text, allied && L('Prague regards its alliance with Poland as broken.', 'Praga uznaje sojusz z Polską za zerwany.')]);
      const cabinetSigns = () => {
        cabinetSignsWithBerlin(S, F, t, cause);
        return pragueLeaves(L('The cabinet signs with Germany a declaration on the non-use of force for ten years. Germany lifts the duties and bans of the customs war, and Paris receives the news badly.',
          'Rząd podpisuje z Niemcami deklarację o niestosowaniu przemocy na dziesięć lat. Niemcy znoszą cła i zakazy z czasów wojny celnej, a Paryż przyjmuje tę wiadomość źle.'));
      };
      if (choice === 'refuse') return rejects();
      if (choice === 'persuade' || choice === 'threat') return pressPremier(Q, 'berlin_declaration', choice, record, cause, rejects, cabinetSigns);
      if (choice === 'sign') {
        change(F, t, 'west', -DECLARATION.west, cause);
        berlinTrade(S, t);
        security.lsiChange(Q, spec.lsi, cause);
        leftDissent(Q, spec.lewica, cause);
        return L('Poland and Germany sign a declaration on the non-use of force for ten years. Germany lifts the duties and bans of the customs war. Paris receives the news badly.',
          'Polska i Niemcy podpisują deklarację o niestosowaniu przemocy na dziesięć lat. Niemcy znoszą cła i zakazy z czasów wojny celnej. Paryż przyjmuje tę wiadomość źle.');
      }
      const text = cabinetSigns();
      if (choice === 'seen') return '';
      leftDissent(Q, spec.lewica, cause);
      if (choice === 'leave') return text;
      if (choice === 'silent') return pragueLeaves(L('The club of PPS does not speak on the agreement. The declaration comes into force.', 'Klub PPS nie zabiera głosu w sprawie umowy. Deklaracja wchodzi w życie.'));
      security.lsiChange(Q, spec.lsi, cause);
      relate(Q, governingCamp(S), spec.camp, cause);
      if (backsCabinet(S)) government.changeCredibility(Q, cause, spec.credibility, 'foreign_policy');
      return pragueLeaves(L('Our deputy warns from the rostrum of the Sejm that the agreement weakens the alliance with France, and that Hitler will break it as soon as it suits him. The cabinet does not change its mind, and the declaration comes into force.',
        'Nasz poseł ostrzega z trybuny Sejmu, że umowa osłabia sojusz z Francją, a Hitler zerwie ją, kiedy tylko będzie mu wygodnie. Rząd nie zmienia zdania i deklaracja wchodzi w życie.'));
    });
  }

  // ---- The League of Nations and the minorities, September 1934 (chapter III) ------------------------------------------------------------
  // H: the statement of Poland in Geneva of 13 IX 1934 and the entry of the Soviet Union into the League. P: the effects.
  const MINORITIES = Object.freeze({west: -3, right: -2, clubs: Object.freeze(['jewish_rep', 'other_minorities_rep']), refuse: -4, leave: -2, trust: -3});
  const minoritiesDue = Q => lateDue(Q, 'minorities_treaty') && inCabinet(Q.S);
  const minoritiesStatus = (Q, choice) => openStatus(Q, leads(Q.S) ? ['keep', 'refuse'] : PARTNER_CHOICES, choice);
  // `pl_fr_minorities`: 1 our premier decides, 2 another premier does.
  function minoritiesView(Q) {
    Q.pl_fr_minorities = leads(Q.S) ? 1 : 2;
    partnerView(Q, minoritiesStatus);
    Q.pl_fr_result = '';
  }
  function minoritiesChoose(Q, choice) {
    return answer(Q, 'minorities_treaty', choice, minoritiesDue, minoritiesStatus, (F, cause, record) => {
      const refusal = () => change(F, Q.time, 'west', MINORITIES.west, cause);
      const clubs = delta => MINORITIES.clubs.forEach(id => relate(Q, id, delta, cause));
      const keeps = () => L('Poland leaves the treaty in force. The minorities can still complain to the League of Nations.',
        'Polska zostawia traktat w mocy. Mniejszości nadal mogą skarżyć się do Ligi Narodów.');
      const cabinetRefuses = () => {
        refusal();
        return L('The cabinet announces in Geneva that Poland will not answer to the League of Nations for its treatment of the minorities until the same obligations bind all states. Britain, France and Italy protest.',
          'Rząd ogłasza w Genewie, że Polska nie będzie odpowiadać przed Ligą Narodów za traktowanie mniejszości, dopóki takie same zobowiązania nie obejmą wszystkich państw. Anglia, Francja i Włochy protestują.');
      };
      if (choice === 'keep') return keeps();
      if (choice === 'leave') {
        clubs(MINORITIES.leave);
        return cabinetRefuses();
      }
      if (choice !== 'refuse') return pressPremier(Q, 'minorities_treaty', choice, record, cause, keeps, cabinetRefuses);
      refusal();
      politics.rightMobilise(Q, MINORITIES.right, cause);
      clubs(MINORITIES.refuse);
      minoritiesTrust(Q, MINORITIES.trust);
      return L('Poland announces in Geneva that it will not answer to the League of Nations for its treatment of the minorities until the same obligations bind all states. Britain, France and Italy protest.',
        'Polska ogłasza w Genewie, że nie będzie odpowiadać przed Ligą Narodów za traktowanie mniejszości, dopóki takie same zobowiązania nie obejmą wszystkich państw. Anglia, Francja i Włochy protestują.');
    });
  }

  // ---- The eastern pact, October 1934 (chapter III) ------------------------------------------------------------------------------------------
  // H: the project of France and the Soviet Union of 1934 and the refusal of Germany and Poland. P: the effects.
  const EASTERN = Object.freeze({refuse_west: -5, join_west: 5, right: 2, kpp: 3, zln: -5, pilsudski: -4});
  const easternDue = Q => lateDue(Q, 'eastern_pact') && inCabinet(Q.S);
  const easternStatus = (Q, choice) => openStatus(Q, leads(Q.S) ? ['join', 'refuse'] : PARTNER_CHOICES, choice);
  // `pl_fr_eastern`: 1 our premier decides, 2 another premier does.
  function easternView(Q) {
    Q.pl_fr_eastern = leads(Q.S) ? 1 : 2;
    Q.pl_fr_pils = pilsudskiMinds(Q) ? 1 : 0;
    partnerView(Q, easternStatus);
    Q.pl_fr_result = '';
  }
  function easternChoose(Q, choice) {
    return answer(Q, 'eastern_pact', choice, easternDue, easternStatus, (F, cause, record) => {
      const refusal = () => change(F, Q.time, 'west', EASTERN.refuse_west, cause);
      const joins = () => {
        change(F, Q.time, 'west', EASTERN.join_west, cause);
        politics.rightMobilise(Q, EASTERN.right, cause);
        return L('Poland answers Paris that it will join the eastern pact. Without Germany the pact does not come about in this shape, but France remembers who stood by it.',
          'Polska odpowiada Paryżowi, że przystąpi do paktu wschodniego. Bez Niemiec pakt w tym kształcie nie powstaje, ale Francja pamięta, kto przy niej stał.');
      };
      const cabinetRefuses = () => {
        refusal();
        return L('The cabinet answers that Poland will not enter a pact without Germany. France begins to come to terms with Moscow alone.',
          'Rząd odpowiada, że Polska nie wejdzie do paktu, w którym nie ma Niemiec. Francja zaczyna układać się z Moskwą sama.');
      };
      if (choice === 'refuse') {
        refusal();
        return L('Poland answers that it will not enter a pact without Germany. France begins to come to terms with Moscow alone.',
          'Polska odpowiada, że nie wejdzie do paktu, w którym nie ma Niemiec. Francja zaczyna układać się z Moskwą sama.');
      }
      if (choice === 'leave') return cabinetRefuses();
      if (choice !== 'join') return pressPremier(Q, 'eastern_pact', choice, record, cause, joins, cabinetRefuses);
      const minds = pilsudskiMinds(Q);
      relate(Q, 'kpp', EASTERN.kpp, cause);
      relate(Q, 'zln', EASTERN.zln, cause);
      if (minds) relate(Q, 'pilsudski', EASTERN.pilsudski, cause);
      return joins();
    });
  }

  // ---- Chapter IV: common conditions and steps (Z — 2.30) ----------------------------------------------------------------------------

  // Under another premier PPS may also persuade the cabinet to the hard course (`urge`): free and certain, because the cabinet intends it
  // anyway; PPS shares the credit and the blame.
  const factionHere = (S, id) => { const f = S.actors.pps.factions[id]; return !!f && !f.spent; };
  const centreHere = S => factionHere(S, 'centrum');
  function centreDissent(Q, value, cause) {
    if (centreHere(Q.S)) dissent(Q, [{faction: 'centrum', dissent: value}], cause);
  }
  const sentences = list => list.filter(Boolean).join(' ');
  const capital = text => text.charAt(0).toUpperCase() + text.slice(1);
  // The change of the relations with the Church as a clause that opens a sentence; '' without a recorded relation.
  function churchClause(S, delta) {
    if (!hasRelation(S, 'church')) return '';
    const words = government.churchWords(delta);
    return L('Our ' + words, capital(words));
  }
  // „with the premier’s party” or „with the sanacja”; '' without a recorded relation. Piłsudski stands for the sanacja, as in governingCamp.
  function premierSide(S) {
    return {party: L('with the premier’s party', 'z partią premiera'), sanacja: L('with the sanacja', 'z sanacją'), pilsudski: L('with the sanacja', 'z sanacją'), none: ''}[premierKind(S)];
  }
  const eventState = (S, id) => state(S, WINDOWS[id][0] - 1);

  // ---- The news from the world: Hitler as chancellor, the Rhineland, Austria and the Sudetenland ----------------------------------------
  // Z — 2.30. H: 30 I 1933, 7 III 1936, 12–13 III 1938 and the conference in Munich of 29–30 IX 1938. The pages come in every situation of PPS,
  // also under quietAbroad and while a cabinet is being formed, and change nothing. A page that another event of its month pushed out (the
  // strikes of March 1936 that PPS leads at once) comes in the next month.
  const WORLD_PAGES = Object.freeze(['hitler_chancellor', 'rhineland', 'anschluss', 'sudetes']);
  const worldDue = (Q, id) => WORLD_PAGES.indexOf(id) >= 0 && eventOpen(Q, id);
  function worldView(Q) {
    Q.pl_fr_result = '';
  }
  function worldSeen(Q, id) {
    return answer(Q, id, 'seen', q => worldDue(q, id), (q, choice) => openStatus(q, ['seen'], choice), () => '');
  }

  // ---- The loan from France, September 1936 (chapter IV) ---------------------------------------------------------------------------------
  // Z — 2.30. H: the agreement of Rambouillet of 6 IX 1936. P: the choice of our premier and the effects; the works of the factories are in
  // oursInputs of PolishSecurity (LOAN_WORKS), the relation of the army in armyRelation.
  const LOAN = Object.freeze({west: 5, arms_west: 3, arms_army: 3, delivery: 5, factories_at: T(1938, 9), arms_at: T(1939, 1), cabinet_army: 4});
  const loanDue = Q => lateDue(Q, 'french_loan') && leads(Q.S);
  const loanStatus = (Q, choice) => openStatus(Q, ['factories', 'arms'], choice);
  function loanView(Q) {
    Q.pl_fr_result = '';
  }
  function loanChoose(Q, choice) {
    return answer(Q, 'french_loan', choice, loanDue, loanStatus, (F, cause) => {
      const t = Q.time;
      change(F, t, 'west', LOAN.west, cause);
      F.loan = choice;
      F.loan_at = t;
      if (choice === 'factories') return L('France pays out the loan in cash. With this money the state begins to build arms and ammunition factories far from the borders.',
        'Francja wypłaca pożyczkę w gotówce. Za te pieniądze państwo zaczyna budować fabryki broni i amunicji z dala od granic.');
      change(F, t, 'west', LOAN.arms_west, cause);
      change(F, t, 'army', LOAN.arms_army, cause);
      return L('Poland orders guns and equipment for the army in French factories. The first transports come this winter.',
        'Polska zamawia we francuskich fabrykach działa i sprzęt dla wojska. Pierwsze transporty przychodzą jeszcze tej zimy.');
    });
  }
  // The second part of the arms from the loan has not come yet: France stops it after an ultimatum to Prague.
  const deliveriesWait = F => !!F && F.loan === 'arms' && !F.loan_delivered && !F.loan_stopped;

  // ---- Help for Spain, October 1936 (chapter IV): a card of the party without our premier -------------------------------------------------
  // Z — 2.30. H: the civil war in Spain from VII 1936 and the collections of the International. P: the effects.
  const AID = Object.freeze({collect: Object.freeze({cost: 1, lewica: -3, lsi: 3, church: -3}), aside: Object.freeze({centrum: -2, lewica: 4, kpp: 0.03})});
  const aidDue = Q => lateDue(Q, 'spain_aid') && !leads(Q.S);
  function aidStatus(Q, choice) {
    return choice === 'collect' ? cash(Q.S, AID.collect.cost) : openStatus(Q, ['aside'], choice);
  }
  function aidView(Q) {
    const S = Q.S, left = leftHere(S), church = churchClause(S, AID.collect.church);
    Q.pl_fr_collect_line = sentences([
      L('Cost: 1 resource. The lists of contributions go round among the members of the unions, legally and without the communists.',
        'Koszt: 1 jednostka środków. Listy składek krążą wśród członków związków, legalnie i bez komunistów.'),
      left ? L('The discontent of the Left of PPS falls (−3), and the socialists of Europe receive it with appreciation.', 'Niezadowolenie Lewicy PPS spada (−3), a socjaliści Europy przyjmują to z uznaniem.') :
        L('The socialists of Europe receive it with appreciation.', 'Socjaliści Europy przyjmują to z uznaniem.'),
      church && church + '.']);
    Q.pl_fr_collect_why = aidStatus(Q, 'collect').reason;
    Q.pl_fr_aside_line = sentences([
      L('Cost: 0 resources. “Robotnik” writes about Spain, but the party organises nothing.', 'Koszt: 0 jednostek środków. „Robotnik” pisze o Hiszpanii, ale partia niczego nie organizuje.'),
      centreHere(S) ? L('Our relations with the Church do not suffer, and the discontent of the Centre of PPS falls (−2).', 'Stosunki z Kościołem się nie pogarszają i niezadowolenie Centrum PPS spada (−2).') :
        L('Our relations with the Church do not suffer.', 'Stosunki z Kościołem się nie pogarszają.'),
      left ? L('The discontent of the Left of PPS rises (+4), and some of the workers go over to the communists.', 'Niezadowolenie Lewicy PPS wzrasta (+4), a część robotników przechodzi do komunistów.') :
        L('Some of the workers go over to the communists.', 'Część robotników przechodzi do komunistów.')]);
    Q.pl_fr_result = '';
  }
  function aidChoose(Q, choice) {
    return answer(Q, 'spain_aid', choice, aidDue, aidStatus, (F, cause) => {
      const e = AID[choice];
      leftDissent(Q, e.lewica, cause);
      if (choice === 'collect') {
        pay(Q.S, e.cost);
        security.lsiChange(Q, e.lsi, cause);
        relate(Q, 'church', e.church, cause);
        return L('The headquarters of the trade unions announces a collection for the families of the fallen defenders of the Republic. The contributions are collected only among the members of the unions.',
          'Centrala związków zawodowych rozpisuje zbiórkę na rodziny poległych obrońców Republiki. Składki zbiera się tylko wśród członków związków.');
      }
      centreDissent(Q, e.centrum, cause);
      security.kppGovVoters(Q, 'pps', 'kpp', e.kpp);
      return L('“Robotnik” writes about the war in Spain, but the party organises neither collections nor departures. Only the communists recruit volunteers.',
        '„Robotnik” pisze o wojnie w Hiszpanii, ale partia nie organizuje zbiórek ani wyjazdów. Ochotników werbują sami komuniści.');
    });
  }

  // ---- Arms for Spain, October 1936 (chapter IV): a card of our premier ---------------------------------------------------------------------
  // Z — 2.30. H: the agreement on non-intervention of VIII 1936 and the sales of old Polish arms to Spain. P: the effects and the chance that a
  // quiet sale comes out. A cabinet with the communists has the card „Ochotnicy do Hiszpanii” (PolishSecurity.kppSpainDue) instead.
  const ARMS = Object.freeze({
    quiet: Object.freeze({budget: 1, army: 2}), exposed: Object.freeze({at: T(1937, 3), chance: 1 / 3, west: -3, right: 3}),
    open: Object.freeze({budget: 1, lewica: -4, lsi: 8, church: -5, right: 3, west: -5}), keep: Object.freeze({lewica: 4, lsi: -5})});
  const armsDue = Q => lateDue(Q, 'spain_arms') && leads(Q.S) && !security.kppInCabinet(Q.S) && !security.kppBacksCabinet(Q.S);
  const armsStatus = (Q, choice) => (choice === 'open' ? projects.affordStatus(Q, ARMS.open.budget) : openStatus(Q, ['quiet', 'keep'], choice));
  function armsView(Q) {
    const S = Q.S, left = leftHere(S), church = churchClause(S, ARMS.open.church);
    Q.pl_fr_open_line = sentences([
      L('Cost: 1 budget unit. The aircraft go on credit, and the volunteers get passports.', 'Koszt: 1 jednostka budżetu. Samoloty idą na kredyt, a ochotnicy dostają paszporty.'),
      left ? L('The discontent of the Left of PPS falls (−4), and the socialists of Europe receive it with appreciation.', 'Niezadowolenie Lewicy PPS spada (−4), a socjaliści Europy przyjmują to z uznaniem.') :
        L('The socialists of Europe receive it with appreciation.', 'Socjaliści Europy przyjmują to z uznaniem.'),
      church ? church + L(', the agitation of the right rises (+3), and France and Britain hold it against us that we break the common agreement.',
        ', wzburzenie prawicy wzrasta (+3), a Francja i Anglia mają nam za złe, że łamiemy wspólną umowę.') :
        L('The agitation of the right rises (+3), and France and Britain hold it against us that we break the common agreement.',
          'Wzburzenie prawicy wzrasta (+3), a Francja i Anglia mają nam za złe, że łamiemy wspólną umowę.')]);
    Q.pl_fr_open_why = armsStatus(Q, 'open').reason;
    Q.pl_fr_keep_line = sentences([
      L('Cost: 0 budget units. The arms stay in the depots, and the border guards turn the volunteers back.', 'Koszt: 0 jednostek budżetu. Broń zostaje w magazynach, a straż graniczna zawraca ochotników.'),
      left ? L('The right has nothing to accuse us of, but the discontent of the Left of PPS rises (+4), and the socialists of Europe are disappointed.',
        'Prawica nie ma nam czego zarzucić, ale niezadowolenie Lewicy PPS wzrasta (+4), a socjaliści Europy są rozczarowani.') :
        L('The right has nothing to accuse us of, but the socialists of Europe are disappointed.', 'Prawica nie ma nam czego zarzucić, ale socjaliści Europy są rozczarowani.')]);
    Q.pl_fr_result = '';
  }
  function armsChoose(Q, choice) {
    return answer(Q, 'spain_arms', choice, armsDue, armsStatus, (F, cause) => {
      const S = Q.S, t = Q.time, e = ARMS[choice];
      if (choice === 'quiet') {
        economy.changePool(S, e.budget, t, cause, 'Sales of arms to Spain', 'Sprzedaż broni do Hiszpanii');
        change(F, t, 'army', e.army, cause);
        F.spain = 'quiet';
        return L('Ships with old rifles, guns and ammunition sail from Gdynia, and the papers name another state. The Republic pays in gold.',
          'Z Gdyni wypływają statki ze starymi karabinami, działami i amunicją, a w papierach figuruje inne państwo. Republika płaci złotem.');
      }
      leftDissent(Q, e.lewica, cause);
      security.lsiChange(Q, e.lsi, cause);
      if (choice === 'keep') return L('Poland keeps the agreement on non-intervention. The arms stay in the depots, and the volunteers steal across the border illegally.',
        'Polska dotrzymuje umowy o nieinterwencji. Broń zostaje w magazynach, a ochotnicy przekradają się przez granicę nielegalnie.');
      economy.changePool(S, -e.budget, t, cause, 'Aircraft for the Spanish Republic', 'Samoloty dla Republiki Hiszpańskiej');
      relate(Q, 'church', e.church, cause);
      politics.rightMobilise(Q, e.right, cause);
      change(F, t, 'west', e.west, cause);
      return L('Poland denounces the agreement on non-intervention. Aircraft go to Spain, and the volunteers leave with passports in hand.',
        'Polska wypowiada umowę o nieinterwencji. Do Hiszpanii płyną samoloty, a ochotnicy wyjeżdżają z paszportami w ręku.');
    });
  }

  // ---- „To Kaunas!”, March 1938 (chapter IV) --------------------------------------------------------------------------------------------------
  // Z — 2.30. H: the ultimatum to Lithuania of 17 III 1938 after the death of a soldier on the border. P: the talks and their chance.
  const KOWNO = Object.freeze({west: -5, talks: Object.freeze({cost: 1, west: 3, right: 3, chance: 0.5, at: T(1938, 5), won: -2, lost: 2, lewica: -2}),
    ultimatum: Object.freeze({right: -3, lewica: 4}), leave: Object.freeze({lewica: 3}), urge: Object.freeze({premier: 3, lewica: 5})});
  const kownoDue = Q => lateDue(Q, 'kowno') && inCabinet(Q.S) && !(Q.S.foreign && Q.S.foreign.lithuania_open);
  const kownoStatus = (Q, choice) => (choice === 'talks' && leads(Q.S) ? treasury(Q, KOWNO.talks.cost) :
    openStatus(Q, leads(Q.S) ? ['ultimatum'] : ['leave', 'persuade', 'urge', 'threat'], choice));
  // `pl_fr_kowno`: 1 our premier decides, 2 another premier does.
  function kownoView(Q) {
    const S = Q.S, ours = leads(S), left = leftHere(S), side = premierSide(S);
    Q.pl_fr_kowno = ours ? 1 : 2;
    Q.pl_fr_ultimatum_line = sentences([
      L('Cost: 0 resources. Lithuania has two days to agree to exchange envoys, or the army will march in. The marches stop, and the agitation of the right falls (−3).',
        'Koszt: 0 jednostek środków. Litwa ma w dwa dni zgodzić się na wymianę posłów, inaczej wkroczy wojsko. Pochody ustają i wzburzenie prawicy spada (−3).'),
      left ? L('The discontent of the Left of PPS rises (+4), because a cabinet of socialists threatens a small neighbour with war, and France and Britain take it badly.',
        'Niezadowolenie Lewicy PPS wzrasta (+4), bo rząd socjalistów grozi małemu sąsiadowi wojną, a Francja i Anglia przyjmują to źle.') :
        L('France and Britain take it badly.', 'Francja i Anglia przyjmują to źle.')]);
    Q.pl_fr_talks_line = sentences([
      L('Cost: 1 budget unit. Lithuania fears Germany too and may agree to relations without being forced, but it does not have to.',
        'Koszt: 1 jednostka budżetu. Litwa boi się także Niemiec i może zgodzić się na stosunki bez przymusu, ale nie musi.'),
      left && L('The discontent of the Left of PPS falls (−2).', 'Niezadowolenie Lewicy PPS spada (−2).'),
      L('The right cries that the cabinet has let the death of a soldier go unpunished, and its agitation rises (+3).', 'Prawica woła, że rząd puścił płazem śmierć żołnierza, i jej wzburzenie wzrasta (+3).')]);
    Q.pl_fr_talks_why = ours ? kownoStatus(Q, 'talks').reason : '';
    Q.pl_fr_leave_line = left ? L('Cost: 0 resources. The cabinet will give Lithuania an ultimatum, and the discontent of the Left of PPS rises (+3).',
      'Koszt: 0 jednostek środków. Rząd postawi Litwie ultimatum, a niezadowolenie Lewicy PPS wzrasta (+3).') :
      L('Cost: 0 resources. The cabinet will give Lithuania an ultimatum.', 'Koszt: 0 jednostek środków. Rząd postawi Litwie ultimatum.');
    Q.pl_fr_urge_line = sentences([
      L('Cost: 0 resources. The cabinet leans that way anyway, so the voice of our ministers tips the scale.', 'Koszt: 0 jednostek środków. Rząd i tak się ku temu skłania, więc głos naszych ministrów przeważa szalę.'),
      side && left ? L('Our relations ' + side + ' improve (+3), but the discontent of the Left of PPS rises markedly (+5).', 'Stosunki ' + side + ' się poprawiają (+3), ale niezadowolenie Lewicy PPS wyraźnie wzrasta (+5).') :
        side ? L('Our relations ' + side + ' improve (+3).', 'Stosunki ' + side + ' się poprawiają (+3).') :
          left && L('The discontent of the Left of PPS rises markedly (+5).', 'Niezadowolenie Lewicy PPS wyraźnie wzrasta (+5).')]);
    partnerView(Q, kownoStatus);
    Q.pl_fr_result = '';
  }
  // Lithuania gives way before the ultimatum, whoever gives it.
  function ultimatumToLithuania(F, t, cause) {
    change(F, t, 'west', KOWNO.west, cause);
    F.lithuania_relations = true;
  }
  // The outcome of the talks is rolled at once and comes in May (settleTalks).
  function talksWithLithuania(Q, F, cause) {
    const e = KOWNO.talks;
    change(F, Q.time, 'west', e.west, cause);
    politics.rightMobilise(Q, e.right, cause);
    F.kowno_talks = {won: rules.roll(Q.S, 'foreign:kowno:talks') < e.chance};
    leftDissent(Q, e.lewica, cause);
  }
  function kownoChoose(Q, choice) {
    return answer(Q, 'kowno', choice, kownoDue, kownoStatus, (F, cause, record) => {
      const t = Q.time, e = KOWNO[choice];
      const cabinetThreatens = () => {
        ultimatumToLithuania(F, t, cause);
        return L('The cabinet gives Lithuania an ultimatum, and Lithuania gives way. A Polish envoy goes to Kaunas, and trains and post start across the border.',
          'Rząd stawia Litwie ultimatum i Litwa ustępuje. Do Kowna jedzie polski poseł, a przez granicę ruszają pociągi i poczta.');
      };
      const cabinetTalks = () => {
        talksWithLithuania(Q, F, cause);
        return L('The cabinet accepts the commission and proposes to Lithuania talks on establishing relations. The answer will come in a few weeks.',
          'Rząd przyjmuje komisję i proponuje Litwie rozmowy o nawiązaniu stosunków. Odpowiedź przyjdzie za kilka tygodni.');
      };
      if (choice === 'persuade' || choice === 'threat') return pressPremier(Q, 'kowno', choice, record, cause, cabinetTalks, cabinetThreatens);
      if (choice === 'talks') {
        payState(Q, e.cost, cause, 'The talks with Lithuania', 'Rozmowy z Litwą');
        talksWithLithuania(Q, F, cause);
        return L('Poland accepts the commission and proposes to Lithuania talks on establishing relations. The answer will come in a few weeks.',
          'Polska przyjmuje komisję i proponuje Litwie rozmowy o nawiązaniu stosunków. Odpowiedź przyjdzie za kilka tygodni.');
      }
      leftDissent(Q, e.lewica, cause);
      if (choice === 'urge') relate(Q, premierActor(Q.S), e.premier, cause);
      if (choice !== 'ultimatum') return cabinetThreatens();
      ultimatumToLithuania(F, t, cause);
      politics.rightMobilise(Q, e.right, cause);
      return L('Lithuania gives way before the ultimatum. A Polish envoy goes to Kaunas, and trains and post start across the border. Paris and London take it badly.',
        'Litwa ustępuje przed ultimatum. Do Kowna jedzie polski poseł, a przez granicę ruszają pociągi i poczta. Paryż i Londyn przyjmują to źle.');
    });
  }

  // ---- The alliance with Czechoslovakia and the war of autumn 1938 (chapter IV) ----------------------------------------------------------------------------
  // Z — 2.33 (the user's decisions C1 B with a condition, C2 A – C7 A of 30 XII 2026). A: Poland and Czechoslovakia never concluded an alliance, and the
  // accord on the Poles beyond the Olza is invented. H: the division of Cieszyn Silesia of 1920, the Anschluss of III 1938, the pact of Prague with
  // Moscow of 16 V 1935, the demand for the Sudetenland and the Czechoslovak mobilisation of 23 IX 1938. P: all the numbers.
  // F.olza: null | 'signed' | 'rejected', F.olza_by: 'pps' | 'cabinet'; F.alliance_closed; F.prague_proposal: {t, intent}; F.prague_call: {t, intent,
  // mobilised, stance}; F.war38: {t, role, france}.
  const OLZA = Object.freeze({right_sign: 3, right_reject: -2, alliance: 0.20, talks: 0.15});
  const ALLIANCE = Object.freeze({right: 4, sanacja: -4, friendly: 0.25, refuse: Object.freeze({lewica: 3}), staffs_by: T(1937, 4), months: 6, until: T(1938, 3), max: 0.95});
  const CALL = Object.freeze({refuse: Object.freeze({credibility: -5, lewica: 6, west: -5, lsi: -5, army: 5}), leave: Object.freeze({lewica: 4}),
    dissuade: Object.freeze({credibility: -3, lewica: 6}), cabinet_west: -5, support: Object.freeze({credibility: 3}), wait: Object.freeze({lewica: 4, lsi: -3}),
    push: 0.15, push_needed: 0.25, base: 0.50, pivot: 45, min: 0.25, max: 0.75});
  const WAR38 = Object.freeze({base: 0.10, pivot: 35, max: 0.40, ready: 35});
  // The card „Zaolzie” after a signed accord (accord) and after the refusal of September (refusal).
  const AFTER38 = Object.freeze({accord: Object.freeze({west: -3, lsi: -3}), refusal: Object.freeze({chance: -0.20, credibility: -2})});
  // Who stands to the right of the Christian Democrats (pschd): the National Democrats, the camp of Piłsudski (BBWR, later OZN), the camp of the President
  // that left it, the former Revolutionary Faction that votes with the sanacja, and the small lists (other), which vote with the right and the sanacja.
  const RIGHT_OF_CHADECJA = Object.freeze(['zln', 'bbwr', 'zpd', 'pps_dfr', 'other']);
  // A cabinet of the ludowcy with nobody to the right of the Christian Democrats: the only one besides ours that comes to terms with Prague.
  function friendlyCabinet(S) {
    if (!cabinetActive(S) || quietAbroad(S) || sanacjaCabinet(S) || government.imposedCabinet(S)) return false;
    const c = S.cabinet;
    return security.peopleParties(S).indexOf(c.party) >= 0 && !(c.partner_ids || []).some(id => RIGHT_OF_CHADECJA.indexOf(id) >= 0);
  }
  // The month in which the ladder last rose to the cooperation of the staffs, read back from the log; null when it came with the historical course.
  function staffsSince(F) {
    let after = F.prague;
    for (let i = F.log.length - 1; i >= 0; i -= 1) {
      const e = F.log[i];
      if (e.key !== 'prague') continue;
      const before = after - e.delta;
      if (after >= 2 && before < 2) return e.t;
      after = before;
    }
    return null;
  }
  const fourthRuns = S => !!S && !!S.chapter && S.chapter.status !== 'ended' && rules.chapterNumber(S) === 4;
  const campKnown = S => hasRelation(S, 'bbwr');
  const accordSigned = F => !!F && F.olza === 'signed';
  const callRefused = F => !!F && !!F.prague_call && F.prague_call.mobilised === false;
  // The alliance and, in chapter IV, its price; with `ours` our premier concludes it, so the sanacja holds it against PPS.
  function concludeAlliance(Q, F, t, cause, ours) {
    change(F, t, 'prague', 3 - F.prague, cause);
    change(F, t, 'west', CARD.prague.alliance_west, cause);
    change(F, t, 'army', CARD.prague.alliance_army, cause);
    if (rules.chapterNumber(Q.S) !== 4) return;
    politics.rightMobilise(Q, ALLIANCE.right, cause);
    if (ours) relate(Q, 'bbwr', ALLIANCE.sanacja, cause);
  }

  // The accord on the Poles beyond the Olza, July 1935 – July 1938, a month after the staffs begin to cooperate at the earliest.
  function olzaDue(Q) {
    const F = Q.S && Q.S.foreign;
    if (!F || F.prague !== 2 || F.olza || !lateDue(Q, 'olza') || !leads(Q.S)) return false;
    const since = staffsSince(F);
    return since === null || Q.time > since;
  }
  const olzaStatus = (Q, choice) => openStatus(Q, ['sign', 'reject'], choice);
  function olzaView(Q) {
    Q.pl_fr_result = '';
  }
  function olzaChoose(Q, choice) {
    return answer(Q, 'olza', choice, olzaDue, olzaStatus, (F, cause) => {
      F.olza_by = 'pps';
      if (choice === 'sign') {
        F.olza = 'signed';
        politics.rightMobilise(Q, OLZA.right_sign, cause);
        return L('Poland and Czechoslovakia sign an accord on the rights of the Poles beyond the Olza. Both states undertake not to change the border by force.',
          'Polska i Czechosłowacja podpisują umowę o prawach Polaków za Olzą. Oba państwa zobowiązują się nie zmieniać granicy siłą.');
      }
      F.olza = 'rejected';
      politics.rightMobilise(Q, OLZA.right_reject, cause);
      return L('Poland rejects the accord and demands talks about the border. Prague refuses.', 'Polska odrzuca umowę i żąda rozmów o granicy. Praga odmawia.');
    });
  }

  // The proposal of Prague, April 1938: to our premier after a year of the cooperation of the staffs, or to a cabinet friendly to Prague.
  function pragueProposes(S, F, t) {
    if (!fourthRuns(S) || quietAbroad(S) || !cabinetActive(S) || !F || F.prague !== 2 || !accordSigned(F) || F.alliance_closed || F.zaolzie === 'taken') return false;
    if (t < WINDOWS.prague_alliance[0] || t > WINDOWS.prague_alliance[1]) return false;
    if (!leads(S)) return friendlyCabinet(S);
    const since = staffsSince(F);
    return since === null || since <= ALLIANCE.staffs_by;
  }
  const allianceDue = Q => lateDue(Q, 'prague_alliance') && inCabinet(Q.S) && pragueProposes(Q.S, Q.S.foreign, Q.time);
  // The decision of a friendly cabinet, made once.
  function acceptsProposal(S, F, t) {
    if (!F.prague_proposal) F.prague_proposal = {t: t, intent: rules.roll(S, 'foreign:prague_alliance:intent') < ALLIANCE.friendly};
    return F.prague_proposal.intent;
  }
  const allianceStatus = (Q, choice) => openStatus(Q, leads(Q.S) ? ['accept', 'refuse'] : PARTNER_CHOICES, choice);
  // The subtitles of the two options against another premier, from the mirrors of partnerView (call it first).
  const persuadeSubtitle = (Q, then) => sentences([L('Cost: 2 resources.', 'Koszt: 2 jednostki środków.'), Q.pl_fr_persuade_line, then]);
  const threatSubtitle = (Q, then) => sentences([L('Cost: 0 resources.', 'Koszt: 0 jednostek środków.'), Q.pl_fr_threat_line, Q.pl_fr_threat_open ? then : '', Q.pl_fr_threat_after]);
  // `pl_fr_alliance`: 1 our premier decides, 2 a friendly cabinet does with our ministers; `pl_fr_intent`: 1 that cabinet intends to accept.
  function allianceView(Q) {
    const S = Q.S, ours = leads(S), intent = !ours && acceptsProposal(S, S.foreign, Q.time);
    Q.pl_fr_alliance = ours ? 1 : 2;
    // 1 when the staffs have cooperated for more than a year, 0 when for exactly a year.
    const since = staffsSince(S.foreign);
    Q.pl_fr_long = since === null || Q.time - since > 12 ? 1 : 0;
    Q.pl_fr_intent = intent ? 1 : 0;
    partnerView(Q, allianceStatus);
    Q.pl_fr_accept_line = sentences([
      L('Cost: 0 budget units. The trust of the West grows, and the army is better prepared for war thanks to the joint plans and the Czechoslovak arms.',
        'Koszt: 0 jednostek budżetu. Zaufanie Zachodu rośnie, a wojsko dzięki wspólnym planom i czechosłowackiej broni jest lepiej przygotowane do wojny.'),
      campKnown(S) ? L('The agitation of the right rises (+4), and relations with the sanacja worsen (−4), because Prague is bound by a pact of mutual assistance with Moscow as well.',
        'Wzburzenie prawicy wzrasta (+4), a stosunki z sanacją się pogarszają (−4), bo Pragę łączy pakt o wzajemnej pomocy także z Moskwą.') :
        L('The agitation of the right rises (+4), because Prague is bound by a pact of mutual assistance with Moscow as well.', 'Wzburzenie prawicy wzrasta (+4), bo Pragę łączy pakt o wzajemnej pomocy także z Moskwą.')]);
    Q.pl_fr_refuse_line = sentences([
      L('Cost: 0 budget units. Poland does not undertake to go to war in defence of Czechoslovakia, and the staffs cooperate as before.',
        'Koszt: 0 jednostek budżetu. Polska nie zobowiązuje się do wojny w obronie Czechosłowacji, a sztaby współpracują jak dotąd.'),
      leftHere(S) ? L('Prague will not repeat the proposal, and the discontent of the Left of PPS rises (+3), because the Left wants an alliance against Hitler.',
        'Praga nie ponowi propozycji, a niezadowolenie Lewicy PPS wzrasta (+3), bo Lewica chce sojuszu przeciw Hitlerowi.') : L('Prague will not repeat the proposal.', 'Praga nie ponowi propozycji.')]);
    Q.pl_fr_leave_line = intent ? L('Cost: 0 resources. Poland and Czechoslovakia will conclude a defensive alliance: the trust of the West will grow, the army will be better prepared for war, and the agitation of the right will rise (+4).',
      'Koszt: 0 jednostek środków. Polska i Czechosłowacja zawrą sojusz obronny: zaufanie Zachodu wzrośnie, wojsko będzie lepiej przygotowane do wojny, a wzburzenie prawicy wzrośnie (+4).') :
      L('Cost: 0 resources. The cabinet will reject the proposal, and the staffs will cooperate as before.', 'Koszt: 0 jednostek środków. Rząd odrzuci propozycję, a sztaby będą współpracować jak dotąd.');
    Q.pl_fr_persuade_title = intent ? L('Persuade the cabinet to reject the proposal', 'Przekonaj rząd, żeby odrzucił propozycję') :
      L('Persuade the cabinet to accept the proposal of Prague', 'Przekonaj rząd, żeby przyjął propozycję Pragi');
    Q.pl_fr_persuade_sub = persuadeSubtitle(Q, intent ? L('If he agrees, there will be no alliance, and Poland will not undertake to go to war in defence of Czechoslovakia.',
      'Jeśli się zgodzi, sojuszu nie będzie i Polska nie zobowiąże się do wojny w obronie Czechosłowacji.') :
      L('If he agrees, Poland and Czechoslovakia will conclude a defensive alliance, and the agitation of the right will rise (+4).', 'Jeśli się zgodzi, Polska i Czechosłowacja zawrą sojusz obronny, a wzburzenie prawicy wzrośnie (+4).'));
    Q.pl_fr_threat_title = intent ? L('Threaten to leave the cabinet if it accepts the proposal', 'Zagroź wyjściem z rządu, jeśli rząd przyjmie propozycję') :
      L('Threaten to leave the cabinet if it rejects the proposal', 'Zagroź wyjściem z rządu, jeśli rząd odrzuci propozycję');
    Q.pl_fr_threat_sub = threatSubtitle(Q, !intent && L('Once the alliance is concluded, the agitation of the right rises (+4).', 'Po zawarciu sojuszu wzburzenie prawicy wzrasta (+4).'));
    Q.pl_fr_result = '';
  }
  function allianceChoose(Q, choice) {
    return answer(Q, 'prague_alliance', choice, allianceDue, allianceStatus, (F, cause, record) => {
      const t = Q.time;
      if (choice === 'accept') {
        concludeAlliance(Q, F, t, cause, true);
        return allianceText();
      }
      if (choice === 'refuse') {
        F.alliance_closed = true;
        leftDissent(Q, ALLIANCE.refuse.lewica, cause);
        return L('Poland rejects the proposal of Prague. The staffs of both armies cooperate as before.', 'Polska odrzuca propozycję Pragi. Sztaby obu armii współpracują jak dotąd.');
      }
      const accepts = () => {
        concludeAlliance(Q, F, t, cause, false);
        return L('The cabinet accepts the proposal of Prague. Poland and Czechoslovakia conclude a defensive alliance.', 'Rząd przyjmuje propozycję Pragi. Polska i Czechosłowacja zawierają sojusz obronny.');
      };
      const rejects = () => {
        F.alliance_closed = true;
        return L('The cabinet rejects the proposal of Prague. The staffs of both armies cooperate as before.', 'Rząd odrzuca propozycję Pragi. Sztaby obu armii współpracują jak dotąd.');
      };
      const intent = acceptsProposal(Q.S, F, t), course = intent ? accepts : rejects;
      return choice === 'leave' ? course() : pressPremier(Q, 'prague_alliance', choice, record, cause, intent ? rejects : accepts, course);
    });
  }

  // The call of Prague, September 1938. `pl_fr_call`: 1 our premier decides, 2 another premier does with our ministers, 3 a friendly cabinet asks the
  // clubs of the Sejm; 0 no card.
  const callVariant = S => (leads(S) ? 1 : partner(S) ? 2 : friendlyCabinet(S) ? 3 : 0);
  const CALL_CHOICES = Object.freeze({0: Object.freeze([]), 1: Object.freeze(['mobilise', 'refuse']), 2: PARTNER_CHOICES, 3: Object.freeze(['support', 'wait'])});
  const callDue = Q => lateDue(Q, 'prague_call') && !!Q.S.foreign && Q.S.foreign.prague >= 3 && callVariant(Q.S) > 0;
  const callStatus = (Q, choice) => openStatus(Q, CALL_CHOICES[callVariant(Q.S)], choice);
  // The chance that a cabinet without our premier keeps the alliance, and that France goes to war: both grow with the trust of the West.
  const callChance = F => clip(CALL.base + (F.west - CALL.pivot) / 100, CALL.min, CALL.max);
  const franceChance = F => clip(WAR38.base + Math.max(0, F.west - WAR38.pivot) / 100, WAR38.base, WAR38.max);
  const callPush = S => (government.majorityWithoutPPS(S) ? CALL.push : CALL.push_needed);
  function franceLine(F) {
    const chance = franceChance(F);
    return chance < 0.20 ? L('France and Britain will most likely stay aside, and the two states will fight alone.', 'Francja i Anglia najpewniej pozostaną z boku i oba państwa będą walczyć same.') :
      chance < 0.30 ? L('France and Britain may stay aside, and then the two states will fight alone.', 'Francja i Anglia mogą pozostać z boku, a wtedy oba państwa będą walczyć same.') :
        L('France hesitates: it may come to help, but it may also stay aside.', 'Francja się waha: może przyjść z pomocą, ale może też pozostać z boku.');
  }
  // What the cabinet of another premier means to do, decided once.
  function callIntent(S, F, t) {
    if (!F.prague_call) F.prague_call = {t: t, intent: rules.roll(S, 'foreign:prague_call:intent') < callChance(F), mobilised: null, stance: null};
    return F.prague_call.intent;
  }
  const recordCall = (F, t, mobilised, stance) => { F.prague_call = {t: t, intent: F.prague_call ? F.prague_call.intent : null, mobilised: mobilised, stance: stance}; };
  // The alliance with Prague ends.
  function refusePrague(F, t, cause, west) {
    change(F, t, 'west', west, cause);
    change(F, t, 'prague', 1 - F.prague, cause);
    F.alliance_closed = true;
  }
  // A cabinet without our premier keeps the alliance or breaks it; both return the text.
  function cabinetMobilises(F, t, role, stance) {
    recordCall(F, t, true, stance);
    F.war38 = {t: t, role: role, france: null};
    return L('The cabinet proclaims a general mobilisation and declares that it will regard an attack on Czechoslovakia as an attack on Poland.',
      'Rząd ogłasza mobilizację powszechną i oświadcza, że napaść na Czechosłowację uzna za napaść na Polskę.');
  }
  function cabinetRefusesPrague(F, t, cause, stance) {
    recordCall(F, t, false, stance);
    refusePrague(F, t, cause, CALL.cabinet_west);
    return L('The cabinet declares that Poland will not go to war without France and Britain. The alliance with Czechoslovakia ceases to exist.',
      'Rząd oświadcza, że Polska nie przystąpi do wojny bez Francji i Anglii. Sojusz z Czechosłowacją przestaje istnieć.');
  }
  const cabinetKeepsWord = (S, F, push) => rules.roll(S, 'foreign:prague_call:cabinet') < clip(callChance(F) + push, 0.05, 0.95);
  function callView(Q) {
    const S = Q.S, F = S.foreign, left = leftHere(S), variant = callVariant(S), intent = variant === 2 && callIntent(S, F, Q.time), france = franceLine(F);
    Q.pl_fr_call = variant;
    Q.pl_fr_intent = intent ? 1 : 0;
    partnerView(Q, callStatus);
    Q.pl_fr_mobilise_line = sentences([L('Cost: 0 budget units. Mobilisation means war with Germany this very autumn.', 'Koszt: 0 jednostek budżetu. Mobilizacja oznacza wojnę z Niemcami jeszcze tej jesieni.'), france]);
    Q.pl_fr_refuse_line = sentences([L('Cost: 0 budget units. Peace lasts, and the alliance with Prague ceases to exist.', 'Koszt: 0 jednostek budżetu. Pokój trwa, a sojusz z Pragą przestaje istnieć.'),
      left ? L('Our credibility falls (−5), the discontent of the Left of PPS rises (+6), and the West and the International trust us less.',
        'Nasza wiarygodność spada (−5), niezadowolenie Lewicy PPS wzrasta (+6), a Zachód i Międzynarodówka ufają nam mniej.') :
        L('Our credibility falls (−5), and the West and the International trust us less.', 'Nasza wiarygodność spada (−5), a Zachód i Międzynarodówka ufają nam mniej.'),
      L('The army, which did not want this war, is better disposed towards our cabinet.', 'Wojsko, które nie chciało tej wojny, odnosi się do naszego rządu lepiej.')]);
    Q.pl_fr_leave_line = intent ? sentences([L('Cost: 0 resources. The cabinet will proclaim mobilisation, and that means war with Germany this very autumn.',
      'Koszt: 0 jednostek środków. Rząd ogłosi mobilizację, a to oznacza wojnę z Niemcami jeszcze tej jesieni.'), france]) :
      sentences([L('Cost: 0 resources. Peace lasts, the alliance with Prague ceases to exist, and the West trusts Poland less.', 'Koszt: 0 jednostek środków. Pokój trwa, sojusz z Pragą przestaje istnieć, a Zachód ufa Polsce mniej.'),
        left && L('The discontent of the Left of PPS rises (+4).', 'Niezadowolenie Lewicy PPS wzrasta (+4).')]);
    Q.pl_fr_persuade_title = intent ? L('Persuade the cabinet to refuse Prague', 'Przekonaj rząd, żeby odmówił Pradze') : L('Persuade the cabinet to keep the alliance', 'Przekonaj rząd, żeby dotrzymał sojuszu');
    Q.pl_fr_persuade_sub = persuadeSubtitle(Q, intent ? sentences([
      L('If he agrees, peace lasts, the alliance ceases to exist, and the West trusts Poland less.', 'Jeśli się zgodzi, pokój trwa, sojusz przestaje istnieć, a Zachód ufa Polsce mniej.'),
      left ? L('Our credibility falls (−3), and the discontent of the Left of PPS rises (+6).', 'Nasza wiarygodność spada (−3), a niezadowolenie Lewicy PPS wzrasta (+6).') :
        L('Our credibility falls (−3).', 'Nasza wiarygodność spada (−3).')]) :
      L('If he agrees, the cabinet will proclaim mobilisation, and that means war with Germany this very autumn.', 'Jeśli się zgodzi, rząd ogłosi mobilizację, a to oznacza wojnę z Niemcami jeszcze tej jesieni.'));
    Q.pl_fr_threat_title = intent ? L('Threaten to leave the cabinet if it proclaims mobilisation', 'Zagroź wyjściem z rządu, jeśli rząd ogłosi mobilizację') :
      L('Threaten to leave the cabinet if it refuses Prague', 'Zagroź wyjściem z rządu, jeśli rząd odmówi Pradze');
    // A threat that stops the mobilisation costs what the persuasion does; one that forces it means war.
    Q.pl_fr_threat_sub = threatSubtitle(Q, !intent ? L('Mobilisation means war with Germany this very autumn.', 'Mobilizacja oznacza wojnę z Niemcami jeszcze tej jesieni.') : (left ?
      L('When the cabinet refuses Prague, our credibility falls (−3), and the discontent of the Left of PPS rises (+6).', 'Gdy rząd odmówi Pradze, nasza wiarygodność spada (−3), a niezadowolenie Lewicy PPS wzrasta (+6).') :
      L('When the cabinet refuses Prague, our credibility falls (−3).', 'Gdy rząd odmówi Pradze, nasza wiarygodność spada (−3).')));
    Q.pl_fr_wait_line = sentences([L('Cost: 0 resources. The cabinet will be more willing to refuse Prague, and then peace lasts and the alliance ceases to exist.',
      'Koszt: 0 jednostek środków. Rząd chętniej odmówi Pradze, a wtedy pokój trwa i sojusz przestaje istnieć.'),
      left ? L('The discontent of the Left of PPS rises (+4), and the International trusts us less.', 'Niezadowolenie Lewicy PPS wzrasta (+4), a Międzynarodówka ufa nam mniej.') :
        L('The International trusts us less.', 'Międzynarodówka ufa nam mniej.')]);
    Q.pl_fr_result = '';
  }
  function callChoose(Q, choice) {
    return answer(Q, 'prague_call', choice, callDue, callStatus, (F, cause, record) => {
      const S = Q.S, t = Q.time;
      const mobilises = role => () => cabinetMobilises(F, t, role, choice), refuses = () => cabinetRefusesPrague(F, t, cause, choice);
      if (choice === 'mobilise') {
        recordCall(F, t, true, choice);
        F.war38 = {t: t, role: 'premier', france: null};
        return L('The cabinet proclaims a general mobilisation and declares in Berlin, Paris and London that it will regard an attack on Czechoslovakia as an attack on Poland.',
          'Rząd ogłasza mobilizację powszechną i oświadcza w Berlinie, Paryżu i Londynie, że napaść na Czechosłowację uzna za napaść na Polskę.');
      }
      if (choice === 'refuse') {
        const e = CALL.refuse;
        recordCall(F, t, false, choice);
        refusePrague(F, t, cause, e.west);
        government.changeCredibility(Q, cause, e.credibility, 'foreign_policy');
        leftDissent(Q, e.lewica, cause);
        security.lsiChange(Q, e.lsi, cause);
        F.army_shift = (F.army_shift || 0) + e.army;
        return L('Poland declares that without France and Britain it will not go to war. The alliance with Czechoslovakia ceases to exist.',
          'Polska oświadcza, że bez Francji i Anglii nie przystąpi do wojny. Sojusz z Czechosłowacją przestaje istnieć.');
      }
      if (choice === 'support') {
        government.changeCredibility(Q, cause, CALL.support.credibility, 'foreign_policy');
        return cabinetKeepsWord(S, F, callPush(S)) ? mobilises('support')() : refuses();
      }
      if (choice === 'wait') {
        leftDissent(Q, CALL.wait.lewica, cause);
        security.lsiChange(Q, CALL.wait.lsi, cause);
        return cabinetKeepsWord(S, F, -callPush(S)) ? mobilises('against')() : refuses();
      }
      const intent = callIntent(S, F, t);
      if (choice === 'leave') {
        if (intent) return mobilises('member')();
        leftDissent(Q, CALL.leave.lewica, cause);
        return refuses();
      }
      if (!intent) return pressPremier(Q, 'prague_call', choice, record, cause, mobilises('member'), refuses);
      return pressPremier(Q, 'prague_call', choice, record, cause, () => {
        government.changeCredibility(Q, cause, CALL.dissuade.credibility, 'foreign_policy');
        leftDissent(Q, CALL.dissuade.lewica, cause);
        return refuses();
      }, mobilises('member_against'));
    });
  }

  // The month: what a friendly cabinet does by itself, the proposal and the call of Prague without a card, and France once Poland has mobilised. The end of
  // the game follows in the same settlement (PolishInstitutions.endChapterWar).
  function settlePrague(Q, F, t, note, quiet) {
    const S = Q.S, runs = fourthRuns(S) && !quiet, P = WINDOWS.prague_alliance, C = WINDOWS.prague_call;
    if (runs && t <= ALLIANCE.until && !F.zaolzie && !F.alliance_closed && friendlyCabinet(S) && t - (S.cabinet.formed_at || 0) >= ALLIANCE.months) {
      const staffs = F.prague === 1;
      if (staffs) intelligenceWithPrague(F, t, 'foreign:friendly_staffs');
      if (!accordSigned(F)) {
        F.olza = 'signed';
        F.olza_by = 'cabinet';
        note(staffs ? 'olza_cabinet' : 'olza_cabinet_only');
      }
    }
    if (t >= WINDOWS.olza[1] && !F.done.olza) F.done.olza = {t: t, choice: 'none'};
    if (t >= P[0] && !F.done.prague_alliance) {
      const proposes = runs && pragueProposes(S, F, t), decides = proposes && !inCabinet(S);
      if (decides && acceptsProposal(S, F, t)) {
        concludeAlliance(Q, F, t, 'foreign:cabinet_prague_alliance', false);
        note('alliance_cabinet');
      } else if (decides || (proposes && t >= P[1])) {
        F.alliance_closed = true;
        note('alliance_declined');
      }
      if (decides || t >= P[1]) F.done.prague_alliance = {t: t, choice: decides ? 'cabinet' : 'none'};
    }
    if (t >= C[0] && !F.done.prague_call) {
      const called = runs && t === C[0] && F.prague >= 3;
      // The card of the clubs left without an answer: the cabinet decides without a push.
      if (called && callVariant(S) === 3 && cabinetKeepsWord(S, F, 0)) cabinetMobilises(F, t, 'silent', null);
      else if (called) {
        cabinetRefusesPrague(F, t, 'foreign:cabinet_prague_call', null);
        note('prague_refused');
      }
      F.done.prague_call = {t: t, choice: called ? 'cabinet' : 'none'};
    }
    if (F.war38 && F.war38.france === null) F.war38.france = rules.roll(S, 'foreign:war38:france') < franceChance(F);
  }

  // ---- Zaolzie, October 1938 (chapter IV) --------------------------------------------------------------------------------------------------------
  // Z — 2.30. H: the ultimatum to Prague of 30 IX 1938 and the entry of the army into Zaolzie. P: the talks, their chance and the reactions.
  const ZAOLZIE = Object.freeze({west: -10,
    talks: Object.freeze({cost: 1, west: 3, right: 3, chance: 0.40, prague: 0.15, friendship: 0.15, at: T(1938, 12), won_right: -3, won_voters: 0.5, lost_right: 2}),
    ultimatum: Object.freeze({voters: 0.5, right: -4, lewica: 4}), leave: Object.freeze({lewica: 3}), urge: Object.freeze({voters: 0.3, premier: 3, lewica: 5, lsi: -3}),
    march: Object.freeze({voters: 0.3, camp: 5, lewica: 4, lsi: -3}), condemn: Object.freeze({lewica: -4, lsi: 5, voters: -0.5, camp: -6})});
  const ZAOLZIE_CHOICES = Object.freeze({1: Object.freeze(['ultimatum', 'talks']), 2: Object.freeze(['leave', 'urge', 'persuade', 'threat']), 3: Object.freeze(['march', 'condemn'])});
  const zaolzieDue = Q => lateDue(Q, 'zaolzie');
  // `pl_fr_zaolzie`: 1 our premier decides, 2 another premier does with us in the cabinet, 3 the cabinet without us has already taken Zaolzie.
  const zaolzieVariant = S => (leads(S) ? 1 : partner(S) ? 2 : 3);
  // The sanacja and a right that governs in an authoritarian way confiscate the press of the opposition.
  const censored = S => sanacjaCabinet(S) || security.rightAuthoritarian(S);
  const DELIVERIES_STOP = [' France stops the deliveries of arms from the loan.', ' Francja wstrzymuje dostawy broni z pożyczki.'];
  function zaolzieStatus(Q, choice) {
    const status = openStatus(Q, ZAOLZIE_CHOICES[zaolzieVariant(Q.S)], choice);
    return status.available && choice === 'talks' ? treasury(Q, ZAOLZIE.talks.cost) : status;
  }
  const zaolzieChance = F => clip(ZAOLZIE.talks.chance + ZAOLZIE.talks.prague * F.prague + (F.prague_friendship ? ZAOLZIE.talks.friendship : 0) +
    (accordSigned(F) ? OLZA.talks : 0) + (callRefused(F) ? AFTER38.refusal.chance : 0), 0.05, 0.95);
  // Z — 2.33: our own premier refused Prague in September 1938.
  const weRefusedPrague = F => callRefused(F) && F.prague_call.stance === 'refuse';
  // The election of the Sejm is set for the next month.
  function electionNear(Q) {
    const next = Q.S.parliament.next_election;
    return !!next && next.time === Q.time + 1;
  }
  function zaolzieView(Q) {
    const S = Q.S, F = eventState(S, 'zaolzie'), left = leftHere(S), variant = zaolzieVariant(S);
    Q.pl_fr_zaolzie = variant;
    Q.pl_fr_vote = electionNear(Q) ? 1 : 0;
    Q.pl_fr_ultimatum_line = sentences([
      L('Cost: 0 resources. Prague will give way within a day, and the army will enter Zaolzie amid cheers. The support of PPS grows, and the agitation of the right falls (−4).',
        'Koszt: 0 jednostek środków. Praga ustąpi w ciągu doby i wojsko wejdzie na Zaolzie wśród wiwatów. Poparcie PPS rośnie, a wzburzenie prawicy spada (−4).'),
      left ? L('France and Britain will conclude that we are dividing Czechoslovakia together with Hitler, and the discontent of the Left of PPS rises (+4).',
        'Francja i Anglia uznają, że dzielimy Czechosłowację razem z Hitlerem, a niezadowolenie Lewicy PPS wzrasta (+4).') :
        L('France and Britain will conclude that we are dividing Czechoslovakia together with Hitler.', 'Francja i Anglia uznają, że dzielimy Czechosłowację razem z Hitlerem.'),
      deliveriesWait(F) && L('France will also stop the deliveries of arms from the loan.', 'Francja wstrzyma też dostawy broni z pożyczki.'),
      accordSigned(F) && L('The ultimatum breaks the accord on the Poles beyond the Olza, so the West and the International will receive it worse.',
        'Ultimatum łamie umowę o Polakach za Olzą, więc Zachód i Międzynarodówka przyjmą je gorzej.'),
      weRefusedPrague(F) && L('After the refusal of September our credibility falls again (−2).', 'Po wrześniowej odmowie nasza wiarygodność znów spada (−2).')]);
    Q.pl_fr_talks_refused = callRefused(F) ? 1 : 0;
    Q.pl_fr_talks_why = variant === 1 ? zaolzieStatus(Q, 'talks').reason : '';
    Q.pl_fr_leave_line = left ? L('Cost: 0 resources. The cabinet will give the ultimatum and the army will occupy Zaolzie, and the discontent of the Left of PPS rises (+3).',
      'Koszt: 0 jednostek środków. Rząd postawi ultimatum i wojsko zajmie Zaolzie, a niezadowolenie Lewicy PPS wzrasta (+3).') :
      L('Cost: 0 resources. The cabinet will give the ultimatum and the army will occupy Zaolzie.', 'Koszt: 0 jednostek środków. Rząd postawi ultimatum i wojsko zajmie Zaolzie.');
    const side = premierSide(S);
    Q.pl_fr_urge_line = sentences([
      L('Cost: 0 resources. The cabinet leans that way anyway, and our ministers share the credit with it.', 'Koszt: 0 jednostek środków. Rząd i tak się ku temu skłania, a nasi ministrowie dzielą z nim zasługę.'),
      side ? L('The support of PPS grows a little, and our relations ' + side + ' improve (+3).', 'Poparcie PPS trochę rośnie i stosunki ' + side + ' się poprawiają (+3).') :
        L('The support of PPS grows a little.', 'Poparcie PPS trochę rośnie.'),
      left ? L('The discontent of the Left of PPS rises markedly (+5), and the socialists of Europe turn away from us.', 'Niezadowolenie Lewicy PPS wyraźnie wzrasta (+5), a socjaliści Europy się od nas odwracają.') :
        L('The socialists of Europe turn away from us.', 'Socjaliści Europy się od nas odwracają.')]);
    const camp = variant === 3 ? governingCamp(S) : null;
    Q.pl_fr_march_line = sentences([
      L('Cost: 0 resources. The banners of PPS go beside the banners of the organisations of the government.', 'Koszt: 0 jednostek środków. Sztandary PPS idą obok sztandarów organizacji rządowych.'),
      camp ? L('The support of PPS grows a little, and the cabinet is friendlier to us (+5).', 'Poparcie PPS trochę rośnie i rząd jest nam życzliwszy (+5).') :
        L('The support of PPS grows a little.', 'Poparcie PPS trochę rośnie.'),
      left ? L('The discontent of the Left of PPS rises (+4), and the socialists of Europe turn away from us.', 'Niezadowolenie Lewicy PPS wzrasta (+4), a socjaliści Europy się od nas odwracają.') :
        L('The socialists of Europe turn away from us.', 'Socjaliści Europy się od nas odwracają.')]);
    Q.pl_fr_condemn_line = sentences([
      censored(S) ? L('Cost: 0 resources. The Supreme Council resolves that the cabinet has gone hand in hand with Hitler, and the censorship takes the resolution out of the newspapers.',
        'Koszt: 0 jednostek środków. Rada Naczelna uchwala, że rząd poszedł ręka w rękę z Hitlerem, a cenzura zdejmuje uchwałę z gazet.') :
        L('Cost: 0 resources. The Supreme Council resolves that the cabinet has gone hand in hand with Hitler, and “Robotnik” prints the resolution on its front page.',
          'Koszt: 0 jednostek środków. Rada Naczelna uchwala, że rząd poszedł ręka w rękę z Hitlerem, a „Robotnik” drukuje uchwałę na pierwszej stronie.'),
      left ? L('The discontent of the Left of PPS falls (−4), and the socialists of Europe receive our voice with appreciation.', 'Niezadowolenie Lewicy PPS spada (−4), a socjaliści Europy przyjmują nasz głos z uznaniem.') :
        L('The socialists of Europe receive our voice with appreciation.', 'Socjaliści Europy przyjmują nasz głos z uznaniem.'),
      camp ? L('The support of PPS falls, and the cabinet is markedly more hostile to us (−6).', 'Poparcie PPS spada, a rząd jest nam wyraźnie bardziej wrogi (−6).') :
        L('The support of PPS falls.', 'Poparcie PPS spada.')]);
    partnerView(Q, zaolzieStatus);
    Q.pl_fr_result = '';
  }
  // Poland takes Zaolzie by an ultimatum; returns the sentence on the deliveries of the loan when they stop.
  function takeZaolzie(F, t, cause) {
    change(F, t, 'west', ZAOLZIE.west, cause);
    F.zaolzie = 'taken';
    if (!deliveriesWait(F)) return '';
    F.loan_stopped = true;
    return L(DELIVERIES_STOP[0], DELIVERIES_STOP[1]);
  }
  // The outcome of the talks is rolled at once and comes in December (settleTalks).
  function talksWithPrague(Q, F, cause) {
    change(F, Q.time, 'west', ZAOLZIE.talks.west, cause);
    politics.rightMobilise(Q, ZAOLZIE.talks.right, cause);
    F.zaolzie = 'talks';
    F.zaolzie_talks = {won: rules.roll(Q.S, 'foreign:zaolzie:talks') < zaolzieChance(F)};
  }
  function zaolzieChoose(Q, choice) {
    return answer(Q, 'zaolzie', choice, zaolzieDue, zaolzieStatus, (F, cause, record) => {
      const S = Q.S, t = Q.time, e = ZAOLZIE[choice];
      let stopped = '';
      const cabinetTakes = () => {
        stopped = takeZaolzie(F, t, cause);
        return L('The cabinet gives Prague an ultimatum. Prague accepts it, and the army enters Zaolzie, greeted by crowds.',
          'Rząd stawia Pradze ultimatum. Praga je przyjmuje i wojsko wkracza na Zaolzie, witane przez tłumy.') + stopped;
      };
      const cabinetTalks = () => {
        talksWithPrague(Q, F, cause);
        return L('The cabinet gives no ultimatum and sends a delegation to Prague. The talks on a new border will last until the winter.',
          'Rząd nie stawia ultimatum i wysyła do Pragi delegację. Rozmowy o nowej granicy potrwają do zimy.');
      };
      if (choice === 'persuade' || choice === 'threat') return pressPremier(Q, 'zaolzie', choice, record, cause, cabinetTalks, cabinetTakes);
      if (choice === 'talks') {
        payState(Q, e.cost, cause, 'The talks with Prague', 'Rozmowy z Pragą');
        talksWithPrague(Q, F, cause);
        return L('Poland gives no ultimatum and sends a delegation to Prague. The talks on a new border will last until the winter.',
          'Polska nie stawia ultimatum i wysyła do Pragi delegację. Rozmowy o nowej granicy potrwają do zimy.');
      }
      const text = cabinetTakes();
      leftDissent(Q, e.lewica, cause);
      if (e.voters) moveVoters(Q, e.voters);
      if (e.lsi) security.lsiChange(Q, e.lsi, cause);
      if (e.right) politics.rightMobilise(Q, e.right, cause);
      if (e.premier) relate(Q, premierActor(S), e.premier, cause);
      if (e.camp) relate(Q, governingCamp(S), e.camp, cause);
      if (choice === 'condemn') F.zaolzie_condemned = true;
      if (choice === 'march') return L('The unions and the organisations of PPS march in honour of the army that has occupied Zaolzie.', 'Związki i organizacje PPS idą w pochodach na cześć wojska, które zajęło Zaolzie.') + stopped;
      if (choice === 'condemn') {
        return (censored(S) ? L('The Supreme Council of PPS resolves that Poland has taken part in the partition of Czechoslovakia. The censorship takes the resolution out of the newspapers, but leaflets with its text go round the factories.',
          'Rada Naczelna PPS uchwala, że Polska wzięła udział w rozbiorze Czechosłowacji. Cenzura zdejmuje uchwałę z gazet, ale ulotki z jej tekstem krążą po fabrykach.') :
          L('The Supreme Council of PPS resolves that Poland has taken part in the partition of Czechoslovakia. “Robotnik” prints the resolution on its front page.',
            'Rada Naczelna PPS uchwala, że Polska wzięła udział w rozbiorze Czechosłowacji. „Robotnik” drukuje uchwałę na pierwszej stronie.')) + stopped;
      }
      if (choice !== 'ultimatum') return text;
      if (accordSigned(F)) {
        change(F, t, 'west', AFTER38.accord.west, cause);
        security.lsiChange(Q, AFTER38.accord.lsi, cause);
      }
      if (weRefusedPrague(F)) government.changeCredibility(Q, cause, AFTER38.refusal.credibility, 'foreign_policy');
      return L('Prague accepts the ultimatum, and the army enters Zaolzie, greeted by crowds. Paris and London say that Poland has divided Czechoslovakia together with Hitler.',
        'Praga przyjmuje ultimatum i wojsko wkracza na Zaolzie, witane przez tłumy. Paryż i Londyn zarzucają Polsce, że podzieliła Czechosłowację razem z Hitlerem.') + stopped;
    });
  }

  // ---- Hitler's demands, January 1939 (chapter IV) --------------------------------------------------------------------------------------------------
  // Z — 2.30. H: the demands on Danzig and the motorway of X 1938, XI 1938 and I 1939, kept secret by the cabinet. P: the choices and the effects.
  const DEMANDS = Object.freeze({west: 5, output: -0.1, months: 6, reveal: Object.freeze({credibility: 5, premier: -10})});
  const demandsDue = Q => lateDue(Q, 'hitler_demands') && inCabinet(Q.S);
  // Z — 2.31: 1 our premier decides, 2 another premier refuses, 3 the cabinet of another premier intends to accept the demands.
  const demandsVariant = Q => (leads(Q.S) ? 1 : intendsToConcede(Q) ? 3 : 2);
  function demandsStatus(Q, choice) {
    const variant = demandsVariant(Q);
    if (choice === 'accept' && variant === 1) return communistsRefuse(Q.S);
    return openStatus(Q, variant === 1 ? ['tell', 'secret'] : variant === 2 ? ['keep', 'persuade', 'reveal'] : concedingChoices(Q.S), choice);
  }
  // The declaration of 1934 stands unless our premier rejected it, another one was persuaded or forced to, or nothing happened that month.
  function declarationSigned(F) {
    const d = F && F.done && F.done.berlin_declaration;
    if (!d) return true;
    if (d.choice === 'persuade' || d.choice === 'threat') return !d.won;
    return d.choice !== 'refuse' && d.choice !== 'none';
  }
  // The premier cannot govern without PPS: a cabinet of the sanacja by its need of our votes, another one by the majority.
  const premierNeedsPPS = Q => (sanacjaCabinet(Q.S) ? security.resistChance(Q) >= 1 : !government.majorityWithoutPPS(Q.S));
  function revealLine(Q) {
    const S = Q.S, side = premierSide(S), needs = premierNeedsPPS(Q), sanacja = sanacjaCabinet(S);
    const second = needs ? ['the premier will not remove our ministers, because he cannot govern without us.', 'premier nie usunie naszych ministrów, bo bez nas nie może rządzić.'] :
      sanacja ? ['the premier will remove our ministers from the cabinet, because the sanacja can govern without us.', 'premier usunie naszych ministrów z rządu, bo sanacja może rządzić bez nas.'] :
        ['the premier will remove our ministers from the cabinet, because he has a majority without us as well.', 'premier usunie naszych ministrów z rządu, bo ma większość także bez nas.'];
    return sentences([
      L('Cost: 0 resources. The country and the allies learn the truth, and our credibility grows (+5). People fear war, and for half a year production is a little lower.',
        'Koszt: 0 jednostek środków. Kraj i sojusznicy dowiadują się prawdy, a nasza wiarygodność rośnie (+5). Ludzie boją się wojny i przez pół roku produkcja jest trochę niższa.'),
      side ? L('Our relations ' + side + ' worsen markedly (−10), ' + (needs ? 'but ' : 'and ') + second[0], 'Stosunki ' + side + ' wyraźnie się pogarszają (−10), ' + (needs ? 'ale ' : 'a ') + second[1]) :
        L(capital(second[0]), capital(second[1]))]);
  }
  // `pl_fr_demands`: 1 our premier decides, 2 another premier refuses, 3 another premier intends to accept (demandsVariant); `pl_fr_signed`: the
  // declaration of 1934 stands.
  function demandsView(Q) {
    Q.pl_fr_demands = demandsVariant(Q);
    Q.pl_fr_accept_line = Q.pl_fr_demands === 1 ? L('Cost: 0 resources. Danzig is joined to Germany, a German motorway and railway will be built across Pomerania, and Hitler signs an agreement for twenty-five years. There will be no war for now, and trade with Germany revives, so for half a year production is a little higher. We lose many voters, discontent in the whole party rises markedly (+6), and our credibility falls (−5). The agitation of the right rises (+6), France and Britain stop regarding Poland as an ally, and the generals may try to overthrow the cabinet.',
      'Koszt: 0 jednostek środków. Gdańsk zostaje przyłączony do Niemiec, Niemcy zbudują przez Pomorze autostradę i linię kolejową, a Hitler podpisuje umowę na dwadzieścia pięć lat. Wojny na razie nie będzie, a handel z Niemcami ożywia się i przez pół roku produkcja jest trochę wyższa. Tracimy wielu wyborców, niezadowolenie w całej partii wyraźnie wzrasta (+6), a nasza wiarygodność spada (−5). Wzburzenie prawicy wzrasta (+6), Francja i Anglia przestają uważać Polskę za sojusznika, a generałowie mogą spróbować obalić rząd.') +
      (coalitionPartners(Q.S).length ? L(' The coalition partners may leave the cabinet, and without them we will lose the majority in the Sejm.', ' Koalicjanci mogą opuścić rząd, a bez nich utracimy większość w Sejmie.') : '') : '';
    Q.pl_fr_accept_why = Q.pl_fr_demands === 1 ? demandsStatus(Q, 'accept').reason : '';
    demandView(Q, Q.pl_fr_demands === 3, 'gdansk');
    Q.pl_fr_signed = declarationSigned(eventState(Q.S, 'hitler_demands')) ? 1 : 0;
    Q.pl_fr_reveal_line = Q.pl_fr_demands === 2 ? revealLine(Q) : '';
    partnerView(Q, demandsStatus);
    Q.pl_fr_result = '';
  }
  function tellAllies(S, F, t, cause) {
    change(F, t, 'west', DEMANDS.west, cause);
    economy.addShock(S.economy, {id: 'foreign_demands:output', channel: 'output', value: DEMANDS.output, starts_at: t, ends_at: t + DEMANDS.months});
    F.demands = 'told';
  }
  // The premier dismisses our ministers and governs on, as after his threat on the budget (leaveCabinet, 1.77); a cabinet of the sanacja as on the
  // card „Cena miejsca w rządzie” after a lost refusal (PolishSecurity.setPpsMode).
  function dismissOurMinisters(Q) {
    if (sanacjaCabinet(Q.S)) security.setPpsMode(Q, 'opposition', {course: 'none'});
    else government.leaveCabinet(Q, 'pps', 'demands_revealed');
    government.writeGovernmentMirrors(Q);
  }
  function demandsChoose(Q, choice) {
    return answer(Q, 'hitler_demands', choice, demandsDue, demandsStatus, (F, cause, record) => {
      const S = Q.S, t = Q.time;
      const cabinetTells = () => {
        tellAllies(S, F, t, cause);
        return L('The cabinet informs Paris and London of Hitler’s demands. The news reaches the newspapers, and queues form in front of the banks.',
          'Rząd powiadamia Paryż i Londyn o żądaniach Hitlera. Wiadomość trafia do gazet, a przed bankami ustawiają się kolejki.');
      };
      const cabinetHides = () => {
        F.demands = 'secret';
        return L('The cabinet rejects Hitler’s demands and keeps them secret. Our ministers are silent.', 'Rząd odrzuca żądania Hitlera i trzyma je w tajemnicy. Nasi ministrowie milczą.');
      };
      if (choice === 'accept') {
        cedeGdansk(Q, F, t, 'premier', cause);
        shareGuilt(Q, F, CEDE1, CEDE1.voters, cause);
        return L('The cabinet has signed an agreement with Germany: Danzig is joined to the Reich, and a German motorway and railway will be built across Pomerania. In many towns there are demonstrations against the cabinet, and the Supreme Council of PPS demands explanations from it.',
          'Rząd podpisał z Niemcami umowę: Gdańsk zostaje przyłączony do Rzeszy, a Niemcy zbudują przez Pomorze autostradę i linię kolejową. W wielu miastach dochodzi do demonstracji przeciw rządowi, a Rada Naczelna PPS żąda od niego wyjaśnień.') +
          partnersLeave(Q, F, 'gdansk_ceded', CEDE1, cause);
      }
      if (choice === 'demand') {
        const held = premierHeld(S);
        if (demandWins(Q, 'hitler_demands', record, cause)) {
          F.demands = 'secret';
          return L('The cabinet gives way before our threat and rejects Hitler’s demands.', 'Rząd ustępuje przed naszą groźbą i odrzuca żądania Hitlera.') +
            (held ? L(' The premier’s party holds it against us.', ' Partia premiera ma nam to za złe.') : '');
        }
        cedeGdansk(Q, F, t, null, cause);
        leaveAndFall(Q, F, 'gdansk_ceded');
        return L('The cabinet signs the agreement with Germany in spite of our objection. The ministers of PPS resign, and the cabinet loses its majority in the Sejm and falls. Danzig is joined to the Reich.',
          'Rząd podpisuje umowę z Niemcami mimo naszego sprzeciwu. Ministrowie PPS składają dymisję, rząd traci większość w Sejmie i upada. Gdańsk zostaje przyłączony do Rzeszy.');
      }
      if (choice === 'leave') {
        cedeGdansk(Q, F, t, null, cause);
        leaveOnly(Q, 'gdansk_ceded');
        return L('The cabinet signs the agreement with Germany. The ministers of PPS resign, and the party goes into opposition. Danzig is joined to the Reich.',
          'Rząd podpisuje umowę z Niemcami. Ministrowie PPS składają dymisję i partia przechodzi do opozycji. Gdańsk zostaje przyłączony do Rzeszy.');
      }
      if (choice === 'stay') {
        stayGdansk(Q, F, t, cause);
        return L('The cabinet signs the agreement with Germany, and the ministers of PPS stay in office. Danzig is joined to the Reich, and in many towns there are demonstrations against the cabinet.',
          'Rząd podpisuje umowę z Niemcami, a ministrowie PPS pozostają na stanowiskach. Gdańsk zostaje przyłączony do Rzeszy, a w wielu miastach dochodzi do demonstracji przeciw rządowi.');
      }
      if (choice === 'keep') return cabinetHides();
      if (choice === 'persuade') return pressPremier(Q, 'hitler_demands', choice, record, cause, cabinetTells, cabinetHides);
      if (choice === 'secret') {
        F.demands = 'secret';
        F.demands_ours = true;
        return L('The cabinet rejects Hitler’s demands and tells nobody of them.', 'Rząd odrzuca żądania Hitlera i zachowuje je w tajemnicy.');
      }
      if (choice === 'tell') {
        tellAllies(S, F, t, cause);
        return L('Poland informs Paris and London of Hitler’s demands. The news reaches the newspapers, and queues form in front of the banks.',
          'Polska powiadamia Paryż i Londyn o żądaniach Hitlera. Wiadomość trafia do gazet, a przed bankami ustawiają się kolejki.');
      }
      // Whether the premier needs us is read before the relation falls.
      const needs = premierNeedsPPS(Q);
      tellAllies(S, F, t, cause);
      government.changeCredibility(Q, cause, DEMANDS.reveal.credibility, 'foreign_policy');
      relate(Q, premierActor(S), DEMANDS.reveal.premier, cause);
      record.dismissed = !needs;
      if (!needs) dismissOurMinisters(Q);
      return L('“Robotnik” prints Hitler’s demands on its front page. The news goes round the country and abroad, and queues form in front of the banks.',
        '„Robotnik” drukuje żądania Hitlera na pierwszej stronie. Wiadomość obiega kraj i zagranicę, a przed bankami ustawiają się kolejki.') +
        (needs ? L(' The premier is furious, but he cannot govern without our votes.', ' Premier jest oburzony, ale bez naszych głosów nie może rządzić.') :
          L(' The premier removes our ministers from the cabinet.', ' Premier usuwa naszych ministrów z rządu.'));
    });
  }

  // ---- The concessions to Hitler, January–August 1939 (chapter IV) -------------------------------------------------------------------------------------
  // Z — 2.31 (the user's decisions U1 A, U2 A, U3 B and U4 A of 30 XII 2026). A: no Polish cabinet accepted the demands; the demand for all Pomerania
  // is invented. H: the Germans in Prague on 15 III 1939 and Klaipėda taken from Lithuania on 22–23 III 1939. P: all the numbers.
  // F.concession: {by: the cabinet that last conceded, pps: 'premier' | 'member' | null, t1, t2, active, ended: null | {t, how}}; `active` while that
  // cabinet governs and has refused no later demand (PolishSecurity.conceding).
  const CONCEDE = Object.freeze({base: 0.20, strike: Object.freeze({at: 0.30, per: 0.5}), relation: Object.freeze({at: 50, per: 0.003}),
    violence: Object.freeze({at: 15, per: 0.004, max: 0.10}), west: Object.freeze({at: 35, per: 0.004}), militia: 0.05, min: 0.03, max: 0.50, second: 0.5,
    demand: Object.freeze({base: 0.5, min: 0.5, max: 0.95, none: 0.75, likely: 0.70})});
  const CEDE1 = Object.freeze({west: -15, output: 0.1, months: 6, voters: -2, member_voters: -1, dissent: 6, credibility: -5, right: 6, army: -25, partner: -5,
    leave: Object.freeze({base: 0.6, per: 1 / 100, min: 0.2, max: 0.8})});
  const CEDE2 = Object.freeze({west: -15, output: -0.3, voters: -3, member_voters: -2, dissent: 8, credibility: -5, right: 6, army: -25, partner: -5, plot: T(1939, 7),
    leave: Object.freeze({base: 0.85, per: 1 / 200, min: 0.6, max: 0.95})});
  const REFUSE2 = Object.freeze({dissent: -3, right: -3, army: 15});
  const LAND = Object.freeze({gdansk_ceded: Object.freeze({step: 1, strike: 'c4_gdansk'}), pomerania_ceded: Object.freeze({step: 2, strike: 'c4_pomorze'}),
    protest: Object.freeze({credibility: 3, premier: -5}), accept: Object.freeze({premier: 5, dissent: 4, credibility: -3})});
  const landGiven = F => (F && F.berlin) || 0;
  // Z — 2.32: the concession is the pact with Hitler, active or already ended; none of the cards of the concessions belongs to it.
  const pactMade = F => !!F && !!F.concession && !!F.concession.pact;

  // Who may give way by itself: a cabinet of another premier that answers to the Sejm, without the communists, and the Military Government; never the
  // sanacja, the authoritarian right or the victors of the nationalist coup.
  function mayConcede(S) {
    const c = S.cabinet;
    if (!cabinetActive(S) || quietAbroad(S) || c.party === 'pps' || c.soviet || security.kppInCabinet(S) || security.kppBacksCabinet(S)) return false;
    return c.imposed === 'army_coup' || (!c.sanacja && !c.imposed && !security.rightAuthoritarian(S));
  }
  // The more our unions and the Milicja can do, the better our relation with the premier's party, the more unrest in the streets and the more the
  // West trusts Poland, the less the cabinet dares.
  function concedeChance(Q) {
    const S = Q.S, F = eventState(S, 'hitler_demands'), X = CONCEDE, actor = premierActor(S);
    const rel = S.cabinet && S.cabinet.imposed === 'army_coup' ? security.armyRelation(S) : hasRelation(S, actor) ? S.actors.relations[actor] : X.relation.at;
    const militia = !security.militiaAlive(S) ? X.militia : security.militiaStrong(S) ? -X.militia : 0;
    const chance = X.base + (X.strike.at - security.precedentStrikeChance(S)) * X.strike.per + (X.relation.at - rel) * X.relation.per +
      clip((X.violence.at - (S.politics.violence || 0)) * X.violence.per, -X.violence.max, X.violence.max) + (X.west.at - F.west) * X.west.per + militia;
    return Math.round(clip(chance, X.min, X.max) * 1e4) / 1e4;
  }
  // The decision of January, made once for the cabinet that governs (a new cabinet of the same month decides for itself with the same roll).
  function intendsToConcede(Q, t) {
    const S = Q.S, F = eventState(S, 'hitler_demands'), id = S.cabinet ? S.cabinet.id : null;
    // Nothing is decided before the month of the demands, whoever asks.
    if ((t === undefined ? Q.time : t) < WINDOWS.hitler_demands[0]) return false;
    if (!F.concede || (F.concede.by !== undefined && F.concede.by !== id)) {
      const may = mayConcede(S), chance = may ? concedeChance(Q) : 0;
      F.concede = {t: t === undefined ? Q.time : t, by: id, chance: chance, hit: may && rules.roll(S, 'foreign:concede:1939') < chance};
    }
    return F.concede.hit;
  }
  // The decision of June, only of the cabinet that gave up Gdańsk and still governs.
  function intendsToCedeAgain(Q, t) {
    const S = Q.S, F = S.foreign;
    if (!security.conceding(S) || pactMade(F)) return false;
    if (!F.concede2) F.concede2 = {t: t === undefined ? Q.time : t, hit: rules.roll(S, 'foreign:concede:1939:2') < CONCEDE.second};
    return F.concede2.hit;
  }

  function endConcession(F, t, how) {
    const x = F.concession;
    if (!x || !x.active) return;
    x.active = false;
    x.ended = {t: t, how: how};
  }
  // The cabinet that conceded no longer governs: it fell, resigned, was overthrown or lost to a revolution.
  function syncConcession(S, F, t) {
    if (F.concession && F.concession.active && !security.conceding(S)) endConcession(F, t, S.cabinet && S.cabinet.imposed === 'army_coup' ? 'coup' : 'fell');
  }

  // What Poland gives up, whoever decides.
  function cedeGdansk(Q, F, t, pps, cause) {
    const S = Q.S;
    change(F, t, 'berlin', 1 - landGiven(F), cause);
    F.demands = 'accepted';
    F.demands_ours = pps === 'premier';
    F.concession = {by: S.cabinet.id, pps: pps, t1: t, t2: null, active: true, ended: null};
    change(F, t, 'west', CEDE1.west, cause);
    economy.addShock(S.economy, {id: 'foreign_gdansk:output', channel: 'output', value: CEDE1.output, starts_at: t, ends_at: t + CEDE1.months});
    if (pps) politics.rightMobilise(Q, CEDE1.right, cause);
  }
  function cedePomerania(Q, F, t, pps, cause) {
    const S = Q.S;
    change(F, t, 'berlin', 2 - landGiven(F), cause);
    F.concession = Object.assign({t1: null}, F.concession, {by: S.cabinet.id, pps: pps, t2: t, active: true, ended: null});
    change(F, t, 'west', CEDE2.west, cause);
    economy.addShock(S.economy, {id: 'foreign_pomerania:output', channel: 'output', value: CEDE2.output, starts_at: t, ends_at: null});
    if (pps) F.plot_due = CEDE2.plot;
  }
  const wholeParty = (Q, value, cause) => dissent(Q, Object.keys(Q.S.actors.pps.factions).filter(id => factionHere(Q.S, id)).map(id => ({faction: id, dissent: value})), cause);
  // PPS shares in the concession: the voters, the discontent of the party and the generals; the credibility where the option names it.
  function shareGuilt(Q, F, spec, voters, cause, credible) {
    moveVoters(Q, voters, 10);
    wholeParty(Q, spec.dissent, cause);
    if (credible !== false) government.changeCredibility(Q, cause, spec.credibility, 'foreign_policy');
    F.army_shift = (F.army_shift || 0) + spec.army;
  }
  function stayGdansk(Q, F, t, cause) {
    cedeGdansk(Q, F, t, 'member', cause);
    shareGuilt(Q, F, CEDE1, CEDE1.member_voters, cause);
  }
  function stayPomerania(Q, F, t, cause) {
    cedePomerania(Q, F, t, 'member', cause);
    shareGuilt(Q, F, CEDE2, CEDE2.member_voters, cause);
  }

  // Our own cabinet: the communists allow no agreement with Hitler, and the coalition partners may leave.
  const communistsRefuse = S => (security.kppInCabinet(S) ? no(L('The communists sit in the cabinet and will not agree to any agreement with Hitler.', 'Komuniści zasiadają w rządzie i nie zgodzą się na żadną umowę z Hitlerem.')) :
    security.kppBacksCabinet(S) ? no(L('The cabinet rests on the votes of the communists, and they will not agree to any agreement with Hitler.', 'Rząd opiera się na głosach komunistów, a oni nie zgodzą się na żadną umowę z Hitlerem.')) : OK);
  const coalitionPartners = S => (S.cabinet.partner_ids || []).filter(id => id !== 'pps' && id !== 'kpp');
  // Two clubs of one party (the Stronnictwo Ludowe, the Stronnictwo Pracy) leave together: one roll under the name of the first.
  function partnerKey(S, id) {
    const pair = [security.slFormed(S) ? ['psl_piast', 'psl_wyzwolenie'] : [], security.labourFormed(S) ? ['npr', 'pschd'] : []].find(p => p.indexOf(id) >= 0);
    return pair ? pair[0] : id;
  }
  function partnerLeaveChance(S, id, spec) {
    const rel = hasRelation(S, id) ? S.actors.relations[id] : 50;
    return clip(spec.leave.base - (rel - 50) * spec.leave.per, spec.leave.min, spec.leave.max);
  }
  // Each partner decides after the relations have fallen. A cabinet left without a majority falls at once: a motion opened by the departure of a
  // partner is voted only at the settlement of the next month, and one departure replaces the motion of another (leaveCabinet). Returns the sentences.
  function partnersLeave(Q, F, step, spec, cause) {
    const S = Q.S, cabinet = S.cabinet, list = coalitionPartners(S);
    for (const id of list) relate(Q, id, spec.partner, cause);
    const gone = list.filter(id => rules.roll(S, 'foreign:partner_leaves:' + step + ':' + partnerKey(S, id)) < partnerLeaveChance(S, partnerKey(S, id), spec));
    if (!gone.length) return '';
    const names = security.rodNames(S, gone), plural = ['pschd', 'zln', 'other_minorities_rep'], many = security.rodMany(S, gone);
    for (const id of gone) government.leaveCabinet(Q, id, step);
    const falls = !cabinet.majority;
    if (falls) {
      government.cabinetFalls(Q, 'lost_majority');
      endConcession(F, Q.time, 'partners_left');
    } else if (cabinet.dismissal_motion && cabinet.dismissal_motion.status === 'open') cabinet.dismissal_motion.status = 'void';
    government.writeGovernmentMirrors(Q);
    return L(' ' + capital(names) + (many || (plural.indexOf(gone[0]) >= 0 && !(gone[0] === 'pschd' && security.labourFormed(S))) ? ' leave' : ' leaves') + ' the cabinet in protest.', ' ' + capital(names) + (many || gone[0] === 'other_minorities_rep' ? ' opuszczają' : ' opuszcza') + ' rząd na znak protestu.') +
      (falls ? L(' The cabinet no longer has a majority, and the Sejm dismisses it.', ' Rząd nie ma już większości i Sejm go odwołuje.') : L(' The cabinet keeps its majority in the Sejm.', ' Rząd zachowuje większość w Sejmie.'));
  }

  // Our ministers in a cabinet that intends to give way: they demand a refusal when it has no majority without us, leave it when it has one, or stay.
  const concedingChoices = S => [government.majorityWithoutPPS(S) ? 'leave' : 'demand', 'stay'];
  const premierHeld = S => !!S.cabinet.party && hasRelation(S, S.cabinet.party);
  const demandChance = S => (premierHeld(S) ? clip(CONCEDE.demand.base + (S.actors.relations[S.cabinet.party] - 50) / 100, CONCEDE.demand.min, CONCEDE.demand.max) : CONCEDE.demand.none);
  // `pl_fr_demand`: 1 the threat is open, 0 the cabinet has a majority without us.
  function demandView(Q, open, land) {
    const S = Q.S;
    Q.pl_fr_demand = open && !government.majorityWithoutPPS(S) ? 1 : 0;
    Q.pl_fr_demand_line = '';
    if (!Q.pl_fr_demand) return;
    const cost = premierHeld(S) ? L(', but the premier’s party will hold it against us (−3)', ', ale partia premiera będzie miała nam to za złe (−3)') : '';
    const gdansk = land === 'gdansk', what = gdansk ? ['Hitler’s demands', 'żądania Hitlera'] : ['Hitler’s demand', 'żądanie Hitlera'];
    // With even chances the cost is a sentence of its own.
    const after = premierHeld(S) ? [' If it gives way, the premier’s party will hold it against us (−3).', ' Jeśli ustąpi, partia premiera będzie miała nam to za złe (−3).'] : ['', ''];
    const deed = gdansk ? ['signs the agreement', 'podpisze umowę'] : ['gives up Pomerania', 'odda Pomorze'];
    Q.pl_fr_demand_line = demandChance(S) >= CONCEDE.demand.likely ?
      L('Cost: 0 resources. The cabinet has no majority without us, so it will most probably reject ' + what[0] + cost + '. If it ' + deed[0] + ' all the same, we will leave the cabinet, and it will lose its majority and fall.',
        'Koszt: 0 jednostek środków. Rząd nie ma bez nas większości, więc najpewniej odrzuci ' + what[1] + cost + '. Jeśli mimo to ' + deed[1] + ', opuścimy rząd, a on utraci większość i upadnie.') :
      L('Cost: 0 resources. The cabinet has no majority without us, but it is not certain whether it will give way: the chances that it rejects ' + what[0] + ' are even.' + after[0] + ' If it ' + deed[0] + ', we will leave the cabinet, and it will lose its majority and fall.',
        'Koszt: 0 jednostek środków. Rząd nie ma bez nas większości, ale nie jest pewne, czy ustąpi: szanse, że odrzuci ' + what[1] + ', są równe.' + after[1] + ' Jeśli ' + deed[1] + ', opuścimy rząd, a on utraci większość i upadnie.');
  }
  function demandWins(Q, id, record, cause) {
    record.won = rules.roll(Q.S, 'foreign:' + id + ':demand') < demandChance(Q.S);
    if (record.won && premierHeld(Q.S)) threaten(Q, cause);
    return record.won;
  }
  function leaveOnly(Q, reason) {
    government.leaveCabinet(Q, 'pps', reason);
    government.writeGovernmentMirrors(Q);
  }
  // PPS leaves, and the cabinet without a majority falls, also after the reform of the constructive vote (leaveCabinet would let it govern on).
  function leaveAndFall(Q, F, reason) {
    government.leaveCabinet(Q, 'pps', reason);
    if (cabinetActive(Q.S)) government.cabinetFalls(Q, 'lost_majority');
    endConcession(F, Q.time, 'pps_left');
    government.writeGovernmentMirrors(Q);
  }

  // The guarantee of Britain and France with the Air Defence Loan (SPRING): once, weaker after Gdańsk was given up, never while the concession lasts.
  function giveGuarantee(Q, F, t, note) {
    change(F, t, 'west', landGiven(F) >= 1 ? SPRING.west_ceded : SPRING.west, 'foreign:guarantee');
    note('guarantee');
    change(F, t, 'army', SPRING.army, 'foreign:air_loan');
    note(leads(Q.S) ? 'air_loan_ours' : 'air_loan');
    F.guarantee = t;
  }

  // The cards „Rząd oddaje Gdańsk” and „Rząd oddaje Pomorze”: PPS has no ministers in the cabinet that gave up the land.
  function landDue(Q, id) {
    const S = Q.S;
    return !!LAND[id].step && lateDue(Q, id) && !inCabinet(S) && !!S.foreign && S.foreign.berlin === LAND[id].step && !pactMade(S.foreign) && security.conceding(S) && S.foreign.concession.pps !== 'premier';
  }
  const landSupport = S => S.cabinet.pps_mode === 'external_support';
  function landStatus(Q, id, choice) {
    const status = openStatus(Q, ['strike', 'protest', 'accept'].concat(landSupport(Q.S) ? ['withdraw'] : []), choice);
    return status.available && choice === 'strike' ? cash(Q.S, security.LAND_STRIKE.cost) : status;
  }
  function landView(Q, id) {
    const S = Q.S, side = hasRelation(S, premierActor(S)), support = landSupport(S);
    Q.pl_fr_signed = declarationSigned(S.foreign) ? 1 : 0;
    Q.pl_fr_strike_line = security.landStrikeLine(Q, LAND[id].strike);
    Q.pl_fr_strike_why = landStatus(Q, id, 'strike').reason;
    Q.pl_fr_protest_line = side ? L('Cost: 0 resources. Our credibility grows (+3), and our relations with those in power worsen (−5). The cabinet stays in power.',
      'Koszt: 0 jednostek środków. Nasza wiarygodność rośnie (+3), a stosunki z rządzącymi się pogarszają (−5). Rząd pozostaje u władzy.') :
      L('Cost: 0 resources. Our credibility grows (+3). The cabinet stays in power.', 'Koszt: 0 jednostek środków. Nasza wiarygodność rośnie (+3). Rząd pozostaje u władzy.');
    Q.pl_fr_land_accept_line = L('Cost: 0 resources. We recognise that peace is worth this price. ' + (side ? 'Our relations with those in power improve (+5), and our organisations avoid repression.' : 'Our organisations avoid repression.') + ' Discontent in the whole party rises (+4), and our credibility falls (−3).',
      'Koszt: 0 jednostek środków. Uznajemy, że pokój jest wart tej ceny. ' + (side ? 'Stosunki z rządzącymi się poprawiają (+5), a nasze organizacje unikają represji.' : 'Nasze organizacje unikają represji.') + ' Niezadowolenie w całej partii wzrasta (+4), a nasza wiarygodność spada (−3).');
    Q.pl_fr_withdraw = support ? 1 : 0;
    Q.pl_fr_withdraw_line = support ? L('Cost: 0 resources. ', 'Koszt: 0 jednostek środków. ') + government.withdrawOutcomeText(Q) : '';
    Q.pl_fr_result = '';
  }
  function landChoose(Q, id, choice) {
    return answer(Q, id, choice, q => landDue(q, id), (q, x) => landStatus(q, id, x), (F, cause, record) => {
      const S = Q.S, t = Q.time, first = LAND[id].step === 1, actor = premierActor(S);
      if (choice === 'protest') {
        government.changeCredibility(Q, cause, LAND.protest.credibility, 'foreign_policy');
        relate(Q, actor, LAND.protest.premier, cause);
        return first ? L('PPS protests at rallies and in the press against giving up Danzig. The cabinet stays in power.', 'PPS protestuje na wiecach i w prasie przeciw oddaniu Gdańska. Rząd pozostaje u władzy.') :
          L('PPS protests at rallies and in the press against giving up Pomerania. The cabinet stays in power.', 'PPS protestuje na wiecach i w prasie przeciw oddaniu Pomorza. Rząd pozostaje u władzy.');
      }
      if (choice === 'accept') {
        relate(Q, actor, LAND.accept.premier, cause);
        wholeParty(Q, LAND.accept.dissent, cause);
        government.changeCredibility(Q, cause, LAND.accept.credibility, 'foreign_policy');
        return L('PPS declares that peace is worth this price. The cabinet stays in power, and discontent grows in the party.', 'PPS oświadcza, że pokój jest wart tej ceny. Rząd pozostaje u władzy, a w partii narasta niezadowolenie.');
      }
      if (choice === 'withdraw') {
        // The existing withdrawal of support without the month's action. A cabinet that stays without a majority (the constructive vote, the Military
        // Government) is described by the sentence of the option.
        const outcome = government.withdrawOutcomeText(Q);
        government.withdrawReactions(Q, S.cabinet.id, 'foreign');
        const left = government.leaveCabinet(Q, 'pps', 'withdraw');
        if (left.fell) endConcession(F, t, 'support_withdrawn');
        government.writeGovernmentMirrors(Q);
        return L('PPS withdraws its support from the cabinet. ', 'PPS wycofuje poparcie dla rządu. ') + (left.fell ? L('The cabinet loses its majority in the Sejm and falls.', 'Rząd traci większość w Sejmie i upada.') :
          left.outcome === 'majority' ? L('The cabinet has a majority without us as well and stays in power.', 'Rząd ma większość także bez nas i pozostaje u władzy.') : outcome);
      }
      record.won = security.landStrike(Q, LAND[id].strike);
      if (!record.won) return L('The strike breaks down. The police arrest the strike leaders, the unions lose part of their members, and the cabinet stays in power.',
        'Strajk się załamuje. Policja aresztuje przywódców strajku, związki tracą część członków, a rząd pozostaje u władzy.');
      endConcession(F, t, 'strike');
      government.cabinetResigns(Q, 'resignation');
      government.writeGovernmentMirrors(Q);
      return L('The strike holds and spreads over the whole country. The cabinet resigns. ', 'Strajk się utrzymuje i obejmuje cały kraj. Rząd podaje się do dymisji. ') +
        (first ? L('Danzig can no longer be recovered, ', 'Gdańska nie da się już odzyskać, ') : L('Danzig and Pomerania can no longer be recovered, ', 'Gdańska i Pomorza nie da się już odzyskać, ')) +
        L('but no later cabinet will accept Hitler’s further demands. The unions trust us more.', 'ale żaden następny rząd nie przyjmie dalszych żądań Hitlera. Związki bardziej nam ufają.');
    });
  }

  // The card „Hitler żąda Pomorza”, June 1939: our premier decides, also as the successor of a cabinet that gave up Gdańsk; our ministers under another
  // premier see it only when the cabinet that gave up Gdańsk intends to give way again.
  const pomeraniaDue = Q => lateDue(Q, 'pomerania_demand') && inCabinet(Q.S) && landGiven(Q.S.foreign) === 1 && !pactMade(Q.S.foreign) && (leads(Q.S) || intendsToCedeAgain(Q));
  const pomeraniaStatus = (Q, choice) => (leads(Q.S) && choice === 'cede' ? communistsRefuse(Q.S) : openStatus(Q, leads(Q.S) ? ['refuse'] : concedingChoices(Q.S), choice));
  // `pl_fr_pomerania`: 1 our premier decides, 2 another premier intends to give way.
  function pomeraniaView(Q) {
    const S = Q.S, F = S.foreign, ours = leads(S);
    Q.pl_fr_pomerania = ours ? 1 : 2;
    Q.pl_fr_refuse_line = L('Cost: 0 resources. The concessions end here: Hitler breaks the agreement and threatens war.', 'Koszt: 0 jednostek środków. Na tym kończą się ustępstwa: Hitler zrywa umowę i grozi wojną.') +
      (F.guarantee ? '' : L(' Britain and France promise Poland help, although after Danzig they trust us less.', ' Anglia i Francja obiecują Polsce pomoc, choć po Gdańsku ufają nam mniej.')) +
      L(' Discontent in the party falls (−3)', ' Niezadowolenie w partii spada (−3)') + (F.army_shift < 0 ? L(', and the army supports the cabinet again.', ', a wojsko ponownie popiera rząd.') : '.');
    Q.pl_fr_cede_line = L('Cost: 0 resources. Hitler gives the assurance that this is his last demand. Poland loses Gdynia and its access to the sea, its foreign trade depends from now on on German ports, and production falls. We lose many voters, discontent in the whole party rises markedly (+8) and a split threatens it, and the generals begin to prepare a coup.',
      'Koszt: 0 jednostek środków. Hitler zapewnia, że to jego ostatnie żądanie. Polska traci Gdynię i dostęp do morza, jej handel zagraniczny zależy odtąd od niemieckich portów, a produkcja spada. Tracimy wielu wyborców, niezadowolenie w całej partii wyraźnie wzrasta (+8) i grozi jej rozłam, a generałowie zaczynają przygotowywać zamach.') +
      (ours && coalitionPartners(S).length ? L(' The coalition partners will most probably leave the cabinet.', ' Koalicjanci najpewniej opuszczą rząd.') : '');
    Q.pl_fr_cede_why = ours ? pomeraniaStatus(Q, 'cede').reason : '';
    demandView(Q, !ours, 'pomerania');
    Q.pl_fr_result = '';
  }
  // Our premier refuses: the end of the concessions, the weaker guarantee when none was given yet, and the army comes back in part.
  function refusePomerania(Q, F, t, cause) {
    endConcession(F, t, 'refused');
    wholeParty(Q, REFUSE2.dissent, cause);
    politics.rightMobilise(Q, REFUSE2.right, cause);
    if (F.army_shift < 0) F.army_shift += REFUSE2.army;
  }
  function pomeraniaChoose(Q, choice) {
    return answer(Q, 'pomerania_demand', choice, pomeraniaDue, pomeraniaStatus, (F, cause, record) => {
      const S = Q.S, t = Q.time;
      if (choice === 'refuse') {
        refusePomerania(Q, F, t, cause);
        const promised = !F.guarantee;
        // The page itself tells of the promise; the month page only of the loan.
        if (promised) giveGuarantee(Q, F, t, id => { if (id !== 'guarantee') noteNews(F, t, id); });
        return L('The cabinet rejects the demand. Hitler breaks the agreement signed in the winter and threatens war.', 'Rząd odrzuca żądanie. Hitler zrywa umowę podpisaną zimą i grozi wojną.') +
          (promised ? L(' Britain and France promise Poland help in case of a German attack.', ' Anglia i Francja obiecują Polsce pomoc na wypadek niemieckiej napaści.') : '');
      }
      if (choice === 'cede') {
        cedePomerania(Q, F, t, 'premier', cause);
        shareGuilt(Q, F, CEDE2, CEDE2.voters, cause, false);
        politics.rightMobilise(Q, CEDE2.right, cause);
        return L('The cabinet signs a second agreement with Germany: Pomerania with Gdynia is joined to the Reich. In the whole country there are demonstrations, and part of the activists of PPS demand that the cabinet resign.',
          'Rząd podpisuje z Niemcami drugą umowę: Pomorze z Gdynią zostaje przyłączone do Rzeszy. W całym kraju dochodzi do demonstracji, a część działaczy PPS żąda ustąpienia rządu.') +
          partnersLeave(Q, F, 'pomerania_ceded', CEDE2, cause);
      }
      if (choice === 'demand') {
        if (demandWins(Q, 'pomerania_demand', record, cause)) {
          endConcession(F, t, 'refused');
          return L('The cabinet gives way before our threat and rejects Hitler’s demand. Hitler breaks the agreement signed in the winter.', 'Rząd ustępuje przed naszą groźbą i odrzuca żądanie Hitlera. Hitler zrywa umowę podpisaną zimą.');
        }
        cedePomerania(Q, F, t, null, cause);
        leaveAndFall(Q, F, 'pomerania_ceded');
        return L('The cabinet gives up Pomerania in spite of our objection. The ministers of PPS resign, and the cabinet loses its majority in the Sejm and falls.',
          'Rząd oddaje Pomorze mimo naszego sprzeciwu. Ministrowie PPS składają dymisję, rząd traci większość w Sejmie i upada.');
      }
      if (choice === 'leave') {
        cedePomerania(Q, F, t, null, cause);
        leaveOnly(Q, 'pomerania_ceded');
        return L('The cabinet gives up Pomerania. The ministers of PPS resign, and the party goes into opposition.', 'Rząd oddaje Pomorze. Ministrowie PPS składają dymisję i partia przechodzi do opozycji.');
      }
      stayPomerania(Q, F, t, cause);
      return L('The cabinet gives up Pomerania, and the ministers of PPS stay in office. In the whole country there are demonstrations.', 'Rząd oddaje Pomorze, a ministrowie PPS pozostają na stanowiskach. W całym kraju dochodzi do demonstracji.');
    });
  }
  // January without an answer: our ministers who did not answer stay in the cabinet that signs.
  function settleDemands(Q, F, t, cause) {
    // Z — 2.32: the authoritarian right may ally itself with Hitler instead.
    if (alliesWithHitler(Q, t)) signPact(Q, F, t, cause);
    else if (leads(Q.S) || !intendsToConcede(Q, t)) F.demands = 'secret';
    else if (inCabinet(Q.S)) stayGdansk(Q, F, t, cause);
    else cedeGdansk(Q, F, t, null, cause);
  }
  // June without an answer: the cabinet that gave up Gdańsk gives way again or refuses; every other cabinet refuses, ours too.
  function settlePomerania(Q, F, t, note, cause) {
    if (!leads(Q.S) && intendsToCedeAgain(Q, t)) {
      if (inCabinet(Q.S)) stayPomerania(Q, F, t, cause);
      else cedePomerania(Q, F, t, null, cause);
      return;
    }
    if (leads(Q.S)) refusePomerania(Q, F, t, cause);
    else endConcession(F, t, 'refused');
    if (t === WINDOWS.pomerania_demand[0]) note('pomerania_refused');
  }

  // ---- The alliance of the authoritarian right with Hitler, January–August 1939 (chapter IV) ------------------------------------------------------------
  // Z — 2.32 (the user's decisions H1 A, H2 A, H3 A and H4 A of 30 XII 2026). A: Poland refused to join the Anti-Comintern Pact, and the national democrats
  // saw Germany as the main enemy. H: from 24 X 1938 Germany tied Gdańsk and the road across Pomerania to that pact, signed by Germany and Japan on
  // 25 XI 1936 and joined by Italy on 6 XI 1937. P: all the numbers. The pact is a concession with the flag `pact` (F.concession), so all that a lasting
  // concession closes is closed by it too; the cards of the concessions and the demand for Pomerania do not follow it (pactMade).
  const ALLY = Object.freeze({base: 0.50, young: 0.10, strike: Object.freeze({at: 0.30, per: 0.5}), west: Object.freeze({at: 20, per: 0.004}), army: Object.freeze({at: 30, per: 0.004}),
    violence: Object.freeze({at: 15, per: 0.004, max: 0.10}), min: 0.15, max: 0.80,
    signed: Object.freeze({west: -25, output: 0.1, months: 6, democracy: 2})});
  const PACT = Object.freeze({
    all: Object.freeze({cost: 1, credibility: 3, lewica: 4, premier: -5}),
    partners: Object.freeze({cost: 1, credibility: 2, partner: 5, premier: -5}),
    club: Object.freeze({cost: 0, dissent: 4, credibility: -3}),
    refuse: Object.freeze({lewica: 4, zwiazkowcy: 4})});
  const PLOT = Object.freeze({cost: 2, lewica: -3, base: 0.30, helped: 0.10, rail: Object.freeze({at: 30, span: 40, max: 0.15}), front: 0.10, min: 0.10, max: 0.80,
    violence: 5, army: 15, army_refused: -10});
  const pactActive = S => security.hitlerPact(S);
  // Only the right that governs in an authoritarian way, the victors of the nationalist coup included; PPS neither sits in such a cabinet nor backs it.
  const mayAlly = S => cabinetActive(S) && !quietAbroad(S) && S.cabinet.party !== 'pps' && S.cabinet.pps_mode === 'opposition' && security.rightAuthoritarian(S);
  // The young among the national democrats, weak unions, the distrust of the West, a weak army and calm streets make the cabinet bolder.
  function allyChance(Q) {
    const S = Q.S, F = eventState(S, 'hitler_demands'), X = ALLY;
    const chance = X.base + (security.youngLead(S) || (S.cabinet && S.cabinet.imposed === 'national_coup') ? X.young : 0) +
      (X.strike.at - security.precedentStrikeChance(S)) * X.strike.per + (X.west.at - F.west) * X.west.per + (X.army.at - F.army) * X.army.per +
      clip((X.violence.at - (S.politics.violence || 0)) * X.violence.per, -X.violence.max, X.violence.max);
    return Math.round(clip(chance, X.min, X.max) * 1e4) / 1e4;
  }
  // The decision of January, made once for the cabinet that governs, like intendsToConcede.
  function alliesWithHitler(Q, t) {
    const S = Q.S, F = eventState(S, 'hitler_demands'), id = S.cabinet ? S.cabinet.id : null, at = t === undefined ? Q.time : t;
    if (at < WINDOWS.hitler_demands[0]) return false;
    if (!F.ally || F.ally.by !== id) {
      const may = mayAlly(S), chance = may ? allyChance(Q) : 0;
      F.ally = {t: at, by: id, chance: chance, hit: may && rules.roll(S, 'foreign:ally:1939') < chance};
    }
    return F.ally.hit;
  }
  function signPact(Q, F, t, cause) {
    const S = Q.S, X = ALLY.signed;
    change(F, t, 'berlin', 1 - landGiven(F), cause);
    F.demands = 'accepted';
    F.demands_ours = false;
    F.concession = {by: S.cabinet.id, pps: null, t1: t, t2: null, active: true, ended: null, pact: true};
    change(F, t, 'west', X.west, cause);
    economy.addShock(S.economy, {id: 'foreign_pact:output', channel: 'output', value: X.output, starts_at: t, ends_at: t + X.months});
    security.rightPrecedent(Q, 'hitler_pact', X.democracy);
  }

  // The card „Pakt z Hitlerem”, February 1939: the declaration of the opposition.
  const outsidePact = (Q, id) => lateDue(Q, id) && pactActive(Q.S) && !inCabinet(Q.S);
  const pactDue = Q => outsidePact(Q, 'pact');
  const pactPartners = S => security.alliesPeople(S).concat(security.alliesCentre(S));
  // „z ludowcami i ze Stronnictwem Pracy”: each partner with its preposition; '' without partners.
  function pactWith(S) {
    const centre = security.alliesCentre(S);
    return security.listWords((security.alliesPeople(S).length ? [L('with the ludowcy', 'z ludowcami')] : []).concat(centre.length && security.labourFormed(S) ? [L('with the Labour Party', 'ze Stronnictwem Pracy')] :
      centre.map(id => (id === 'npr' ? L('with NPR', 'z NPR') : L('with the Christian Democrats', 'z chadecją')))));
  }
  function pactStatus(Q, choice) {
    const status = openStatus(Q, ['all', 'club'].concat(pactPartners(Q.S).length ? ['partners'] : []), choice);
    return status.available && PACT[choice].cost ? cash(Q.S, PACT[choice].cost) : status;
  }
  function pactView(Q) {
    const S = Q.S, left = leftHere(S), side = hasRelation(S, premierActor(S)), words = pactWith(S);
    Q.pl_fr_signed = declarationSigned(S.foreign) ? 1 : 0;
    Q.pl_fr_pact_people = security.alliesPeople(S).length ? 1 : 0;
    Q.pl_fr_pact_partners = words ? 1 : 0;
    Q.pl_fr_pact_with = words;
    // The sentence on those in power is left out for a premier without a recorded relation.
    Q.pl_fr_pact_all_line = L('Cost: 1 resource. Our credibility rises (+3), and the strike against the pact and every later attempt to overthrow the cabinet will have better chances.', 'Koszt: 1 jednostka środków. Nasza wiarygodność rośnie (+3), a strajk przeciw paktowi i każda późniejsza próba obalenia rządu będą miały większe szanse.') +
      (left ? L(' The discontent of the Left of PPS rises (+4), because the declaration bears the signatures of national democrats', ' Niezadowolenie Lewicy PPS wzrasta (+4), bo pod odezwą są podpisy endeków') +
        (side ? L(', and our relations with those in power worsen (−5).', ', a stosunki z rządzącymi się pogarszają (−5).') : '.') :
        side ? L(' Our relations with those in power worsen (−5).', ' Stosunki z rządzącymi się pogarszają (−5).') : '');
    Q.pl_fr_pact_all_why = pactStatus(Q, 'all').reason;
    Q.pl_fr_pact_partners_line = !words ? '' : side ?
      L('Cost: 1 resource. Our credibility rises (+2), our relations ' + words + ' improve (+5), and those with the people in power worsen (−5).', 'Koszt: 1 jednostka środków. Nasza wiarygodność rośnie (+2), stosunki ' + words + ' się poprawiają (+5), a z rządzącymi się pogarszają (−5).') :
      L('Cost: 1 resource. Our credibility rises (+2), and our relations ' + words + ' improve (+5).', 'Koszt: 1 jednostka środków. Nasza wiarygodność rośnie (+2), a stosunki ' + words + ' się poprawiają (+5).');
    Q.pl_fr_pact_partners_why = words ? pactStatus(Q, 'partners').reason : '';
    Q.pl_fr_result = '';
  }
  function pactChoose(Q, choice) {
    return answer(Q, 'pact', choice, pactDue, pactStatus, (F, cause) => {
      const S = Q.S, X = PACT[choice], words = pactWith(S);
      pay(S, X.cost);
      government.changeCredibility(Q, cause, X.credibility, 'foreign_policy');
      if (choice === 'club') {
        wholeParty(Q, X.dissent, cause);
        return L('The parliamentary club of PPS issues a statement against the pact. The cabinet stays in power, and discontent grows in the party.', 'Klub poselski PPS ogłasza oświadczenie przeciw paktowi. Rząd pozostaje u władzy, a w partii narasta niezadowolenie.');
      }
      relate(Q, premierActor(S), X.premier, cause);
      if (choice === 'all') {
        leftDissent(Q, X.lewica, cause);
        F.pact_front = 'all';
        return L('PPS signs the declaration together with the whole opposition. The censor confiscates it on the day it is published, but copies of it go round the country.', 'PPS podpisuje odezwę razem z całą opozycją. Cenzura konfiskuje ją w dniu ogłoszenia, ale jej odpisy krążą po kraju.');
      }
      for (const id of pactPartners(S)) relate(Q, id, X.partner, cause);
      return L('PPS signs the declaration together ' + words + '. The censor confiscates it on the day it is published, but copies of it go round the country.', 'PPS podpisuje odezwę razem ' + words + '. Cenzura konfiskuje ją w dniu ogłoszenia, ale jej odpisy krążą po kraju.');
    });
  }

  // The card „Gdańsk w rękach Niemiec”, March 1939, in a later month than the declaration: the general strike.
  const pactStrikeDue = Q => outsidePact(Q, 'pact_strike') && !!Q.S.foreign.done.pact && Q.S.foreign.done.pact.t < Q.time;
  function pactStrikeStatus(Q, choice) {
    const status = openStatus(Q, ['strike', 'refuse'], choice);
    return status.available && choice === 'strike' ? cash(Q.S, security.LAND_STRIKE.cost) : status;
  }
  function pactStrikeView(Q) {
    const S = Q.S, left = leftHere(S), unionists = factionHere(S, 'zwiazkowcy');
    Q.pl_fr_strike_line = security.pactStrikeLine(Q);
    Q.pl_fr_strike_why = pactStrikeStatus(Q, 'strike').reason;
    Q.pl_fr_pact_refuse_line = L('Cost: 0 resources. The unions keep their strength, and the cabinet stays in power.', 'Koszt: 0 jednostek środków. Związki zachowują siły, a rząd pozostaje u władzy.') +
      (left && unionists ? L(' The discontent of the Left of PPS and of the trade unionists rises (+4).', ' Niezadowolenie Lewicy PPS i związkowców wzrasta (+4).') :
        left ? L(' The discontent of the Left of PPS rises (+4).', ' Niezadowolenie Lewicy PPS wzrasta (+4).') :
          unionists ? L(' The discontent of the trade unionists rises (+4).', ' Niezadowolenie związkowców wzrasta (+4).') : '');
    Q.pl_fr_result = '';
  }
  function pactStrikeChoose(Q, choice) {
    return answer(Q, 'pact_strike', choice, pactStrikeDue, pactStrikeStatus, (F, cause, record) => {
      if (choice === 'refuse') {
        dissent(Q, Object.keys(PACT.refuse).filter(id => factionHere(Q.S, id)).map(id => ({faction: id, dissent: PACT.refuse[id]})), cause);
        return L('PPS does not call a strike. The cabinet stays in power, and discontent grows in the party.', 'PPS nie ogłasza strajku. Rząd pozostaje u władzy, a w partii narasta niezadowolenie.');
      }
      record.won = security.landStrike(Q, 'c4_pact');
      if (!record.won) return L('The strike breaks down. The police arrest the strike leaders, the unions lose part of their members, and the cabinet stays in power.',
        'Strajk się załamuje. Policja aresztuje przywódców strajku, związki tracą część członków, a rząd pozostaje u władzy.');
      endConcession(F, Q.time, 'strike');
      government.cabinetResigns(Q, 'resignation');
      government.writeGovernmentMirrors(Q);
      return L('The strike holds and spreads over the whole country. The cabinet resigns, and the pact with Hitler is denounced. Danzig can no longer be recovered. The unions trust us more.',
        'Strajk się utrzymuje i obejmuje cały kraj. Rząd podaje się do dymisji, a pakt z Hitlerem zostaje wypowiedziany. Gdańska nie da się już odzyskać. Związki bardziej nam ufają.');
    });
  }

  // The card „Wojskowi przeciw paktowi”, June 1939: the plot of the officers, F.pact_plot = {t, helped, resolved: null | {t, won}}.
  const officersDue = Q => outsidePact(Q, 'pact_officers');
  function officersStatus(Q, choice) {
    const status = openStatus(Q, ['promise', 'refuse'], choice);
    return status.available && choice === 'promise' ? cash(Q.S, PLOT.cost) : status;
  }
  function officersView(Q) {
    Q.pl_fr_promise_why = officersStatus(Q, 'promise').reason;
    Q.pl_fr_officers_refuse_line = L('Cost: 0 resources. The military act alone and have smaller chances.', 'Koszt: 0 jednostek środków. Wojskowi działają sami i mają mniejsze szanse.') +
      (leftHere(Q.S) ? L(' The discontent of the Left of PPS falls (−3).', ' Niezadowolenie Lewicy PPS spada (−3).') : '') +
      L(' If the coup succeeds without us, the army will remember our refusal.', ' Jeśli przewrót powiedzie się bez nas, wojsko zapamięta naszą odmowę.');
    Q.pl_fr_result = '';
  }
  function officersChoose(Q, choice) {
    return answer(Q, 'pact_officers', choice, officersDue, officersStatus, (F, cause) => {
      const helped = choice === 'promise';
      if (helped) pay(Q.S, PLOT.cost);
      else leftDissent(Q, PLOT.lewica, cause);
      F.pact_plot = {t: Q.time, helped: helped, resolved: null};
      return helped ? L('PPS promises a strike of the railway workers on the day of the coup. The officers set the date.', 'PPS obiecuje strajk kolejarzy w dniu przewrotu. Oficerowie wyznaczają termin.') :
        L('PPS refuses to help. The officers will act alone.', 'PPS odmawia pomocy. Oficerowie będą działać sami.');
    });
  }

  // The page „Przewrót wojskowych”, July 1939, in a later month than the plot.
  const plotOpen = F => !!F.pact_plot && !F.pact_plot.resolved;
  const coupDue = Q => outsidePact(Q, 'pact_coup') && plotOpen(Q.S.foreign) && Q.time > Q.S.foreign.pact_plot.t;
  const coupStatus = (Q, choice) => openStatus(Q, ['seen'], choice);
  // The declaration of the whole opposition helps the officers, and so does our strike, the more the stronger the union of the railway workers.
  function plotChance(S) {
    const F = S.foreign, X = PLOT, rail = S.unions && S.unions.rail, mean = rail ? ((rail.reach || 0) + (rail.readiness || 0)) / 2 : 0;
    return Math.round(clip(X.base + (F.pact_plot && F.pact_plot.helped ? X.helped + X.rail.max * clip((mean - X.rail.at) / X.rail.span, 0, 1) : 0) + (F.pact_front === 'all' ? X.front : 0),
      X.min, X.max) * 1e4) / 1e4;
  }
  // Once, on the page or in the settlement; true when the officers win.
  function resolvePlot(Q, F, t, cause) {
    const S = Q.S, plot = F.pact_plot, won = rules.roll(S, 'foreign:pact_coup') < plotChance(S);
    plot.resolved = {t: t, won: won};
    if (won) {
      security.armyTakeover(Q);
      endConcession(F, t, 'coup');
      politics.violenceEffect(Q, cause + ':violence', PLOT.violence, 'army_coup');
      F.army_shift = (F.army_shift || 0) + (plot.helped ? PLOT.army : PLOT.army_refused);
    } else if (plot.helped) security.strikeBroken(S);
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    return won;
  }
  function coupView(Q) {
    Q.pl_fr_coup_intro = L('In the night units of the army occupy the government buildings, the radio and the railway stations in Warsaw.', 'W nocy oddziały wojska zajmują w Warszawie gmachy rządowe, radio i dworce.') +
      (Q.S.foreign.pact_plot.helped ? L(' At the call of PPS the railway workers stop work, so the cabinet cannot bring in reinforcements from the provinces.', ' Na wezwanie PPS kolejarze przerywają pracę, więc rząd nie może ściągnąć posiłków z prowincji.') : '') +
      L(' At dawn the fate of the cabinet hangs in the balance.', ' O świcie ważą się losy rządu.');
    Q.pl_fr_result = '';
  }
  function coupChoose(Q, choice) {
    return answer(Q, 'pact_coup', choice, coupDue, coupStatus, (F, cause, record) => {
      const helped = F.pact_plot.helped;
      record.won = resolvePlot(Q, F, Q.time, cause);
      if (record.won) return helped ?
        L('The military take control of Warsaw in a single night, and the strike of the railway workers does not let the cabinet bring in reinforcements. The ministers are arrested, and power passes to the Military Government, which denounces the pact with Hitler. The army remembers our help, but it does not bring back parliamentary government.',
          'Wojskowi opanowują Warszawę w ciągu jednej nocy, a strajk kolejarzy nie pozwala rządowi ściągnąć posiłków. Ministrowie zostają aresztowani, a władzę obejmuje rząd wojskowych, który wypowiada pakt z Hitlerem. Wojsko pamięta o naszej pomocy, ale rządów parlamentarnych nie przywraca.') :
        L('The military take control of Warsaw and arrest the ministers. Power passes to the Military Government, which denounces the pact with Hitler. The officers remember that PPS refused to help them.',
          'Wojskowi opanowują Warszawę i aresztują ministrów. Władzę obejmuje rząd wojskowych, który wypowiada pakt z Hitlerem. Oficerowie pamiętają, że PPS odmówiła im pomocy.');
      return L('The coup fails: units loyal to the cabinet take control of the capital, and the leaders of the plot face a court martial.', 'Przewrót się nie udaje: oddziały wierne rządowi opanowują stolicę, a przywódcy spisku stają przed sądem wojennym.') +
        (helped ? L(' The police arrest the leaders of the strike of the railway workers, and the unions lose part of their members (−5) and trust us less (−5).', ' Policja aresztuje przywódców strajku kolejarzy, a związki tracą część członków (−5) i mniej nam ufają (−5).') :
          L(' The cabinet stays in power.', ' Rząd pozostaje u władzy.'));
    });
  }
  // The settlement: the officers whom PPS did not answer act alone; a plot without its page is resolved at the end of its window; a plot against a
  // cabinet that no longer governs, or during a civil war, is dropped; the end of the pact is told once.
  function settlePact(Q, F, t, note, quiet) {
    if (t >= WINDOWS.pact_officers[1] && !F.done.pact_officers && !F.pact_plot && pactActive(Q.S) && !quiet) F.pact_plot = {t: t, helped: false, resolved: null};
    if (F.pact_plot && plotOpen(F)) {
      if (!pactActive(Q.S)) F.pact_plot.resolved = {t: t, won: null};
      else if (t >= WINDOWS.pact_coup[1]) {
        if (quiet) F.pact_plot.resolved = {t: t, won: null};
        else note(resolvePlot(Q, F, t, 'foreign:pact_coup:cabinet') ? 'pact_coup_won' : 'pact_coup_lost');
      }
    }
    if (pactMade(F) && !F.concession.active && !F.concession.denounced) {
      F.concession.denounced = true;
      note('pact_denounced');
    }
  }

  // ---- The army, 1936–1939 (chapter IV; Z — 2.34) ---------------------------------------------------------------------------------------------------------
  // Z — 2.34 (the user's decisions W1–W6 A of 30 XII 2026). H: the six-year plan of the army of 1936 and its shortage of money; the general inspector as the
  // designated commander-in-chief without commands of army groups, and the warning of senior officers of January 1938; the collections for the Fundusz Obrony
  // Narodowej and the proposal of PPS to train the workers of June 1938, the volunteer battalions of Obrona Narodowa; the work on the plan „Zachód” from
  // March 1939. A: the extra money, the changes in the command, the battalions at the plants, the arming of the Milicja and the guidelines of the cabinet for
  // the plan of war. P: the months, the prices and all the numbers. `army` is the readiness (hidden); `goodwill` the relation of the army with PPS
  // (armyRelation of PolishSecurity reads F.army_goodwill, F.army_money and F.army_cuts). F.army_shift is not used here: its sign means a concession.
  const ARMY = Object.freeze({
    money: Object.freeze({air: Object.freeze({budget: 2, army: 5, lewica: 3}), tanks: Object.freeze({budget: 3, army: 4, lewica: 5, output: 0.10, months: 12}),
      none: Object.freeze({lewica: -3}), calm_from: T(1938, 11)}),
    command: Object.freeze({fronts: Object.freeze({budget: 2, army: 8, goodwill: -5}), staffs: Object.freeze({budget: 1, army: 3}), leave: Object.freeze({goodwill: 5})}),
    people: Object.freeze({battalions: Object.freeze({budget: 1, army: 3}), arm: Object.freeze({budget: 1, army: 3, militia: 100, lewica: -5, right: 5}),
      none: Object.freeze({goodwill: 3, lewica: 3}), propose: Object.freeze({cost: 1, goodwill: 3, unions: -3, lewica: 3, army: 3}),
      train: Object.freeze({cost: 2, militia: 100, army: 1, goodwill: -3}), aside: Object.freeze({lewica: -3})}),
    plan: Object.freeze({line: Object.freeze({budget: 1, army: 2, army_lorries: 5}), rivers: Object.freeze({budget: 1, army: 7, west: -6, voters: -2, right: 8})}),
    spending: Object.freeze({raise: 2, cut: -3, factories: 4, early_cap: 6}), cop: 4, rod: 3, civil_war: -5});
  const ARMY_YEARS = Object.freeze(['army_money_36', 'army_money_37', 'army_money_38']);
  const ARMY_EVENTS = Object.freeze(ARMY_YEARS.concat(['army_command', 'army_people', 'army_plan']));
  // Our premier, or our minister of military affairs in a cabinet that is not the sanacja's.
  const armyOurs = S => leads(S) || (inCabinet(S) && !S.cabinet.sanacja && !S.cabinet.camp_foreign && (S.cabinet.portfolios || {}).reichswehr === 'pps');
  // Z — 2.46: the money for the army is a decision of the whole cabinet, so our ministers under another premier outside the sanacja take part in it.
  const armyMoneyOurs = S => armyOurs(S) || (inCabinet(S) && !S.cabinet.sanacja && !S.cabinet.camp_foreign);
  // A list or a number that a save of an earlier release does not have.
  const listOf = (F, key) => (F && F[key]) || [];
  const goodwill = (F, delta) => { F.army_goodwill = (F.army_goodwill || 0) + delta; };
  function addYear(F, key, year) {
    if (listOf(F, key).indexOf(year) < 0) F[key] = listOf(F, key).concat([year]);
  }
  // The whole price is checked: reformism does not make these orders cheaper (affordStatus would count its discount).
  function budgetStatus(Q, n) {
    const why = security.budgetWhy(Q.S, n);
    return why ? no(why) : OK;
  }

  // The card „Dodatkowe pieniądze dla wojska”, November of 1936, 1937 and 1938: one scene, the id of the open year.
  const moneyId = Q => ARMY_YEARS.find(id => eventOpen(Q, id)) || null;
  const armyMoneyDue = Q => { const id = moneyId(Q); return !!id && lateDue(Q, id) && armyMoneyOurs(Q.S); };
  function armyMoneyStatus(Q, choice) {
    return choice === 'air' || choice === 'tanks' ? budgetStatus(Q, ARMY.money[choice].budget) : openStatus(Q, ['none'], choice);
  }
  // After the Sudetenland nobody in the party objects to the armaments.
  const leftMinds = Q => leftHere(Q.S) && Q.time < ARMY.money.calm_from;
  // `pl_fr_army_money`: the year of the budget debate.
  function armyMoneyView(Q) {
    const left = leftMinds(Q);
    Q.pl_fr_army_money = rules.yearOf(Q.time);
    Q.pl_fr_air_line = L('Cost: 2 budget units. The towns and the factories get a defence against bombers: batteries of anti-aircraft guns and new fighter aircraft. This order improves the readiness of the army for war the fastest',
      'Koszt: 2 jednostki budżetu. Miasta i fabryki otrzymują obronę przed bombowcami: baterie dział przeciwlotniczych i nowe samoloty myśliwskie. To zamówienie najszybciej poprawia przygotowanie wojska do wojny') +
      (left ? L('; the discontent of the Left of PPS rises (+3).', '; niezadowolenie Lewicy PPS wzrasta (+3).') : '.');
    Q.pl_fr_air_why = armyMoneyStatus(Q, 'air').reason;
    Q.pl_fr_tanks_line = L('Cost: 3 budget units. The army gets tanks, and a part of the infantry lorries, so it is better prepared for war and changes its positions faster. The factories have orders for a year and production grows',
      'Koszt: 3 jednostki budżetu. Wojsko otrzymuje czołgi, a część piechoty ciężarówki, więc jest lepiej przygotowane do wojny i szybciej zmienia pozycje. Fabryki mają zamówienia na rok i produkcja rośnie') +
      (left ? L('; the discontent of the Left of PPS rises (+5).', '; niezadowolenie Lewicy PPS wzrasta (+5).') : '.');
    Q.pl_fr_tanks_why = armyMoneyStatus(Q, 'tanks').reason;
    Q.pl_fr_money_none_line = sentences([
      L('Cost: 0 budget units. The army carries out the plan at the present pace, and the money stays for public works and benefits.',
        'Koszt: 0 jednostek budżetu. Wojsko wykonuje plan w dotychczasowym tempie, a pieniądze pozostają na roboty publiczne i zasiłki.'),
      left && L('The discontent of the Left of PPS falls (−3).', 'Niezadowolenie Lewicy PPS spada (−3).')]);
    Q.pl_fr_result = '';
  }
  function armyMoneyChoose(Q, choice) {
    return answer(Q, moneyId(Q) || ARMY_YEARS[0], choice, armyMoneyDue, armyMoneyStatus, (F, cause) => {
      const t = Q.time, e = ARMY.money[choice], year = rules.yearOf(t);
      if (leftMinds(Q)) leftDissent(Q, e.lewica, cause);
      if (choice === 'none') return L('The army gets no extra money and carries out the plan of its expansion at the present pace.', 'Wojsko nie otrzymuje dodatkowych pieniędzy i wykonuje plan rozbudowy w dotychczasowym tempie.');
      F.army_orders = listOf(F, 'army_orders').concat([{t: t, year: year, kind: choice}]);
      addYear(F, 'army_money', year);
      change(F, t, 'army', e.army, cause);
      if (choice === 'air') {
        payState(Q, e.budget, cause, 'Anti-aircraft guns and fighter aircraft', 'Działa przeciwlotnicze i myśliwce');
        return L('The cabinet orders batteries of anti-aircraft guns and fighter aircraft to defend the towns and the factories.', 'Rząd zamawia baterie dział przeciwlotniczych i samoloty myśliwskie do obrony miast i fabryk.');
      }
      payState(Q, e.budget, cause, 'Tanks and lorries for the army', 'Czołgi i ciężarówki dla wojska');
      economy.addShock(Q.S.economy, {id: 'foreign_army_tanks:' + year + ':output', channel: 'output', value: e.output, starts_at: t, ends_at: t + e.months});
      return L('The cabinet orders tanks and lorries for the army in factories at home. The plants have orders for a year.', 'Rząd zamawia w krajowych fabrykach czołgi i ciężarówki dla wojska. Zakłady mają zamówienia na rok.');
    });
  }

  // The card „Kto dowodzi”, January 1938. `pl_fr_army_command`: 1 we decide, 2 our ministers under another premier.
  const armyCommandDue = Q => lateDue(Q, 'army_command') && inCabinet(Q.S);
  function armyCommandStatus(Q, choice) {
    if (!armyOurs(Q.S)) return openStatus(Q, PARTNER_CHOICES, choice);
    return choice === 'fronts' || choice === 'staffs' ? budgetStatus(Q, ARMY.command[choice].budget) : openStatus(Q, ['leave'], choice);
  }
  function armyCommandView(Q) {
    const ours = armyOurs(Q.S);
    Q.pl_fr_army_command = ours ? 1 : 2;
    Q.pl_fr_fronts_why = ours ? armyCommandStatus(Q, 'fronts').reason : '';
    Q.pl_fr_army_staffs_why = ours ? armyCommandStatus(Q, 'staffs').reason : '';
    Q.pl_fr_command_leave_title = ours ? L('Leave the command to the general inspector', 'Pozostaw dowodzenie generalnemu inspektorowi') : L('Leave the decision to the cabinet', 'Zostaw decyzję rządowi');
    Q.pl_fr_command_leave_line = ours ? L('Cost: 0 budget units. The cabinet changes nothing in the command. The officers see that we do not interfere in the affairs of the army and treat us more kindly.',
      'Koszt: 0 jednostek budżetu. Rząd niczego nie zmienia w dowodzeniu. Oficerowie widzą, że nie ingerujemy w sprawy wojska, i odnoszą się do nas życzliwiej.') :
      L('Cost: 0 resources. The command will stay unchanged: the commander-in-chief will lead all the armies by himself.', 'Koszt: 0 jednostek środków. Dowodzenie pozostanie bez zmian: naczelny wódz będzie kierował wszystkimi armiami sam.');
    partnerView(Q, armyCommandStatus);
    Q.pl_fr_result = '';
  }
  function armyCommandChoose(Q, choice) {
    return answer(Q, 'army_command', choice, armyCommandDue, armyCommandStatus, (F, cause, record) => {
      const t = Q.time, X = ARMY.command;
      const staffs = () => {
        change(F, t, 'army', X.staffs.army, cause);
        F.army_command = 'staffs';
        return L('Every commander of an army gets a staff and guidelines for the event of war.', 'Każdy dowódca armii otrzymuje sztab i wytyczne na wypadek wojny.');
      };
      const unchanged = () => L('The cabinet changes nothing in the command.', 'Rząd niczego nie zmienia w dowodzeniu.');
      if (!armyOurs(Q.S)) return choice === 'leave' ? unchanged() : pressPremier(Q, 'army_command', choice, record, cause, staffs, unchanged);
      if (choice === 'leave') {
        goodwill(F, X.leave.goodwill);
        return L('The cabinet leaves the command to the general inspector.', 'Rząd pozostawia dowodzenie generalnemu inspektorowi.');
      }
      if (choice === 'staffs') {
        payState(Q, X.staffs.budget, cause, 'Staffs of the commanders of the armies', 'Sztaby dowódców armii');
        return staffs() + L(' The general inspector accepts this change without objection.', ' Generalny inspektor przyjmuje tę zmianę bez sprzeciwu.');
      }
      payState(Q, X.fronts.budget, cause, 'Commands of the fronts', 'Dowództwa frontów');
      change(F, t, 'army', X.fronts.army, cause);
      goodwill(F, X.fronts.goodwill);
      F.army_command = 'fronts';
      return L('The cabinet creates the commands of two fronts with their own staffs and radio stations. The general inspector regards it as an interference of the cabinet in the command.',
        'Rząd tworzy dowództwa dwóch frontów z własnymi sztabami i radiostacjami. Generalny inspektor uznaje to za ingerencję rządu w dowodzenie.');
    });
  }

  // The card „Uzbrojenie ludu”, June 1938, in every game. `pl_fr_army_people`: 1 we decide, 2 a card of the party.
  const armyPeopleDue = Q => lateDue(Q, 'army_people');
  // The cabinets that answer no proposal of PPS: the sanacja, an authoritarian right, the victors of a coup.
  const armyHostile = S => sanacjaCabinet(S) || (!!S.cabinet && (S.cabinet.imposed === 'army_coup' || S.cabinet.imposed === 'national_coup')) || security.rightAuthoritarian(S);
  function militiaStatus(S) {
    if (S.militia && S.militia.banned) return no(L('Milicja is banned.', 'Milicja jest zakazana.'));
    return security.militiaAlive(S) ? OK : no(L('Only with the Milicja of PPS.', 'Tylko gdy PPS ma Milicję.'));
  }
  function armyPeopleStatus(Q, choice) {
    const S = Q.S, X = ARMY.people;
    if (armyOurs(S)) {
      if (choice === 'battalions') return budgetStatus(Q, X.battalions.budget);
      if (choice !== 'arm') return openStatus(Q, ['none'], choice);
      const militia = militiaStatus(S);
      return militia.available ? budgetStatus(Q, X.arm.budget) : militia;
    }
    if (choice === 'propose') return cash(S, X.propose.cost);
    if (choice !== 'train') return openStatus(Q, ['aside'], choice);
    const militia = militiaStatus(S);
    return militia.available ? cash(S, X.train.cost) : militia;
  }
  function armyPeopleView(Q) {
    const S = Q.S, ours = armyOurs(S), left = leftHere(S), armed = !!S.militia && !!S.militia.armed, why = choice => armyPeopleStatus(Q, choice).reason;
    Q.pl_fr_army_people = ours ? 1 : 2;
    Q.pl_fr_battalions_why = ours ? why('battalions') : '';
    Q.pl_fr_arm_line = L('Cost: 1 budget unit. The Milicja gets rifles from the depots of the army and trains the workers itself. The Milicja grows (+100 people)',
      'Koszt: 1 jednostka budżetu. Milicja otrzymuje karabiny z magazynów wojska i sama szkoli robotników. Milicja rośnie (+100 ludzi)') +
      (armed ? '' : L(' and is armed from now on', ' i jest odtąd uzbrojona')) +
      (left ? L(', the discontent of the Left of PPS falls (−5)', ', niezadowolenie Lewicy PPS spada (−5)') : '') +
      L(', but the officers regard it as an army of the party, and the agitation of the right rises (+5).', ', ale oficerowie uznają ją za partyjne wojsko, a wzburzenie prawicy rośnie (+5).');
    Q.pl_fr_arm_why = ours ? why('arm') : '';
    Q.pl_fr_people_none_line = L('Cost: 0 budget units. The army itself picks the volunteers for its battalions, without the unions and the party. The officers see that we do not build an armed force of our own and treat us more kindly',
      'Koszt: 0 jednostek budżetu. Wojsko samo dobiera ochotników do swoich batalionów, bez udziału związków i partii. Oficerowie widzą, że nie budujemy własnej siły zbrojnej, i odnoszą się do nas życzliwiej') +
      (left ? L('; the discontent of the Left of PPS rises (+3).', '; niezadowolenie Lewicy PPS wzrasta (+3).') : '.');
    const answerOf = armyHostile(S) ? L('The cabinet, which does not trust us, will leave the proposal unanswered, but the officers will remember our gesture; ',
      'Rząd, który nam nie ufa, pozostawi propozycję bez odpowiedzi, ale oficerowie zapamiętają nasz gest; ') :
      // A premier without a party has no relation to speak of: the chances are even (persuadeChance).
      premierKind(S) === 'none' ? L('The cabinet may agree, and the chances of it are even; ', 'Rząd może się zgodzić, a szanse na to są równe; ') :
        L('The cabinet may agree, and the better our relations with the party of the premier, the greater the chance; ', 'Rząd może się zgodzić, a szansa jest tym większa, im lepsze są nasze stosunki z partią premiera; ');
    Q.pl_fr_propose_line = L('Cost: 1 resource. We declare that the party and the unions will take part in the collections for the fund and propose to the army to train the workers in units of their own. ',
      'Koszt: 1 jednostka środków. Zgłaszamy udział partii i związków w zbiórkach na fundusz i proponujemy wojsku szkolenie robotników w ich własnych oddziałach. ') + answerOf +
      (left ? L('the discontent of the Left of PPS rises (+3), and the trust of the unions in the party falls (−3).', 'niezadowolenie Lewicy PPS wzrasta (+3), a zaufanie związków do partii spada (−3).') :
        L('the trust of the unions in the party falls (−3).', 'zaufanie związków do partii spada (−3).'));
    Q.pl_fr_propose_why = ours ? '' : why('propose');
    Q.pl_fr_train_why = ours ? '' : why('train');
    Q.pl_fr_people_aside_line = sentences([
      L('Cost: 0 resources. We collect no money and propose nothing to the army: the defence of the country stays a matter of the cabinet.',
        'Koszt: 0 jednostek środków. Nie zbieramy pieniędzy i niczego wojsku nie proponujemy: obrona kraju pozostaje sprawą rządu.'),
      left && L('The discontent of the Left of PPS falls (−3).', 'Niezadowolenie Lewicy PPS spada (−3).')]);
    Q.pl_fr_result = '';
  }
  function armyPeopleChoose(Q, choice) {
    return answer(Q, 'army_people', choice, armyPeopleDue, armyPeopleStatus, (F, cause, record) => {
      const S = Q.S, t = Q.time, e = ARMY.people[choice];
      if (e.cost) pay(S, e.cost);
      if (e.lewica) leftDissent(Q, e.lewica, cause);
      if (e.goodwill) goodwill(F, e.goodwill);
      if (e.militia) S.militia.strength = (S.militia.strength || 0) + e.militia;
      if (choice === 'propose') {
        const proposed = L('We declare that we will take part in the collections for the Fundusz Obrony Narodowej and propose to the army to train the workers. ', 'Zgłaszamy udział w zbiórkach na Fundusz Obrony Narodowej i proponujemy wojsku szkolenie robotników. ');
        security.unionsTrust(S, e.unions);
        const hostile = armyHostile(S);
        record.consent = !hostile && rules.roll(S, 'foreign:army_people:consent') < persuadeChance(S);
        if (hostile) return proposed + L('The cabinet leaves the proposal unanswered.', 'Rząd pozostawia propozycję bez odpowiedzi.');
        if (!record.consent) return proposed + L('The cabinet rejects the proposal.', 'Rząd odrzuca propozycję.');
        change(F, t, 'army', e.army, cause);
        F.battalions = true;
        return proposed + L('The cabinet accepts the proposal: volunteer workers’ battalions under the command of officers are formed at the big plants.', 'Rząd przyjmuje propozycję: przy wielkich zakładach powstają ochotnicze bataliony robotnicze pod dowództwem oficerów.');
      }
      if (e.army) change(F, t, 'army', e.army, cause);
      if (choice === 'battalions') {
        payState(Q, e.budget, cause, 'Workers’ battalions', 'Bataliony robotnicze');
        F.battalions = true;
        return L('Volunteer workers’ battalions are formed at the big plants: the trade unions put forward the volunteers, and officers command them.', 'Przy wielkich zakładach powstają ochotnicze bataliony robotnicze: ochotników zgłaszają związki zawodowe, a dowodzą nimi oficerowie.');
      }
      if (choice === 'arm') {
        payState(Q, e.budget, cause, 'Arms and training of the Milicja', 'Uzbrojenie i szkolenie Milicji');
        S.militia.armed = true;
        politics.rightMobilise(Q, e.right, cause);
        return L('The Milicja gets rifles from the depots of the army and begins to train the workers. The officers regard it as an army of the party.', 'Milicja otrzymuje karabiny z magazynów wojska i rozpoczyna szkolenie robotników. Oficerowie uznają ją za partyjne wojsko.');
      }
      if (choice === 'train') return L('The instructors of the Milicja begin the military training of the workers. The officers regard the Milicja as an army of the party.', 'Instruktorzy Milicji rozpoczynają szkolenie wojskowe robotników. Oficerowie uznają Milicję za partyjne wojsko.');
      if (choice === 'aside') return L('The party takes no part in the collections and proposes nothing to the army.', 'Partia nie bierze udziału w zbiórkach i niczego wojsku nie proponuje.');
      return L('The army itself picks the volunteers for its battalions, without the unions and the party.', 'Wojsko samo dobiera ochotników do swoich batalionów, bez udziału związków i partii.');
    });
  }

  // The card „Plan wojny”, March 1939, not in a cabinet that gave way to Hitler. `pl_fr_army_plan`: 1 we decide, 2 our ministers under another
  // premier and our premier who left the army to the sanacja (2.46).
  const armyPlanDue = Q => lateDue(Q, 'army_plan') && inCabinet(Q.S) && !security.conceding(Q.S);
  function armyPlanStatus(Q, choice) {
    if (!armyOurs(Q.S)) return openStatus(Q, PARTNER_CHOICES, choice);
    return choice === 'line' || choice === 'rivers' ? budgetStatus(Q, ARMY.plan[choice].budget) : openStatus(Q, ['border'], choice);
  }
  const firstTanks = F => listOf(F, 'army_orders').find(o => o.kind === 'tanks') || null;
  function armyPlanView(Q) {
    const S = Q.S, ours = armyOurs(S), tanks = firstTanks(eventState(S, 'army_plan'));
    Q.pl_fr_army_plan = ours ? 1 : 2;
    Q.pl_fr_plan_line = L('Cost: 1 budget unit. This is the middle plan: the armies take positions at the border, but the sappers already prepare bridges, fortifications and depots on the Narew, the Vistula and the San, where the army is to withdraw after the first battle.',
      'Koszt: 1 jednostka budżetu. To plan pośredni: armie zajmują pozycje przy granicy, ale saperzy już teraz przygotowują mosty, umocnienia i składy nad Narwią, Wisłą i Sanem, dokąd wojsko ma się wycofać po pierwszej bitwie.') +
      (tanks ? L(' The lorries ordered in ' + tanks.year + ' will let the infantry break away from the enemy.', ' Ciężarówki zamówione w ' + tanks.year + ' roku pozwolą piechocie oderwać się od nieprzyjaciela.') :
        L(' The staff warns that infantry without motor vehicles may not manage to withdraw before the German tanks.', ' Sztab ostrzega, że piechota bez samochodów może nie zdążyć z odwrotem przed niemieckimi czołgami.'));
    Q.pl_fr_line_why = ours ? armyPlanStatus(Q, 'line').reason : '';
    Q.pl_fr_rivers_why = ours ? armyPlanStatus(Q, 'rivers').reason : '';
    partnerView(Q, armyPlanStatus);
    Q.pl_fr_result = '';
  }
  function armyPlanChoose(Q, choice) {
    return answer(Q, 'army_plan', choice, armyPlanDue, armyPlanStatus, (F, cause, record) => {
      const t = Q.time, X = ARMY.plan;
      const line = () => {
        change(F, t, 'army', firstTanks(F) ? X.line.army_lorries : X.line.army, cause);
        F.war_plan = 'line';
        return L('The sappers begin the work on the Narew, the Vistula and the San.', 'Saperzy rozpoczynają prace nad Narwią, Wisłą i Sanem.');
      };
      if (!armyOurs(Q.S)) {
        const border = () => {
          F.war_plan = 'border';
          return L('The cabinet orders the staff to defend the whole border, and nobody prepares the line of the rivers.', 'Rząd poleca sztabowi bronić całej granicy, a linii rzek nikt nie przygotowuje.');
        };
        if (choice !== 'leave') return pressPremier(Q, 'army_plan', choice, record, cause, line, border);
        F.war_plan = 'border';
        return L('The cabinet orders the staff to defend the whole border.', 'Rząd poleca sztabowi bronić całej granicy.');
      }
      if (choice === 'border') {
        F.war_plan = 'border';
        return L('The cabinet orders the staff to defend the whole border. The armies will take positions along the border with Germany.', 'Rząd poleca sztabowi bronić całej granicy. Armie zajmą pozycje wzdłuż granicy z Niemcami.');
      }
      if (choice === 'line') {
        payState(Q, X.line.budget, cause, 'Fortifications on the Narew, the Vistula and the San', 'Umocnienia nad Narwią, Wisłą i Sanem');
        line();
        return L('The cabinet orders the staff to fight a battle at the border and to prepare the withdrawal: the sappers begin the work on the Narew, the Vistula and the San.',
          'Rząd poleca sztabowi stoczyć bitwę przy granicy i przygotować odwrót: saperzy rozpoczynają prace nad Narwią, Wisłą i Sanem.');
      }
      payState(Q, X.rivers.budget, cause, 'The line of the Narew, the Vistula and the San', 'Linia Narwi, Wisły i Sanu');
      change(F, t, 'army', X.rivers.army, cause);
      change(F, t, 'west', X.rivers.west, cause);
      F.war_plan = 'rivers';
      moveVoters(Q, X.rivers.voters, 10);
      politics.rightMobilise(Q, X.rivers.right, cause);
      return L('The cabinet orders the staff to place the main forces behind the Narew, the Vistula and the San. Offices and depots leave the west, and the right accuses the cabinet of giving up Poznań and Pomerania without a fight.',
        'Rząd poleca sztabowi ustawić główne siły za Narwią, Wisłą i Sanem. Z zachodu wyjeżdżają urzędy i składy, a prawica oskarża rząd o oddanie Poznania i Pomorza bez walki.');
    });
  }

  // The card „Sprawy wojskowe” (PolishProjects): what a decision of this month would still change. Reads only; a game without the state has the defaults.
  function armySpendingView(Q) {
    const S = Q.S, F = S.foreign || {}, year = rules.yearOf(Q.time), number = rules.chapterNumber(S), late = number === 4, has = key => listOf(F, key).indexOf(year) >= 0;
    return {
      raise: {ready: !has('army_raise_years') && (number > 2 || (F.army_early || 0) < ARMY.spending.early_cap), favour: late && !has('army_money') && listOf(F, 'army_money').length < 3},
      cut: {ready: !has('army_cut_years'), favour: late && !has('army_cuts')},
      late: late};
  }
  // `kind`: 'raise', 'cut' or 'factories'; the hidden effects of a decision that PolishProjects carries out.
  function armySpending(Q, kind) {
    const S = Q.S, t = Q.time, F = state(S, t - 1), v = armySpendingView(Q), year = rules.yearOf(t), X = ARMY.spending, cause = 'foreign:army_spending:' + kind;
    if (kind === 'factories') change(F, t, 'army', X.factories, cause);
    if (kind === 'raise') {
      if (v.raise.ready) {
        change(F, t, 'army', X.raise, cause);
        addYear(F, 'army_raise_years', year);
        if (rules.chapterNumber(S) <= 2) F.army_early = (F.army_early || 0) + X.raise;
      }
      if (v.late) addYear(F, 'army_money', year);
    }
    if (kind === 'cut') {
      if (v.cut.ready) {
        change(F, t, 'army', X.cut, cause);
        addYear(F, 'army_cut_years', year);
      }
      if (v.late) addYear(F, 'army_cuts', year);
    }
    return v;
  }
  // Called by PolishSecurity: the industrial district of our cabinet ('cop'), the Government of National Defence with PPS ('rod'), a civil war ('civil_war').
  const armyGain = (S, t, key) => change(state(S, t - 1), t, 'army', ARMY[key], 'foreign:army_' + key);

  // The settlement: a card that does not belong to PPS now closes at once, an unanswered one at the end of its window; neither changes anything.
  function armyAsks(S, id) {
    if (id === 'army_people') return true;
    if (id === 'army_command') return inCabinet(S);
    return id === 'army_plan' ? inCabinet(S) && !security.conceding(S) : armyMoneyOurs(S);
  }
  function settleArmy(Q, F, t, quiet) {
    for (const id of ARMY_EVENTS) {
      if (t < WINDOWS[id][0] || F.done[id]) continue;
      // A cabinet that is still being formed in the first month of the window may get the card in the second one.
      const gone = quiet || (!armyAsks(Q.S, id) && !(t < WINDOWS[id][1] && government.formationPending(Q)));
      if (!gone && t < WINDOWS[id][1]) continue;
      F.done[id] = {t: t, choice: 'none'};
      if (id === ARMY_YEARS[0] && gone && !quiet && t === WINDOWS[id][0]) F.army_note_t = t;
    }
  }
  // Z — 2.39 (P3 A): the cards that wait a month when a month of chapter IV would have more than three events, while next month still lies in their window.
  // The card on the money of the army has a window in each year; its settlement and that of the garrisons close only in the last month of the window.
  const inWindowNext = (Q, id) => !!id && Q.time >= WINDOWS[id][0] && Q.time < WINDOWS[id][1];
  rules.registerEventWait('polish_event_army_money', Q => inWindowNext(Q, moneyId(Q)));
  for (const id of ['army_command', 'army_people', 'army_plan']) rules.registerEventWait('polish_event_' + id, Q => inWindowNext(Q, id));
  // The consent to the garrisons may bring the page of the coup of the military in the same month (D2 A), so the card then counts for two events.
  rules.registerEventWait('polish_event_soviet_garrisons', Q => inWindowNext(Q, 'soviet_garrisons'), Q => (security.passagePlotOpen(Q) ? 2 : 1));
  // The line „Wojsko” of the month page, in the month after the note.
  function armyNotice(Q) {
    const F = Q && Q.S && Q.S.foreign;
    return F && F.army_note_t && F.army_note_t === Q.time - 1 ? L('The cabinet begins a six-year plan of the expansion of the army; the money goes above all to new arms factories, the air force and the anti-aircraft defence.',
      'Rząd rozpoczyna sześcioletni plan rozbudowy armii; pieniądze otrzymują przede wszystkim nowe fabryki broni, lotnictwo i obrona przeciwlotnicza.') : '';
  }

  // ---- Hitler breaks the agreement, May 1939 (chapter IV) --------------------------------------------------------------------------------------------
  // Z — 2.30. H: the speech of Hitler of 28 IV 1939 and the answer of the Sejm of 5 V 1939. P: what returns from the earlier answers of PPS.
  const BREAKS = Object.freeze({west: -5, right: 3, credibility: 3});
  // Z — 2.31: after Gdańsk was given up the page never comes.
  const breaksDue = Q => lateDue(Q, 'hitler_breaks') && landGiven(Q.S.foreign) < 1;
  const breaksStatus = (Q, choice) => openStatus(Q, ['seen'], choice);
  // The sentences of the page; with `apply` also the effects of all that returns, also of what the page leaves out.
  function whatReturns(Q, F, apply, cause) {
    const t = Q.time, declaration = (F.done.berlin_declaration || {}).choice, secret = F.demands === 'secret', ours = secret && !!F.demands_ours, others = [];
    const credibility = (id, delta) => { if (apply) government.changeCredibility(Q, cause + ':' + id, delta, 'foreign_policy'); };
    if (secret && apply) {
      change(F, t, 'west', BREAKS.west, cause);
      if (ours) politics.rightMobilise(Q, BREAKS.right, cause);
    }
    if (declaration === 'criticise') {
      credibility('declaration', BREAKS.credibility);
      others.push(L('Five years ago PPS warned in the Sejm that Hitler would break the agreement as soon as it suited him. Our credibility grows (+3).',
        'Pięć lat temu PPS ostrzegała w Sejmie, że Hitler zerwie umowę, kiedy będzie mu wygodnie. Nasza wiarygodność rośnie (+3).'));
    }
    if (declaration === 'sign') {
      credibility('declaration', -BREAKS.credibility);
      others.push(L('The agreement bears the signature of our cabinet, and the right recalls it at every rally. Our credibility falls (−3).',
        'Pod umową jest podpis naszego rządu i prawica przypomina to na każdym wiecu. Nasza wiarygodność spada (−3).'));
    }
    if (F.zaolzie_condemned) {
      credibility('zaolzie', BREAKS.credibility);
      others.push(L('In March Hitler occupied the rest of the Czech lands. In the autumn PPS said how the partition of a neighbour would end: our credibility grows (+3).',
        'W marcu Hitler zajął resztę Czech. Jesienią PPS ostrzegała, czym skończy się rozbiór sąsiada: nasza wiarygodność rośnie (+3).'));
    }
    const first = ours ? L('Hitler also announced that he had demanded Danzig from us several months ago. London asks why we hid it, and the agitation of the right rises (+3).',
      'Hitler ogłosił też, że Gdańska żądał od nas już kilka miesięcy temu. Londyn żąda wyjaśnień, dlaczego to ukryliśmy, a wzburzenie prawicy wzrasta (+3).') :
      secret && others.length < 2 && L('Hitler also announced that he had demanded Danzig several months ago. The cabinet hid it from the country and from the allies.',
        'Hitler ogłosił też, że Gdańska żądał już kilka miesięcy temu. Rząd ukrył to przed krajem i przed sojusznikami.');
    return sentences([first].concat(others));
  }
  function breaksView(Q) {
    const F = eventState(Q.S, 'hitler_breaks'), signed = declarationSigned(F);
    Q.pl_fr_signed = signed ? 1 : 0;
    Q.pl_fr_breaks_title = signed ? L('Hitler Breaks the Agreement', 'Hitler zrywa umowę') : L('Hitler Demands Danzig', 'Hitler żąda Gdańska');
    Q.pl_fr_breaks_back = whatReturns(Q, F, false);
    Q.pl_fr_result = '';
  }
  function breaksChoose(Q, choice) {
    return answer(Q, 'hitler_breaks', choice, breaksDue, breaksStatus, (F, cause) => {
      whatReturns(Q, F, true, cause);
      return '';
    });
  }

  // ---- The strong West: Paris in May and the passage of the Red Army in August 1939 (chapter IV) -------------------------------------------------------------
  // Z — 2.36 (the user's decisions Z1–Z5 A and Z6 B of 30 XII 2026). H: the talks of the staffs in Paris of 15–17 V 1939 and the protocol of 19 V (an
  // offensive of the main French forces from the fifteenth day of the mobilisation), not binding before the political agreement signed only on 4 IX 1939; the
  // military talks of France, Britain and the Soviet Union in Moscow from 12 VIII 1939, the Soviet demand of 14 VIII for the passage of its troops and the
  // Polish refusal of 18–20 VIII. A: the condition and the answer to it, the consent, the agreement of the three powers and the coup. P: all the numbers.
  // Z — 2.39 (D1 A): span 80 instead of 40, so France accepts the condition less readily.
  // F.paris: null | 'accepted' | 'binding' | 'refused'; F.passage: null | 'refused' | 'agreed' | 'withdrawn'; F.convention: the three powers have signed.
  const WEST39 = Object.freeze({
    paris: Object.freeze({gain: 10, loss: -5, pivot: 40, span: 80, min: 0.10, max: 0.90, likely: 0.65, even: 0.35}),
    passage: Object.freeze({refuse_right: -2, right: 8, centre: 6, left: -3, army_shift: -20,
      moscow: Object.freeze([Object.freeze([45, 0.15]), Object.freeze([65, 0.35]), Object.freeze([85, 0.60]), Object.freeze([Infinity, 0.85])]),
      eastern: 0.10, no_pact: -0.20, min: 0.05, max: 0.95, probable: 0.55, possible: 0.30, coup_base: 75, coup_min: 5, coup_max: 50})});
  const round4 = value => Math.round(value * 1e4) / 1e4;

  // The card „Rozmowy sztabów w Paryżu”: only our premier, after the guarantee of the spring; not with the garrisons of the Red Army in the country (2.35),
  // after which the West no longer counts on Poland.
  const parisDue = Q => lateDue(Q, 'paris_talks') && leads(Q.S) && !!Q.S.foreign && !!Q.S.foreign.guarantee && !security.conceding(Q.S) && !redArmyIn(Q.S.foreign);
  const parisStatus = (Q, choice) => openStatus(Q, ['accept', 'condition'], choice);
  const parisChance = F => { const X = WEST39.paris; return round4(clip((F.west - X.pivot) / X.span, X.min, X.max)); };
  function parisView(Q) {
    const chance = parisChance(eventState(Q.S, 'paris_talks')), X = WEST39.paris;
    Q.pl_fr_paris_line = chance > X.likely ? L('The alliance with Poland matters to France today, so it will most probably agree.', 'Francji zależy dziś na sojuszu z Polską, więc najpewniej się zgodzi.') :
      chance >= X.even ? L('France may agree, but it may just as well refuse.', 'Francja może się zgodzić, ale równie dobrze może odmówić.') :
        L('France avoids commitments to Poland today, so it will most probably refuse.', 'Francja unika dziś zobowiązań wobec Polski, więc najpewniej odmówi.');
    Q.pl_fr_result = '';
  }
  function parisChoose(Q, choice) {
    return answer(Q, 'paris_talks', choice, parisDue, parisStatus, (F, cause, record) => {
      const X = WEST39.paris;
      if (choice === 'accept') {
        F.paris = 'accepted';
        return L('The cabinet accepts the promise of France without conditions.', 'Rząd przyjmuje obietnicę Francji bez warunków.');
      }
      const chance = parisChance(F);
      record.won = rules.roll(Q.S, 'foreign:paris:condition') < chance;
      F.paris = record.won ? 'binding' : 'refused';
      change(F, Q.time, 'west', record.won ? X.gain : X.loss, cause);
      return record.won ? L('France accepts our condition. The two governments sign an agreement which lays down how many French divisions will strike at Germany and on which day of the war.',
        'Francja przyjmuje nasz warunek. Oba rządy podpisują umowę, która określa, ile francuskich dywizji uderzy na Niemcy i którego dnia wojny.') :
        L('France rejects our condition: it will not commit itself to anything beyond what it has already promised. The cabinet accepts the promise in its present wording.',
          'Francja odrzuca nasz warunek: nie zobowiąże się do niczego ponad to, co już obiecała. Rząd przyjmuje obietnicę w dotychczasowym brzmieniu.');
    });
  }
  // The settlement: the event stays open to June for our premier and for a cabinet that is still being formed; whoever does not get the card reads one
  // sentence on the month page (the historical course, without a change of the values).
  function settleParis(Q, F, t, note, quiet) {
    if (t < WINDOWS.paris_talks[0] || F.done.paris_talks) return;
    const promised = !quiet && !security.conceding(Q.S) && !!F.guarantee && !redArmyIn(F), last = WINDOWS.paris_talks[1];
    if (promised && t < last && (leads(Q.S) || government.formationPending(Q))) return;
    F.done.paris_talks = {t: t, choice: promised ? 'cabinet' : 'none'};
    if (promised && t <= last) note('paris');
  }

  // The card „Przemarsz Armii Czerwonej”. `pl_fr_passage`: 1 our premier decides, 2 our ministers under another premier.
  // Not on the path of the alliance with the Soviet Union (2.35) once the Soviet forces stand in the country, the air regiments or the garrisons, or once the
  // Soviet government has broken with our cabinet (a coup prepared, attempted or called off): the talks of the three powers no longer turn on the consent
  // of Poland. A pact of mutual assistance that stayed on paper changes nothing here.
  const moscowBound = F => !!F && (redArmyIn(F) || regimentsIn(F) || !!F.soviet_coup);
  const passageDue = Q => lateDue(Q, 'passage') && inCabinet(Q.S) && !security.conceding(Q.S) && !moscowBound(Q.S.foreign);
  // The sanacja and the national democrats do not let themselves be persuaded.
  const neverConsents = S => campDecides(S) || S.cabinet.party === 'zln';
  function passageStatus(Q, choice) {
    if (leads(Q.S)) return openStatus(Q, ['refuse', 'agree'], choice);
    if (choice === 'persuade' && neverConsents(Q.S)) return no(L('This cabinet will not agree to it under any condition.', 'Ten rząd nie zgodzi się na to pod żadnym warunkiem.'));
    return openStatus(Q, ['leave', 'persuade'], choice);
  }
  // PPS joined the eastern pact in 1934 itself or brought another premier to it.
  function joinedEastern(F) {
    const r = F.done.eastern_pact || {};
    return r.choice === 'join' || ((r.choice === 'persuade' || r.choice === 'threat') && !!r.won);
  }
  function moscowChance(F) {
    const X = WEST39.passage, base = X.moscow.find(level => F.west < level[0])[1];
    return round4(clip(base + (joinedEastern(F) ? X.eastern : 0) + (F.moscow < 1 ? X.no_pact : 0), X.min, X.max));
  }
  // The military answer the consent of a cabinet with PPS outside the sanacja, once in a game (PolishSecurity.passagePlotOpen).
  function passageCoupChance(Q) {
    const X = WEST39.passage;
    return security.passagePlotOpen(Q) ? clip(X.coup_base - security.armyRelation(Q.S), X.coup_min, X.coup_max) / 100 : 0;
  }
  function passageView(Q) {
    const S = Q.S, X = WEST39.passage, chance = moscowChance(eventState(S, 'passage')), centre = centreHere(S), left = leftHere(S);
    Q.pl_fr_passage = leads(S) ? 1 : 2;
    const today = chance >= X.probable ? L('today that is probable', 'dziś jest to prawdopodobne') : chance >= X.possible ? L('today that is possible, but uncertain', 'dziś jest to możliwe, ale niepewne') :
      L('today it is hard to count on it', 'dziś trudno na to liczyć');
    const factions = centre && left ? L(', the discontent of the Centre of PPS rises (+6), and that of the Left of PPS falls (−3)', ', niezadowolenie Centrum PPS wzrasta (+6), a Lewicy PPS spada (−3)') :
      centre ? L(', the discontent of the Centre of PPS rises (+6)', ', niezadowolenie Centrum PPS wzrasta (+6)') :
        left ? L(', the discontent of the Left of PPS falls (−3)', ', niezadowolenie Lewicy PPS spada (−3)') : '';
    Q.pl_fr_agree_line = L('Cost: 0 budget units. The Soviet government will sign the agreement with France and Britain only if it regards the western alliance as certain; ',
      'Koszt: 0 jednostek budżetu. Rząd sowiecki podpisze układ z Francją i Anglią tylko wtedy, gdy uzna zachodni sojusz za pewny; ') + today +
      L('. The agitation of the right rises (+8)', '. Wzburzenie prawicy wzrasta (+8)') + factions +
      L('; the army will regard the consent as treason', '; wojsko uzna zgodę za zdradę') +
      (security.passagePlotOpen(Q) ? L(' and may answer with a coup.', ' i może odpowiedzieć przewrotem.') : '.');
    // The sentence on the chance of persuading stands only where the cabinet can be persuaded at all; a greyed option does not promise a chance.
    partnerView(Q, passageStatus);
    const right = L('If the cabinet agrees, the Soviet government will decide on the agreement, ', 'Jeśli rząd się zgodzi, o układzie rozstrzygnie rząd sowiecki, ');
    Q.pl_fr_passage_after = (Q.pl_fr_passage === 2 && !neverConsents(S) ? Q.pl_fr_persuade_line + ' ' : '') + right + (centre && left ? L('the agitation of the right will rise (+8), the discontent of the Centre of PPS will rise (+6), and that of the Left of PPS will fall (−3).',
      'wzburzenie prawicy wzrośnie (+8), niezadowolenie Centrum PPS wzrośnie (+6), a Lewicy PPS spadnie (−3).') :
      centre ? L('the agitation of the right will rise (+8), and the discontent of the Centre of PPS will rise (+6).', 'wzburzenie prawicy wzrośnie (+8), a niezadowolenie Centrum PPS wzrośnie (+6).') :
        left ? L('the agitation of the right will rise (+8), and the discontent of the Left of PPS will fall (−3).', 'wzburzenie prawicy wzrośnie (+8), a niezadowolenie Lewicy PPS spadnie (−3).') :
          L('and the agitation of the right will rise (+8).', 'a wzburzenie prawicy wzrośnie (+8).'));
    Q.pl_fr_result = '';
  }
  function passageChoose(Q, choice) {
    return answer(Q, 'passage', choice, passageDue, passageStatus, (F, cause, record) => {
      const S = Q.S, X = WEST39.passage;
      const refusal = () => {
        F.passage = 'refused';
        return L('The cabinet answers the allies that no foreign army will enter Poland. The talks in Moscow are broken off.',
          'Rząd odpowiada sojusznikom, że obce wojsko nie wejdzie do Polski. Rozmowy w Moskwie zostają przerwane.');
      };
      const consent = () => {
        F.passage = 'agreed';
        politics.rightMobilise(Q, X.right, cause);
        centreDissent(Q, X.centre, cause);
        leftDissent(Q, X.left, cause);
      };
      const moscow = () => {
        F.convention = record.signed = rules.roll(S, 'foreign:passage:moscow') < moscowChance(F);
        return F.convention ? L('The French delegation presents in Moscow the Polish consent and its conditions. After a few days the three powers sign a military agreement: in case of a German attack the Red Army will enter Poland by the appointed roads.',
          'Francuska delegacja przedstawia w Moskwie polską zgodę i jej warunki. Po kilku dniach trzy mocarstwa podpisują układ wojskowy: w razie niemieckiej napaści Armia Czerwona wejdzie do Polski wyznaczonymi drogami.') :
          L('The French delegation presents the Polish consent in Moscow, but the Soviet government breaks off the talks. The Polish refusal was not the reason, only a pretext.',
            'Francuska delegacja przedstawia w Moskwie polską zgodę, ale rząd sowiecki przerywa rozmowy. Polska odmowa nie była powodem, tylko pretekstem.');
      };
      if (choice === 'refuse') politics.rightMobilise(Q, X.refuse_right, cause);
      if (choice === 'refuse' || choice === 'leave') return refusal();
      if (choice === 'persuade') return pressPremier(Q, 'passage', choice, record, cause, () => { consent(); return moscow(); }, refusal);
      consent();
      // The chance of the coup is read before the relation of the army falls. The fall is added to army_shift like that of a concession; the window that
      // its sign prolongs (C4D.coup_ours of PolishSecurity) has closed before August.
      const chance = passageCoupChance(Q);
      record.coup = chance > 0 && rules.roll(S, 'foreign:passage:coup') < chance;
      F.army_shift = (F.army_shift || 0) + X.army_shift;
      const text = moscow();
      if (record.coup) security.passagePlot(Q);
      return sentences([text, record.coup && L('At the news of the consent the military gathered around the General Inspector of the Armed Forces decide to overthrow the cabinet.',
        'Na wiadomość o zgodzie wojskowi skupieni wokół generalnego inspektora sił zbrojnych postanawiają obalić rząd.')]);
    });
  }
  // PPS answered the card in this game; a record of the settlement or of the historical course is no answer.
  const passageAnswered = F => ['refuse', 'agree', 'leave', 'persuade'].indexOf((F.done.passage || {}).choice) >= 0;

  // ---- The last days of peace, August 1939 (chapter IV) ------------------------------------------------------------------------------------------------
  // Z — 2.30. H: the pact of 23 VIII 1939 and the mobilisation announced on 29 VIII, called off and announced again on 30 VIII. P: the effects.
  const LAST = Object.freeze({army: 4, west: -4});
  // Z — 2.31: not while the cabinet that gave up the land still governs.
  // Z — 2.35: nor with the garrisons of the Red Army in the country.
  // Z — 2.39: 'withdrawn' (the Military Government took the consent back) is not a Red Army in the country.
  const redArmyIn = F => !!F && F.garrisons === 'accepted';
  // Z — 2.36: and only after the card on the passage of the Red Army, which falls earlier in the same month.
  const lastDue = Q => lateDue(Q, 'last_days') && !security.conceding(Q.S) && !redArmyIn(Q.S.foreign) && !passageDue(Q);
  const lastStatus = (Q, choice) => openStatus(Q, leads(Q.S) ? ['mobilise', 'wait'] : ['seen'], choice);
  // `pl_fr_last`: 1 our premier decides, 2 the page only informs; `pl_fr_last_out`: PPS has no ministers. Z — 2.36: `pl_fr_last_open`, the first sentence:
  // the agreement of the three powers or the pact of Hitler with Stalin, and before the pact the refusal of a cabinet that PPS had no part in.
  function lastView(Q) {
    const F = eventState(Q.S, 'last_days');
    Q.pl_fr_last = leads(Q.S) ? 1 : 2;
    // Z — 2.35: the opening sentence, with the pact of mutual assistance still in force. Z — 2.36: after the agreement of the three powers, and under a
    // cabinet that refused the passage of the Red Army by itself, with the talks that were broken off.
    const pact = F.moscow === 2, ours = Q.pl_fr_last === 1;
    const border = ours ? L('The German divisions already stand on our border.', 'Niemieckie dywizje stoją już przy naszej granicy.') : L('The German divisions stand on the Polish border.', 'Niemieckie dywizje stoją przy polskiej granicy.');
    Q.pl_fr_last_open = F.convention ?
      (ours ? L('The agreement of France, Britain and the Soviet Union has not held Hitler back: the German divisions already stand on our border.',
        'Układ Francji, Anglii i Związku Sowieckiego nie powstrzymał Hitlera: niemieckie dywizje stoją już przy naszej granicy.') :
        L('The agreement of France, Britain and the Soviet Union has not held Hitler back: the German divisions stand on the Polish border.',
          'Układ Francji, Anglii i Związku Sowieckiego nie powstrzymał Hitlera: niemieckie dywizje stoją przy polskiej granicy.')) :
      pact ? L('Hitler and Stalin have signed a non-aggression pact, although a pact of mutual assistance binds the Soviet Union to Poland. ', 'Hitler i Stalin podpisali pakt o nieagresji, choć Związek Sowiecki łączy z Polską pakt o wzajemnej pomocy. ') + border :
        ours ? L('Hitler and Stalin have signed a non-aggression pact, and the German divisions already stand on our border.', 'Hitler i Stalin podpisali pakt o nieagresji, a niemieckie dywizje stoją już przy naszej granicy.') :
          sentences([!passageAnswered(F) && !moscowBound(F) && L('The talks of France and Britain with the Soviet government were broken off after the cabinet refused to let the Red Army enter Poland.',
            'Rozmowy Francji i Anglii z rządem sowieckim zostały przerwane, gdy Polska odmówiła zgody na wejście Armii Czerwonej.'),
          L('Hitler and Stalin have signed a non-aggression pact, and the German divisions stand on the Polish border.', 'Hitler i Stalin podpisali pakt o nieagresji, a niemieckie dywizje stoją przy polskiej granicy.')]);
    Q.pl_fr_last_out = Q.pl_fr_last === 2 && !inCabinet(Q.S) ? 1 : 0;
    Q.pl_fr_result = '';
  }
  function lastChoose(Q, choice) {
    return answer(Q, 'last_days', choice, lastDue, lastStatus, (F, cause) => {
      if (choice === 'seen') return '';
      if (choice === 'wait') return L('The cabinet puts off the mobilisation, as the allies asked. The posters go up on the walls a day later.',
        'Rząd odkłada mobilizację, jak prosili sojusznicy. Plakaty zawisają na murach dzień później.');
      change(F, Q.time, 'army', LAST.army, cause);
      change(F, Q.time, 'west', LAST.west, cause);
      return L('The mobilisation posters go up on the walls. Paris and London are displeased, but the reservists are already on their way to the regiments.',
        'Na murach zawisają plakaty mobilizacyjne. Paryż i Londyn są niezadowolone, ale rezerwiści jadą już do pułków.');
    });
  }

  // ---- The alliance with the Soviet Union, 1935–1939 (chapter IV) ------------------------------------------------------------------------------------------
  // Z — 2.35 (the user's decisions S1–S6 of 30 XII 2026). A: the whole path; Poland concluded no pact of mutual assistance with the Soviet Union, and PPS opposed
  // such an alliance. H: the Soviet pacts of mutual assistance with France and Czechoslovakia of V 1935 and the dissolution of the KPP by the Comintern in VIII
  // 1938; the model of the garrisons are the Soviet pacts with Estonia, Latvia and Lithuania of the autumn of 1939 and their end in VI 1940. P: the months,
  // the chances and all the numbers. The pact (F.moscow 2) is signed on the card of the communists (KPPG of PolishSecurity) or on „Sprawy zagraniczne”; three
  // proposals of the Soviet government follow, and a refusal after an earlier consent brings a coup. `relation` shifts the relation of the army with PPS
  // (F.army_moscow, read by armyRelation of PolishSecurity), `army` is the readiness.
  const MUTUAL = Object.freeze({cost: 1, until: T(1939, 3), kpp_min: 20, right: 3, relations: Object.freeze({zln: -5, pschd: -3, bbwr: -5}),
    factions: Object.freeze({centrum: 4, lewica: -3}), army: -5});
  const COMINTERN = Object.freeze({join: Object.freeze({resources: 4, west: -5, factions: Object.freeze({centrum: 15, lewica: -6})}),
    merge: Object.freeze({resources: 4, west: -5, factions: Object.freeze({centrum: 15})}),
    refuse: Object.freeze({factions: Object.freeze({centrum: -4, lewica: 5})}), refuse_kpp: -8});
  const AIR = Object.freeze({accept: Object.freeze({army: 5, relation: -10, west: -5, right: 5}), planes: Object.freeze({budget: 2, army: 3}), refuse: Object.freeze({relation: 5, right: -2})});
  // Z — 2.39 (D2 A): F.garrisons: null | 'accepted' | 'refused' | 'withdrawn' (accepted, but the Military Government that won the coup in answer to the
  // consent withdrew it before the divisions came); `coup_*`: the chance of that coup, coup_base less the relation of the army with PPS, in per cent.
  const GARRISONS = Object.freeze({accept: Object.freeze({west: -10, relation: -15, right: 8, factions: Object.freeze({centrum: 8}), coup_base: 65, coup_min: 5, coup_max: 50}),
    refuse: Object.freeze({relation: 5, factions: Object.freeze({centrum: -4})})});
  const SOVIET_COUP = Object.freeze({after: 2, last: T(1939, 8), base: 0.40, comintern: 0.15, interior: 0.15, per_point: 0.01, neutral: 40, unions: -0.10, min: 0.15, max: 0.85,
    sure: 0.35, lost: 0.60});
  // Our premier, the pact in force without the garrisons, and a cabinet that has not given way to Hitler.
  function moscowPath(Q) {
    const S = Q.S, F = S.foreign;
    return !!F && leads(S) && F.moscow === 2 && !F.mutual_closed && !security.conceding(S) && landGiven(F) < 1;
  }
  const inComintern = F => !!F && (F.comintern === 'joined' || F.comintern === 'merged');
  // The Soviet air regiments stand at Polish airfields.
  const regimentsIn = F => !!F && F.air === 'accepted' && !F.air_gone;
  const moveArmy = (F, value) => { F.army_moscow = (F.army_moscow || 0) + value; };
  const factionsMood = (Q, spec, cause) => dissent(Q, Object.keys(spec).filter(id => factionHere(Q.S, id)).map(id => ({faction: id, dissent: spec[id]})), cause);
  // The ladder of the pact, whichever card signs it.
  function signMutual(Q, via, cause) {
    const S = Q.S, F = state(S, Q.time - 1);
    if (F.moscow >= 2) return F;
    change(F, Q.time, 'moscow', 2 - F.moscow, cause);
    F.mutual = {t: Q.time, by: S.cabinet ? S.cabinet.id : null, via: via};
    return F;
  }
  // The pact ends, by a later cabinet or by the Soviet government; returns whether the regiments left with it.
  function endMutual(F, t, cause) {
    const flown = regimentsIn(F);
    change(F, t, 'moscow', 1 - F.moscow, cause);
    if (F.mutual) F.mutual.denounced = t;
    F.mutual_closed = true;
    if (flown) {
      F.air_gone = t;
      change(F, t, 'army', -AIR.accept.army, cause);
    }
    return flown;
  }

  // The option of the card „Sprawy zagraniczne”, in chapter IV in place of the pact of non-aggression that is already signed.
  const mutualShown = Q => rules.chapterNumber(Q.S) === 4 && !!Q.S.foreign && Q.S.foreign.moscow >= 1;
  function mutualStatus(Q, F) {
    const S = Q.S;
    if (!mutualShown(Q)) return no(L('Unknown option.', 'Nieznana opcja.'));
    if (F.moscow >= 2) return no(L('The pact of mutual assistance is already signed.', 'Pakt o wzajemnej pomocy jest już podpisany.'));
    if (F.mutual_closed) return no(L('After the denunciation of the pact the Soviet government will not return to such talks.', 'Po wypowiedzeniu paktu rząd sowiecki nie wróci do takich rozmów.'));
    if (security.conceding(S) || landGiven(F) >= 1) return no(L('A cabinet that gave way to Hitler will not conclude such a pact.', 'Rząd, który ustąpił Hitlerowi, nie zawrze takiego paktu.'));
    if (Q.time > MUTUAL.until) return no(L('The Soviet government no longer takes up such talks.', 'Rząd sowiecki nie podejmuje już takich rozmów.'));
    if (security.ussrCondemned(S)) return no(L('PPS condemns the Soviet model, so it will not propose such a pact.', 'PPS potępia model sowiecki, więc nie zaproponuje takiego paktu.'));
    if (hasRelation(S, 'kpp') && S.actors.relations.kpp < MUTUAL.kpp_min) return no(L('Our relations with the communists are hostile, so the Soviet government will not accept such a proposal.',
      'Nasze stosunki z komunistami są wrogie, więc rząd sowiecki nie przyjmie takiej propozycji.'));
    return treasury(Q, MUTUAL.cost);
  }
  // Only the actors and the factions that the state knows. „chadecją” is the Stronnictwo Pracy once it is formed, then each name has its preposition.
  function mutualLine(S) {
    const labour = security.labourFormed(S), centre = centreHere(S), left = leftHere(S);
    const names = [['zln', 'the National Democrats (−5)', 'endecją (−5)'], ['pschd', labour ? 'the Labour Party (−3)' : 'the Christian Democrats (−3)', labour ? 'Stronnictwem Pracy (−3)' : 'chadecją (−3)'],
      ['bbwr', 'the sanacja (−5)', 'sanacją (−5)']].filter(x => hasRelation(S, x[0]));
    const relations = names.length ? L('relations with ' + security.listWords(names.map(x => x[1])) + ' worsen',
      'stosunki ' + (labour ? security.listWords(names.map(x => (x[0] === 'pschd' ? 'ze ' : 'z ') + x[2])) : 'z ' + security.listWords(names.map(x => x[2]))) + ' się pogarszają') : '';
    const mood = centre && left ? L(', the discontent of the Centre of PPS rises (+4), and that of the Left falls (−3).', ', niezadowolenie Centrum PPS wzrasta (+4), a Lewicy spada (−3).') :
      centre ? L(', and the discontent of the Centre of PPS rises (+4).', ', a niezadowolenie Centrum PPS wzrasta (+4).') : left ? L(', and the discontent of the Left of PPS falls (−3).', ', a niezadowolenie Lewicy PPS spada (−3).') : '';
    return L('Cost: 1 budget unit and the month\'s decision. France and Czechoslovakia concluded such a pact with the Soviet Union in 1935: the states promise each other help if they are attacked. The Soviet government will certainly agree and will then come forward with further proposals. ',
      'Koszt: 1 jednostka budżetu i decyzja miesiąca. Taki pakt ze Związkiem Sowieckim zawarły w 1935 roku Francja i Czechosłowacja: państwa obiecują sobie pomoc w razie napaści. Rząd sowiecki zgodzi się na pewno i będzie potem występował z dalszymi propozycjami. ') +
      L('The agitation of the right rises (+3)', 'Wzburzenie prawicy wzrasta (+3)') + (relations ? ', ' + relations : '') +
      (mood ? L(', the army trusts the cabinet less', ', wojsko mniej ufa rządowi') + mood : L(', and the army trusts the cabinet less.', ', a wojsko mniej ufa rządowi.'));
  }
  function mutualTalk(Q, cause) {
    const F = signMutual(Q, 'foreign_card', cause);
    politics.rightMobilise(Q, MUTUAL.right, cause);
    for (const id of Object.keys(MUTUAL.relations)) relate(Q, id, MUTUAL.relations[id], cause);
    factionsMood(Q, MUTUAL.factions, cause);
    moveArmy(F, MUTUAL.army);
    return L('Poland and the Soviet Union sign a pact of mutual assistance: if one of the states is attacked, the other will come to its help.',
      'Polska i Związek Sowiecki podpisują pakt o wzajemnej pomocy: w razie napaści na jedno z państw drugie przyjdzie mu z pomocą.');
  }

  // The card of the Comintern, November 1938 – January 1939: a place in the Comintern after the KPP was dissolved, or one party with the KPP.
  const cominternDue = Q => lateDue(Q, 'comintern') && moscowPath(Q) && !Q.S.foreign.comintern;
  const cominternStatus = (Q, choice) => openStatus(Q, ['join', 'refuse'], choice);
  const kppExists = S => !security.kppGone(S);
  // The ludowcy who sit in the cabinet or back it.
  const peopleWith = S => security.peopleParties(S).filter(id => (S.cabinet.partner_ids || []).concat(S.cabinet.supporter_ids || []).indexOf(id) >= 0);
  // Z — 2.37: the ludowcy who leave when PPS joins the Comintern — PSL Piast and the united Stronnictwo Ludowe; PSL Wyzwolenie as a separate party stays.
  const peopleLeaving = S => peopleWith(S).filter(id => id !== 'psl_wyzwolenie' || security.slFormed(S));
  // Whether any of them has ministers: otherwise they only withdraw their support.
  const peopleInside = S => peopleLeaving(S).some(id => (S.cabinet.partner_ids || []).indexOf(id) >= 0);
  // Whether the cabinet falls without the ludowcy who leave; the MPs of a KPP outside the cabinet come to PPS with the merger.
  function peopleDecide(Q) {
    const S = Q.S, C = S.cabinet, gone = peopleLeaving(S);
    if (!gone.length) return false;
    const outside = kppExists(S) && (C.partner_ids || []).concat(C.supporter_ids || []).indexOf('kpp') < 0;
    return !government.majorityWithout(Q, gone, outside ? security.kppSeats(S) : 0);
  }
  // „Niezadowolenie Centrum PPS spada (−4), a Lewicy wzrasta (+5).” with the factions still in the party.
  function refusalMood(S) {
    const centre = centreHere(S), left = leftHere(S);
    return centre && left ? L('The discontent of the Centre of PPS falls (−4), and that of the Left rises (+5).', 'Niezadowolenie Centrum PPS spada (−4), a Lewicy wzrasta (+5).') :
      centre ? L('The discontent of the Centre of PPS falls (−4).', 'Niezadowolenie Centrum PPS spada (−4).') : left ? L('The discontent of the Left of PPS rises (+5).', 'Niezadowolenie Lewicy PPS wzrasta (+5).') : '';
  }
  function cominternView(Q) {
    const S = Q.S, merger = kppExists(S), centre = centreHere(S), left = leftHere(S), people = peopleLeaving(S).length > 0, united = security.slFormed(S);
    Q.pl_fr_comintern = merger ? 2 : 1;
    Q.pl_fr_comintern_title = merger ? L('Unification with the Communists', 'Zjednoczenie z komunistami') : L('A Place in the Comintern', 'Miejsce w Kominternie');
    Q.pl_fr_comintern_join = merger ? L('Merge PPS and the KPP into one party', 'Połącz PPS z KPP w jedną partię') : L('Join the Comintern', 'Przystąp do Kominternu');
    Q.pl_fr_comintern_refuse = merger ? L('Refuse: PPS stays a separate party', 'Odmów: PPS zostaje osobną partią') : L('Refuse and stay in the Socialist International', 'Odmów i zostań w Międzynarodówce Socjalistycznej');
    const clauses = [centre && L('the discontent of the Centre of PPS rises so much (+15) that the faction may leave the party', 'niezadowolenie Centrum PPS wzrasta tak bardzo (+15), że frakcja może opuścić partię'),
      left && (merger ? L('the Left grows stronger', 'Lewica rośnie w siłę') : centre ? L('the discontent of the Left falls (−6)', 'niezadowolenie Lewicy spada (−6)') : L('the discontent of the Left of PPS falls (−6)', 'niezadowolenie Lewicy PPS spada (−6)')),
      people && (united ? (peopleInside(S) ? L('the ludowcy leave the cabinet', 'ludowcy wychodzą z rządu') : L('the ludowcy stop backing the cabinet', 'ludowcy przestają popierać rząd')) :
        peopleInside(S) ? L('PSL Piast leaves the cabinet', 'PSL „Piast” wychodzi z rządu') : L('PSL Piast stops backing the cabinet', 'PSL „Piast” przestaje popierać rząd'))].filter(Boolean);
    Q.pl_fr_join_line = sentences([
      merger ? L('Cost: 0 resources. The MPs and the voters of the KPP come over to us, and the party receives money for its work from the Comintern (+4 resources).',
        'Koszt: 0 jednostek środków. Posłowie i wyborcy KPP przechodzą do nas, a partia dostaje z Kominternu pieniądze na działalność (+4 jednostki środków).') :
        L('Cost: 0 resources. PPS leaves the Socialist International and receives money for its work from the Comintern (+4 resources).',
          'Koszt: 0 jednostek środków. PPS występuje z Międzynarodówki Socjalistycznej i dostaje z Kominternu pieniądze na działalność (+4 jednostki środków).'),
      clauses.length ? capital(clauses.join(', ')) + L(', and the West trusts us less.', ', a Zachód ufa nam mniej.') : L('The West trusts us less.', 'Zachód ufa nam mniej.'),
      people && peopleDecide(Q) && (united ? L('Without the ludowcy the cabinet has no majority in the Sejm and will fall.', 'Bez ludowców rząd nie ma większości w Sejmie i upadnie.') :
        L('Without PSL Piast the cabinet has no majority in the Sejm and will fall.', 'Bez PSL „Piast” rząd nie ma większości w Sejmie i upadnie.'))]);
    Q.pl_fr_refuse_line = merger ?
      sentences([L('Cost: 0 resources.', 'Koszt: 0 jednostek środków.'), refusalMood(S), hasRelation(S, 'kpp') && L('Relations with the communists worsen (−8).', 'Stosunki z komunistami się pogarszają (−8).')]) +
        (security.kppWith(Q) ? security.kppRefusalLine(S) : '') :
      sentences([L('Cost: 0 resources. PPS remains an independent party.', 'Koszt: 0 jednostek środków. PPS pozostaje samodzielną partią.'), refusalMood(S)]);
    Q.pl_fr_result = '';
  }
  // The ludowcy leave for certain, the way the partners do in partnersLeave.
  function peopleLeave(Q) {
    const S = Q.S, C = S.cabinet, gone = peopleLeaving(S), inside = peopleInside(S), united = security.slFormed(S);
    if (!gone.length) return '';
    for (const id of gone) government.leaveCabinet(Q, id, 'comintern');
    const falls = !C.majority;
    if (falls) government.cabinetFalls(Q, 'lost_majority');
    else if (C.dismissal_motion && C.dismissal_motion.status === 'open') C.dismissal_motion.status = 'void';
    return (united ? (inside ? L(' The ludowcy leave the cabinet in protest.', ' Ludowcy opuszczają rząd na znak protestu.') :
      L(' The ludowcy withdraw their support from the cabinet in protest.', ' Ludowcy cofają rządowi poparcie na znak protestu.')) :
      inside ? L(' PSL Piast leaves the cabinet in protest.', ' PSL „Piast” opuszcza rząd na znak protestu.') :
        L(' PSL Piast withdraws its support from the cabinet in protest.', ' PSL „Piast” cofa rządowi poparcie na znak protestu.')) +
      (falls ? L(' The cabinet no longer has a majority, and the Sejm dismisses it.', ' Rząd nie ma już większości i Sejm go odwołuje.') : L(' The cabinet keeps its majority in the Sejm.', ' Rząd zachowuje większość w Sejmie.'));
  }
  // The refusal, on the card or in the settlement; returns the sentence on the communists who leave.
  function refuseComintern(Q, F, t, cause) {
    const S = Q.S, merger = kppExists(S);
    F.comintern = 'refused';
    F.comintern_t = t;
    factionsMood(Q, COMINTERN.refuse.factions, cause);
    if (!merger) return '';
    relate(Q, 'kpp', COMINTERN.refuse_kpp, cause);
    return security.kppWith(Q) && security.kppCountAnswer(S, true) ? security.kppLeavesLine(S) : '';
  }
  function cominternChoose(Q, choice) {
    return answer(Q, 'comintern', choice, cominternDue, cominternStatus, (F, cause, record) => {
      const S = Q.S, t = Q.time, merger = kppExists(S);
      record.merger = merger;
      if (choice === 'refuse') {
        const leaves = refuseComintern(Q, F, t, cause);
        return merger ? L('PPS rejects the unification and remains a separate party.', 'PPS odrzuca zjednoczenie i pozostaje osobną partią.') + leaves :
          L('PPS rejects the proposal and remains in the Socialist International.', 'PPS odrzuca propozycję i pozostaje w Międzynarodówce Socjalistycznej.');
      }
      const X = merger ? COMINTERN.merge : COMINTERN.join;
      F.comintern = merger ? 'merged' : 'joined';
      F.comintern_t = t;
      pay(S, -X.resources);
      security.lsiLeave(Q, cause);
      change(F, t, 'west', X.west, cause);
      factionsMood(Q, X.factions, cause);
      if (merger) {
        security.kppMerge(Q, cause);
        government.recountCabinet(Q);
      }
      const left = peopleLeave(Q);
      government.writeGovernmentMirrors(Q);
      return (merger ? L('PPS and the KPP merge into the Polska Zjednoczona Partia Robotnicza (PZPR), which joins the Comintern.', 'PPS i KPP łączą się w Polską Zjednoczoną Partię Robotniczą (PZPR), która przystępuje do Kominternu.') :
        L('PPS leaves the Socialist International and becomes the Polish section of the Comintern.', 'PPS występuje z Międzynarodówki Socjalistycznej i zostaje polską sekcją Kominternu.')) + left;
    });
  }

  // A refusal that the Soviet government takes for the end of the alliance: the coup is prepared, F.soviet_coup = {due, kind, outcome}.
  function prepareCoup(F, t, kind) {
    F.soviet_coup = {due: Math.min(t + SOVIET_COUP.after, SOVIET_COUP.last), kind: kind, outcome: null};
  }

  // The card „Lotniska dla Armii Czerwonej”, February – April 1939.
  const airDue = Q => lateDue(Q, 'soviet_air') && moscowPath(Q) && !Q.S.foreign.air && !Q.S.foreign.soviet_coup;
  const airStatus = (Q, choice) => (choice === 'planes' ? budgetStatus(Q, AIR.planes.budget) : openStatus(Q, ['accept', 'refuse'], choice));
  function airView(Q) {
    const member = inComintern(Q.S.foreign);
    Q.pl_fr_planes_line = L('Cost: 2 budget units. The Polish air force gets new machines, and the army is a little better prepared for war. ', 'Koszt: 2 jednostki budżetu. Polskie lotnictwo dostaje nowe maszyny i wojsko jest nieco lepiej przygotowane do wojny. ') +
      (member ? L('The Soviet government will take it for a refusal and for the breaking of the alliance, and in a party that belongs to the Comintern it has enough supporters to try to overthrow the cabinet.',
        'Rząd sowiecki uzna to za odmowę i za zerwanie sojuszu, a odkąd PPS należy do Kominternu, ma w naszej partii dość zwolenników, żeby spróbować obalić rząd.') :
        L('The Soviet government will take it for a refusal and will no longer propose to send troops.', 'Rząd sowiecki uzna to za odmowę i nie zaproponuje już przysłania wojsk.'));
    Q.pl_fr_planes_why = airStatus(Q, 'planes').reason;
    Q.pl_fr_air_refuse_line = L('Cost: 0 budget units. The army regards the cabinet more kindly, and the agitation of the right falls (−2). ', 'Koszt: 0 jednostek budżetu. Wojsko odnosi się do rządu lepiej, a wzburzenie prawicy spada (−2). ') +
      (member ? L('The Soviet government will take the refusal for the breaking of the alliance, and in a party that belongs to the Comintern it has enough supporters to try to overthrow the cabinet.',
        'Rząd sowiecki uzna odmowę za zerwanie sojuszu, a odkąd PPS należy do Kominternu, ma w naszej partii dość zwolenników, żeby spróbować obalić rząd.') :
        L('The Soviet government will no longer propose to send troops, and the pact remains on paper.', 'Rząd sowiecki nie zaproponuje już przysłania wojsk i pakt zostaje na papierze.'));
    Q.pl_fr_result = '';
  }
  function refuseAir(Q, F, t, cause) {
    F.air = 'refused';
    F.air_t = t;
    moveArmy(F, AIR.refuse.relation);
    politics.rightMobilise(Q, AIR.refuse.right, cause);
    if (inComintern(F)) prepareCoup(F, t, 'comintern');
  }
  function airChoose(Q, choice) {
    return answer(Q, 'soviet_air', choice, airDue, airStatus, (F, cause) => {
      const t = Q.time, X = AIR[choice];
      if (choice === 'refuse') {
        refuseAir(Q, F, t, cause);
        return L('The cabinet rejects the proposal, and the Soviet air force does not come to Poland.', 'Rząd odrzuca propozycję i sowieckie lotnictwo nie przylatuje do Polski.');
      }
      change(F, t, 'army', X.army, cause);
      F.air_t = t;
      if (choice === 'planes') {
        payState(Q, X.budget, cause, 'Soviet aircraft for the Polish air force', 'Sowieckie samoloty dla polskiego lotnictwa');
        F.air = 'planes';
        if (inComintern(F)) prepareCoup(F, t, 'comintern');
        return L('The cabinet buys Soviet aircraft and trains the crews itself. The Soviet government does not renew its proposal.', 'Rząd kupuje sowieckie samoloty, a załogi szkoli sam. Rząd sowiecki nie ponawia propozycji.');
      }
      F.air = 'accepted';
      moveArmy(F, X.relation);
      change(F, t, 'west', X.west, cause);
      politics.rightMobilise(Q, X.right, cause);
      return L('Soviet air regiments land at Polish airfields, and Soviet advisers arrive at the staffs.', 'Sowieckie pułki lotnicze lądują na polskich lotniskach, a do sztabów przyjeżdżają sowieccy doradcy.');
    });
  }

  // The card „Garnizony Armii Czerwonej”, May – July 1939, in a later month than the regiments came.
  const garrisonsDue = Q => lateDue(Q, 'soviet_garrisons') && moscowPath(Q) && regimentsIn(Q.S.foreign) && !Q.S.foreign.garrisons && Q.time > (Q.S.foreign.air_t || 0);
  const garrisonsStatus = (Q, choice) => openStatus(Q, ['accept', 'refuse'], choice);
  // Z — 2.39 (D2 A): the military answer the consent like that to the passage of the Red Army (passageCoupChance), once in a game.
  function garrisonsCoupChance(Q) {
    const X = GARRISONS.accept;
    return security.passagePlotOpen(Q) ? clip(X.coup_base - security.armyRelation(Q.S), X.coup_min, X.coup_max) / 100 : 0;
  }
  function garrisonsView(Q) {
    const F = Q.S.foreign, centre = centreHere(Q.S), since = rules.monthYear(F.air_t, 'gen').split(' ')[0];
    Q.pl_fr_garrisons_intro = sentences([
      declarationSigned(F) ? L('Hitler has denounced the agreement of 1934, and war seems near.', 'Hitler wypowiedział umowę z 1934 roku i wojna wydaje się bliska.') :
        L('Hitler has publicly demanded Danzig, and war seems near.', 'Hitler publicznie zażądał Gdańska i wojna wydaje się bliska.'),
      L('The Soviet government proposes to station its divisions in Poland, which would join the fight from the first day if the country is attacked; the agreement is to provide that their presence will not infringe the sovereignty or the political system of Poland. Soviet airmen and advisers have been in the country since ' + since + '.',
        'Rząd sowiecki proponuje rozmieścić w Polsce swoje dywizje, które w razie napaści staną do walki od pierwszego dnia; umowa ma zastrzegać, że ich obecność nie naruszy suwerenności ani ustroju Polski. Sowieccy lotnicy i doradcy są w kraju od ' + since + '.')]);
    Q.pl_fr_garrisons_accept_line = L('Cost: 0 budget units. The staff judges that Germany will not attack a state in which the Red Army stands, but how long it stays and what it demands will from now on be decided by the Soviet government. The West stops counting on Poland, the agitation of the right rises (+8), ',
      'Koszt: 0 jednostek budżetu. Sztab ocenia, że Niemcy nie zaatakują państwa, w którym stoi Armia Czerwona, ale o tym, jak długo zostanie i czego zażąda, będzie odtąd rozstrzygał rząd sowiecki. Zachód przestaje liczyć na Polskę, wzburzenie prawicy wzrasta (+8), ') +
      (centre ? L('the discontent of the Centre of PPS rises (+8), ', 'niezadowolenie Centrum PPS wzrasta (+8), ') : '') + (security.passagePlotOpen(Q) ?
        L('and the army trusts the cabinet much less and may answer with a coup.', 'a wojsko ufa rządowi znacznie mniej i może odpowiedzieć przewrotem.') :
        L('and the army trusts the cabinet much less.', 'a wojsko ufa rządowi znacznie mniej.'));
    Q.pl_fr_garrisons_refuse_line = L('Cost: 0 budget units. ', 'Koszt: 0 jednostek budżetu. ') +
      (centre ? L('The discontent of the Centre of PPS falls (−4), and the army regards the cabinet more kindly. ', 'Niezadowolenie Centrum PPS spada (−4), a wojsko odnosi się do rządu lepiej. ') : L('The army regards the cabinet more kindly. ', 'Wojsko odnosi się do rządu lepiej. ')) +
      L('The Soviet government will take the refusal for the breaking of the alliance, and its airmen and advisers are already in the country, so an attempt to overthrow the cabinet must be reckoned with.',
        'Rząd sowiecki uzna odmowę za zerwanie sojuszu, a jego lotnicy i doradcy są już w kraju, więc trzeba się liczyć z próbą obalenia rządu.');
    Q.pl_fr_result = '';
  }
  function refuseGarrisons(Q, F, t, cause) {
    F.garrisons = 'refused';
    F.garrisons_t = t;
    moveArmy(F, GARRISONS.refuse.relation);
    factionsMood(Q, GARRISONS.refuse.factions, cause);
    prepareCoup(F, t, 'air');
  }
  function garrisonsChoose(Q, choice) {
    return answer(Q, 'soviet_garrisons', choice, garrisonsDue, garrisonsStatus, (F, cause, record) => {
      const t = Q.time, X = GARRISONS.accept;
      if (choice === 'refuse') {
        refuseGarrisons(Q, F, t, cause);
        return L('The cabinet refuses, and the Soviet government takes it for the breaking of the alliance.', 'Rząd odmawia, a rząd sowiecki uznaje to za zerwanie sojuszu.');
      }
      // Z — 2.39 (D2 A): the chance of the coup is read before the relation of the army falls.
      const chance = garrisonsCoupChance(Q);
      F.garrisons = 'accepted';
      F.garrisons_t = t;
      change(F, t, 'moscow', 3 - F.moscow, cause);
      change(F, t, 'west', X.west, cause);
      moveArmy(F, X.relation);
      politics.rightMobilise(Q, X.right, cause);
      factionsMood(Q, X.factions, cause);
      record.coup = chance > 0 && rules.roll(Q.S, 'foreign:garrisons:coup') < chance;
      if (record.coup) {
        security.passagePlot(Q, 'garrisons');
        return L('The cabinet signs the agreement on the garrisons. At the news of it the military gathered around the General Inspector of the Armed Forces decide to overthrow the cabinet before the Soviet divisions cross the border.',
          'Rząd podpisuje umowę o garnizonach. Na wiadomość o niej wojskowi skupieni wokół generalnego inspektora sił zbrojnych postanawiają obalić rząd, zanim sowieckie dywizje przekroczą granicę.');
      }
      return L('Soviet divisions cross the border and occupy the garrisons assigned to them.', 'Sowieckie dywizje przekraczają granicę i zajmują wyznaczone im garnizony.');
    });
  }

  // The coup, April – August 1939: `air` with the airmen and the advisers in the country, `comintern` from within a party that belongs to the Comintern.
  const sovietCoupPending = F => !!F && !!F.soviet_coup && F.soviet_coup.outcome === null;
  const sovietCoupDue = Q => lateDue(Q, 'soviet_coup') && moscowPath(Q) && sovietCoupPending(Q.S.foreign) && Q.time >= Q.S.foreign.soviet_coup.due;
  const sovietCoupStatus = (Q, choice) => openStatus(Q, ['defend', 'yield'], choice);
  // The communists who sit in our cabinet ('in') or back it ('behind') when their coup comes: after its defeat the relations with them break, and
  // the settlement of the month takes them out of the cabinet (PolishGovernment.settleKppPartner).
  const kppSide = Q => (security.kppWith(Q) ? (security.kppInCabinet(Q.S) ? 'in' : 'behind') : null);
  // The chance of the plotters when the cabinet defends itself.
  function sovietCoupChance(S) {
    const X = SOVIET_COUP, chance = X.base + (inComintern(S.foreign) ? X.comintern : 0) + (((S.cabinet && S.cabinet.portfolios) || {}).interior === 'kpp' ? X.interior : 0) -
      X.per_point * (security.armyRelation(S) - X.neutral) + (security.railStrong(S) || security.industryStrong(S) ? X.unions : 0);
    return Math.round(clip(chance, X.min, X.max) * 1e4) / 1e4;
  }
  function sovietCoupView(Q) {
    const S = Q.S, F = S.foreign, air = F.soviet_coup.kind === 'air', member = inComintern(F), p = sovietCoupChance(S), kpp = kppSide(Q);
    Q.pl_fr_soviet_coup_intro = (air ? L('In the night armed detachments of the communists, commanded by Soviet officers, occupy the radio station, the telephone exchange and several ministries in Warsaw.',
      'Nocą uzbrojone oddziały komunistów, dowodzone przez sowieckich oficerów, zajmują w Warszawie radiostację, centralę telefoniczną i kilka ministerstw.') :
      security.militiaAlive(S) ? L('In the night armed detachments loyal to the Comintern, made up of members of our party and of the Milicja, occupy the radio station, the telephone exchange and several ministries in Warsaw.',
        'Nocą uzbrojone oddziały wierne Kominternowi, złożone z członków naszej partii i Milicji, zajmują w Warszawie radiostację, centralę telefoniczną i kilka ministerstw.') :
        L('In the night armed detachments loyal to the Comintern, made up of members of our party, occupy the radio station, the telephone exchange and several ministries in Warsaw.',
          'Nocą uzbrojone oddziały wierne Kominternowi, złożone z członków naszej partii, zajmują w Warszawie radiostację, centralę telefoniczną i kilka ministerstw.')) +
      L(' Their committee announces that the cabinet has broken the alliance with the Soviet Union and calls on the Red Army for help.', ' Ich komitet ogłasza, że rząd zerwał sojusz ze Związkiem Sowieckim, i wzywa Armię Czerwoną na pomoc.');
    Q.pl_fr_defend_line = sentences([L('Cost: 0 budget units.', 'Koszt: 0 jednostek budżetu.'),
      p <= SOVIET_COUP.sure ? L('The army and the police stand behind the cabinet, so the coup will most probably collapse.', 'Wojsko i policja stoją za rządem, więc przewrót najpewniej się załamie.') :
        p >= SOVIET_COUP.lost ? L('The army will not stand up for our cabinet, so the coup will most probably succeed.', 'Wojsko nie stanie w obronie naszego rządu, więc przewrót najpewniej się powiedzie.') :
          L('The army does not trust our cabinet, but it wants a coup with Soviet help even less: the chances are even.', 'Wojsko nie ufa naszemu rządowi, ale przewrotu z sowiecką pomocą chce jeszcze mniej: szanse są wyrównane.'),
      !air ? L('If the coup collapses, the alliance will cease to exist, and the party will break with the Comintern; if it succeeds, the game will end.',
        'Jeśli przewrót się załamie, sojusz przestanie istnieć, a partia zerwie z Kominternem; jeśli się powiedzie, gra się skończy.') :
        member ? L('If the coup collapses, the Soviet regiments will fly away, the alliance will cease to exist, and the party will break with the Comintern; if it succeeds, the game will end.',
          'Jeśli przewrót się załamie, sowieckie pułki odlecą, sojusz przestanie istnieć, a partia zerwie z Kominternem; jeśli się powiedzie, gra się skończy.') :
          kpp === 'in' ? L('If the coup collapses, the Soviet regiments will fly away, the alliance will cease to exist, and the communists will leave the cabinet; if it succeeds, the game will end.',
            'Jeśli przewrót się załamie, sowieckie pułki odlecą, sojusz przestanie istnieć, a komuniści odejdą z rządu; jeśli się powiedzie, gra się skończy.') :
            kpp === 'behind' ? L('If the coup collapses, the Soviet regiments will fly away, the alliance will cease to exist, and the communists will stop backing the cabinet; if it succeeds, the game will end.',
              'Jeśli przewrót się załamie, sowieckie pułki odlecą, sojusz przestanie istnieć, a komuniści przestaną popierać rząd; jeśli się powiedzie, gra się skończy.') :
              L('If the coup collapses, the Soviet regiments will fly away, and the alliance will cease to exist; if it succeeds, the game will end.',
                'Jeśli przewrót się załamie, sowieckie pułki odlecą, a sojusz przestanie istnieć; jeśli się powiedzie, gra się skończy.')]);
    Q.pl_fr_result = '';
  }
  // Once, on the page or in the settlement; true when the cabinet holds. A lost coup ends the game in the settlement (PolishInstitutions.endChapterSovietCoup).
  function resolveSovietCoup(Q, F, t, cause) {
    const C = F.soviet_coup;
    C.t = t;
    C.chance = sovietCoupChance(Q.S);
    if (rules.roll(Q.S, 'foreign:soviet_coup:t' + t) < C.chance) { C.outcome = 'won'; return false; }
    C.outcome = 'defended';
    C.kpp = kppSide(Q);
    if (C.kpp && hasRelation(Q.S, 'kpp')) relate(Q, 'kpp', -Q.S.actors.relations.kpp, cause);
    endMutual(F, t, cause);
    if (inComintern(F)) F.comintern = 'left';
    return true;
  }
  function sovietCoupChoose(Q, choice) {
    return answer(Q, 'soviet_coup', choice, sovietCoupDue, sovietCoupStatus, (F, cause, record) => {
      const C = F.soviet_coup, member = inComintern(F);
      if (choice === 'yield') {
        Object.assign(C, {outcome: 'yielded', t: Q.time});
        return L('The cabinet resigns, and the committee takes power in Warsaw.', 'Rząd podaje się do dymisji, a władzę w Warszawie przejmuje komitet.');
      }
      record.won = resolveSovietCoup(Q, F, Q.time, cause);
      if (!record.won) return L('The army does not carry out the orders of the cabinet, and the detachments of the coup occupy one building after another. The ministers are arrested.',
        'Wojsko nie wykonuje rozkazów rządu, a oddziały przewrotu zajmują kolejne gmachy. Ministrowie zostają aresztowani.');
      return L('The army recaptures the radio station and the ministries, and the leaders of the coup are arrested. ', 'Wojsko odbija radiostację i ministerstwa, a przywódcy przewrotu zostają aresztowani. ') +
        (C.kind !== 'air' ? L('The Soviet government denounces the pact of mutual assistance, and the party breaks with the Comintern.', 'Rząd sowiecki wypowiada pakt o wzajemnej pomocy, a partia zrywa z Kominternem.') :
          L('The Soviet government recalls its regiments and denounces the pact of mutual assistance.', 'Rząd sowiecki odwołuje swoje pułki i wypowiada pakt o wzajemnej pomocy.') + (member ? L(' The party breaks with the Comintern.', ' Partia zrywa z Kominternem.') : '') +
            (C.kpp ? L(' Our relations with the communists are broken off.', ' Stosunki z komunistami zostają zerwane.') : ''));
    });
  }

  // The settlement: a later cabinet without PPS at its head and without the communists denounces the pact, but not once the garrisons stand in the country;
  // a page left without an answer closes at the end of its window with a refusal, the coup with the defence.
  function settleMoscow(Q, F, t, note, quiet) {
    const S = Q.S, W = WINDOWS, over = !!F.soviet_coup && (F.soviet_coup.outcome === 'won' || F.soviet_coup.outcome === 'yielded');
    // A save of 2.22–2.34 in which the pact was signed on the card of the communists: the ladder catches up, as signMutual would have set it.
    const signed = security.kppPactSigned(S);
    if (signed && F.moscow < 2 && !F.mutual && !F.mutual_closed) {
      change(F, t, 'moscow', 2 - F.moscow, 'foreign:mutual_of_an_older_save');
      F.mutual = {t: signed.t, by: security.kppInCabinet(S) || security.kppBacksCabinet(S) ? S.cabinet.id : null, via: 'kpp_card'};
    }
    // Z — 2.39 (D2 A): the Military Government withdrew the consent to the garrisons; the ladder goes back to the pact alone, which the cabinet then denounces.
    if (F.garrisons === 'withdrawn' && F.moscow === 3) change(F, t, 'moscow', -1, 'foreign:garrisons_withdrawn');
    // The cabinet of another premier that signed the pact on the card of the communists stays with it while the KPP backs it from outside.
    if (F.moscow === 2 && !over && cabinetActive(S) && !government.formationPending(Q) && !leads(S) && S.cabinet.party !== 'pps' && !security.kppInCabinet(S) && !(F.mutual && F.mutual.by === S.cabinet.id && security.kppBacksCabinet(S))) {
      note(endMutual(F, t, 'foreign:cabinet_denounces_mutual') ? 'mutual_denounced_air' : 'mutual_denounced');
      if (sovietCoupPending(F)) Object.assign(F.soviet_coup, {outcome: 'cancelled', t: t});
    }
    const path = !quiet && !government.formationPending(Q) && moscowPath(Q);
    const close = (id, holds, act) => {
      if (t < W[id][1] || F.done[id]) return;
      if (holds) act('foreign:unanswered_' + id);
      F.done[id] = {t: t, choice: holds ? (id === 'soviet_coup' ? 'defend' : 'refuse') : 'none'};
    };
    close('comintern', path && !F.comintern, cause => refuseComintern(Q, F, t, cause));
    close('soviet_air', path && !F.air && !F.soviet_coup, cause => refuseAir(Q, F, t, cause));
    close('soviet_garrisons', path && regimentsIn(F) && !F.garrisons && !F.soviet_coup && t > (F.air_t || 0), cause => refuseGarrisons(Q, F, t, cause));
    close('soviet_coup', path && sovietCoupPending(F) && t >= F.soviet_coup.due, cause => resolveSovietCoup(Q, F, t, cause));
    if (t >= W.soviet_coup[1] && sovietCoupPending(F)) Object.assign(F.soviet_coup, {outcome: 'cancelled', t: t});
  }

  // ---- The delayed steps of chapter IV, each once ----------------------------------------------------------------------------------------------------------
  // Z — 2.30: the arms of the loan, the quiet sale to Spain, the answers of Lithuania and Prague. The news only in the very month.
  function settleDelayed(Q, F, t, note) {
    const S = Q.S, news = (at, id) => { if (t === at) note(id); };
    const X = ARMS.exposed, K = KOWNO.talks, Z = ZAOLZIE.talks;
    if (F.spain === 'quiet' && !F.spain_checked && t >= X.at) {
      F.spain_checked = true;
      if (rules.roll(S, 'foreign:spain:exposed') < X.chance) {
        change(F, t, 'west', X.west, 'foreign:spain_exposed');
        politics.rightMobilise(Q, X.right, 'foreign:spain_exposed');
        news(X.at, 'spain_exposed');
      }
    }
    if (F.kowno_talks && !F.kowno_talks.settled && t >= K.at) {
      const won = F.kowno_talks.won;
      if (won) F.lithuania_relations = true;
      politics.rightMobilise(Q, won ? K.won : K.lost, 'foreign:kowno_answer');
      news(K.at, won ? 'kowno_agreed' : 'kowno_refused');
      F.kowno_talks.settled = true;
    }
    if (F.loan && !F.loan_delivered && !F.loan_stopped && t >= (F.loan === 'arms' ? LOAN.arms_at : LOAN.factories_at)) {
      F.loan_delivered = true;
      change(F, t, 'army', LOAN.delivery, 'foreign:loan_delivery');
    }
    if (F.zaolzie === 'talks' && t >= Z.at) {
      const won = !!F.zaolzie_talks && F.zaolzie_talks.won;
      F.zaolzie = won ? 'agreed' : 'lost';
      politics.rightMobilise(Q, won ? Z.won_right : Z.lost_right, 'foreign:zaolzie_answer');
      if (won && leads(S)) moveVoters(Q, Z.won_voters);
      news(Z.at, won ? 'zaolzie_agreed' : 'zaolzie_failed');
    }
  }
  // The spring of 1939, without a page. H: the Germans in Prague on 15 III, the British guarantee of 31 III, the Air Defence Loan of 28 III. P: the numbers.
  const PRAGUE_FALLS = T(1939, 3);
  const SPRING = Object.freeze({at: PRAGUE_FALLS, west: 20, west_ceded: 10, army: 5});
  // Z — 2.31: no guarantee and no loan while a concession lasts; after Gdańsk was given up they come with the end of the concession, in its month.
  function settleSpring(Q, F, t, note, quiet) {
    if (t < SPRING.at) return;
    const first = !F.done.spring_1939, ceded = landGiven(F) >= 1, held = quiet || security.conceding(Q.S);
    const news = id => { if (t === SPRING.at || (ceded && !first)) note(id); };
    if (first) {
      news('prague_taken');
      if (F.zaolzie === 'lost') news('zaolzie_german');
    }
    if (!held && !F.guarantee && (first || ceded)) giveGuarantee(Q, F, t, news);
    if (first) F.done.spring_1939 = {t: t, choice: held ? 'none' : 'cabinet'};
  }

  // ---- The card „Sprawy zagraniczne” -------------------------------------------------------------------------------------------------
  // Z — 2.27 (P): a permanent card of the Government deck while the premier is ours; one matter in twelve months, with the month's action, and
  // every decision builds reformism as on the ministry cards.
  const CARD_REST = 12;
  const CARD = Object.freeze({
    france: Object.freeze({budget: 1, west: 5, zln: 2}),
    prague: Object.freeze({cost: 1, from: T(1925, 4), staffs: 0.50, alliance: 0.10, offer: 0.15, plan: 0.15, friendship: 0.15, staffs_army: 2, alliance_west: 5, alliance_army: 3,
      // The threat from Germany brings Prague closer: each entry adds its chance from its month.
      threat: Object.freeze([[T(1933, 1), 0.15], [T(1936, 3), 0.15], [T(1938, 3), 0.20]])}),
    moscow: Object.freeze({cost: 1, from: T(1926, 1), zln: -4, kpp: 3, pressure: 2, pilsudski: -3, violence: -2}),
    trade: Object.freeze({cost: 1, output: 0.1, output_war: 0.2, months: 6})});
  const PILSUDSKI_DEATH = T(1935, 5);
  // Z — 2.47: what the state pays for, in the history of the budget.
  const STATE_TALKS = Object.freeze({prague: ['The talks with Prague', 'Rozmowy z Pragą'], moscow: ['The talks with Moscow', 'Rozmowy z Moskwą'],
    mutual: ['The talks with Moscow', 'Rozmowy z Moskwą'], trade: ['The talks on a trade treaty', 'Rozmowy o traktacie handlowym']});

  function cardAvailable(Q) {
    const S = Q.S;
    if (!S || !S.chapter || S.chapter.status === 'ended' || !leads(S) || government.formationPending(Q)) return false;
    const used = S.foreign ? S.foreign.card_used_at : null;
    return used === null || Q.time >= used + CARD_REST;
  }
  function pragueChance(F, t) {
    const P = CARD.prague, offer = F.prague_offer ? P.offer : 0;
    if (F.prague < 1) return 1;
    if (F.prague === 1) return P.staffs + offer;
    // Z — 2.33: after the accord on the Poles beyond the Olza Prague agrees more readily.
    return Math.min(ALLIANCE.max, P.alliance + offer + (accordSigned(F) ? OLZA.alliance : 0) + (F.prague_plan ? P.plan : 0) + (F.prague_friendship ? P.friendship : 0) + P.threat.filter(e => t >= e[0]).reduce((n, e) => n + e[1], 0));
  }
  function pragueStatus(Q, F) {
    if (Q.time < CARD.prague.from) return no(L('The talks with Prague will begin in 1925.', 'Rozmowy z Pragą zaczną się w 1925 roku.'));
    if (F.prague >= 3) return no(L('The alliance with Czechoslovakia is already concluded.', 'Sojusz z Czechosłowacją jest już zawarty.'));
    // Z — 2.30: after the occupation of Prague in March 1939 there is nobody to talk to; after an ultimatum over Zaolzie Prague does not talk.
    if (Q.time >= PRAGUE_FALLS) return no(L('Czechoslovakia is no more: the Germans rule in Prague.', 'Czechosłowacji już nie ma: w Pradze rządzą Niemcy.'));
    if (F.zaolzie === 'taken') return no(L('After the ultimatum over Zaolzie Prague does not want to talk with us.', 'Po ultimatum w sprawie Zaolzia Praga nie chce z nami rozmawiać.'));
    // Z — 2.33: after the refusal of September 1938 Prague does not talk at all; the alliance is out of reach from that month and after a rejected proposal.
    if (callRefused(F) || (F.prague === 2 && Q.time >= WINDOWS.prague_call[0])) return no(L('The talks with Prague are closed.', 'Rozmowy z Pragą są zamknięte.'));
    if (F.prague === 2 && F.alliance_closed) return no(L('After the rejected proposal Prague does not return to the talks about an alliance.', 'Po odrzuconej propozycji Praga nie wraca do rozmów o sojuszu.'));
    if (F.prague_blocked_until !== null && Q.time < F.prague_blocked_until) {
      return no(L('After the dispute over Zaolzie Prague does not want to talk for now.', 'Po sporze o Zaolzie Praga nie chce na razie rozmawiać.'));
    }
    return treasury(Q, CARD.prague.cost);
  }
  function optionStatus(Q, option) {
    const S = Q.S;
    if (!cardAvailable(Q)) return no(L('The card is not available.', 'Karta jest niedostępna.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    const F = state(S, Q.time);
    if (option === 'france') return projects.affordStatus(Q, CARD.france.budget);
    if (option === 'prague') return pragueStatus(Q, F);
    if (option === 'moscow') {
      if (F.moscow >= 1) return no(L('The non-aggression pact is already signed.', 'Pakt o nieagresji jest już podpisany.'));
      if (Q.time < CARD.moscow.from) return no(L('Moscow is not ready for such talks yet.', 'Moskwa nie jest jeszcze gotowa do takich rozmów.'));
      return treasury(Q, CARD.moscow.cost);
    }
    if (option === 'mutual') return mutualStatus(Q, F);
    if (option === 'trade') return treasury(Q, CARD.trade.cost);
    return no(L('Unknown option.', 'Nieznana opcja.'));
  }
  // Piłsudski lives and has a recorded relation with PPS.
  function pilsudskiCounts(Q) {
    const S = Q.S, P = S.actors.pilsudski;
    return rules.chapterNumber(S) <= 3 && Q.time < PILSUDSKI_DEATH && !(P && P.died_at) && hasRelation(S, 'pilsudski');
  }
  // Who else minds the talks with Moscow: in chapter I the officers (the pressure towards a coup), later Piłsudski while he lives.
  function moscowOpponent(Q) {
    if (rules.chapterNumber(Q.S) === 1) return Q.S.coup ? 'officers' : null;
    return pilsudskiCounts(Q) ? 'pilsudski' : null;
  }
  // Z — 2.30: the sentence on the neighbours follows what happened to Zaolzie and to Czechoslovakia.
  function neighboursText(t, F) {
    const lithuania = L(', and from Lithuania we are divided by the dispute over Wilno.', ', a z Litwą dzieli nas spór o Wilno.');
    if (t >= PRAGUE_FALLS) return L('Czechoslovakia is no more', 'Czechosłowacji już nie ma') + lithuania;
    if (F && F.zaolzie === 'taken') return L('Czechoslovakia has not forgiven us the ultimatum over Zaolzie', 'Czechosłowacja nie wybaczyła nam ultimatum w sprawie Zaolzia') + lithuania;
    if (F && F.zaolzie === 'agreed') return L('We have settled the dispute over Zaolzie with Czechoslovakia', 'Z Czechosłowacją zakończyliśmy spór o Zaolzie') + lithuania;
    // Z — 2.33: the alliance and the accord on the Poles beyond the Olza.
    if (F && F.prague >= 3) return L('We are bound to Czechoslovakia by a defensive alliance', 'Z Czechosłowacją łączy nas sojusz obronny') + lithuania;
    if (accordSigned(F)) return L('We have signed with Czechoslovakia an accord on the Poles beyond the Olza', 'Z Czechosłowacją podpisaliśmy umowę o Polakach za Olzą') + lithuania;
    return L('We are divided from Czechoslovakia by the dispute over Zaolzie, and from Lithuania by the dispute over Wilno.', 'Z Czechosłowacją dzieli nas spór o Zaolzie, a z Litwą spór o Wilno.');
  }
  function descriptionText(t, F) {
    const hitler = t >= T(1933, 1);
    const first = hitler ? L('Poland lies between Germany, ruled by Hitler, and the Soviet Union.', 'Polska leży między Niemcami, w których rządzi Hitler, a Związkiem Sowieckim.') :
      t >= T(1925, 10) ? L('Poland lies between Germany, which at Locarno recognised its border with France but not with us, and the Soviet Union.',
        'Polska leży między Niemcami, które w Locarno uznały swoją granicę z Francją, ale nie z nami, a Związkiem Sowieckim.') :
      L('Poland lies between Germany, which has not accepted the new border, and Soviet Russia, with which it has only just ended a war.',
        'Polska leży między Niemcami, które nie pogodziły się z nową granicą, a Rosją Sowiecką, z którą dopiero co skończyła wojnę.');
    return first + ' ' + L('It has two alliances: with France in case of a war with Germany and with Romania in case of a war with Russia.',
      'Ma dwa sojusze: z Francją na wypadek wojny z Niemcami i z Rumunią na wypadek wojny z Rosją.') + ' ' +
      (hitler ? neighboursText(t, F) :
        L('We are divided from Czechoslovakia by the dispute over Zaolzie, and from Lithuania by the dispute over Wilno, because of which the two states have no diplomatic relations.',
          'Z Czechosłowacją dzieli nas spór o Zaolzie, a z Litwą spór o Wilno, przez który oba państwa nie utrzymują stosunków dyplomatycznych.')) + ' ' +
      // Z — 2.35.
      (F && F.moscow >= 2 ? L('We are bound to the Soviet Union by a pact of mutual assistance.', 'Ze Związkiem Sowieckim łączy nas pakt o wzajemnej pomocy.') + ' ' : '') +
      L('In a year the cabinet can take up one of these matters.', 'W ciągu roku rząd może zająć się jedną z tych spraw.');
  }
  function cardView(Q) {
    const S = Q.S, F = state(S, Q.time), opponent = moscowOpponent(Q);
    Q.pl_gc_ministry = projects.ministryLine(Q, 'polish_gov_foreign');
    Q.pl_gc_budget = projects.budgetLine(S);
    Q.pl_fr_text = descriptionText(Q.time, F);
    for (const option of ['france', 'prague', 'moscow', 'trade']) Q['pl_fr_' + option + '_why'] = optionStatus(Q, option).reason;
    Q.pl_fr_prague_next = [L('The next step: a trade agreement and an arbitration treaty.', 'Następny krok: umowa handlowa i traktat arbitrażowy.'),
      L('The next step: the cooperation of the staffs.', 'Następny krok: współpraca sztabów.'), L('The next step: a defensive alliance.', 'Następny krok: sojusz obronny.')][Math.min(2, F.prague)];
    // Z — 2.33: in chapter IV the alliance stirs the right and the sanacja.
    if (F.prague === 2 && rules.chapterNumber(S) === 4) {
      Q.pl_fr_prague_next = sentences([
        campKnown(S) ? L('The next step: a defensive alliance. If Prague agrees, the agitation of the right will rise (+4), and relations with the sanacja will worsen (−4).',
          'Następny krok: sojusz obronny. Jeśli Praga się zgodzi, wzburzenie prawicy wzrośnie (+4), a stosunki z sanacją się pogorszą (−4).') :
          L('The next step: a defensive alliance. If Prague agrees, the agitation of the right will rise (+4).', 'Następny krok: sojusz obronny. Jeśli Praga się zgodzi, wzburzenie prawicy wzrośnie (+4).'),
        accordSigned(F) && L('After the accord on the Poles beyond the Olza Prague will agree more readily.', 'Po umowie o Polakach za Olzą Praga zgodzi się chętniej.')]);
    }
    // Z — 2.35: in chapter IV the pact of mutual assistance takes the place of the pact of non-aggression that is already signed.
    Q.pl_fr_mutual = mutualShown(Q) ? 1 : 0;
    Q.pl_fr_mutual_line = Q.pl_fr_mutual ? mutualLine(S) : '';
    Q.pl_fr_mutual_why = Q.pl_fr_mutual ? optionStatus(Q, 'mutual').reason : '';
    Q.pl_fr_moscow_opponent = opponent === 'officers' ? L(' and alarms the officers (the threat of a coup +2),', ' i niepokoi oficerów (groźba zamachu +2),') :
      opponent === 'pilsudski' ? L(' and with Piłsudski (−3),', ' i z Piłsudskim (−3),') : ',';
    Q.pl_fr_result = '';
  }
  function chooseOption(Q, option) {
    const status = optionStatus(Q, option), S = Q.S, t = Q.time;
    if (!status.available) throw new Error('PolishForeign.chooseOption: ' + option + ': ' + status.reason);
    const F = state(S, t), cause = 'foreign_card:' + option + ':t' + t;
    party.syncMirrors(Q);
    government.syncRelations(Q);
    rules.seedProfile(Q, 'reformism', 1, 'foreign_affairs.' + option);
    rules.commitMainAction(Q, 'government.foreign_affairs.' + option, {card: 'foreign_affairs', option: option});
    F.card_used_at = t;
    const spec = option === 'mutual' ? MUTUAL : CARD[option];
    if (spec.cost) payState(Q, spec.cost, cause, STATE_TALKS[option][0], STATE_TALKS[option][1]);
    let text;
    if (option === 'france') {
      economy.changePool(S, -spec.budget, t, cause, 'Purchases of arms in France', 'Zakupy broni we Francji');
      change(F, t, 'west', spec.west, cause);
      government.changeRelation(Q, 'zln', spec.zln, cause);
      text = L('The staffs of Poland and France return to their talks, and the army orders arms in French factories. Paris counts on Poland with more confidence.',
        'Sztaby Polski i Francji wracają do rozmów, a wojsko zamawia broń we francuskich zakładach. Paryż pewniej liczy się z Polską.');
    } else if (option === 'prague') {
      text = pragueTalk(Q, F, spec, cause);
    } else if (option === 'mutual') {
      text = mutualTalk(Q, cause);
    } else if (option === 'moscow') {
      const opponent = moscowOpponent(Q);
      government.changeRelation(Q, 'zln', spec.zln, cause);
      government.changeRelation(Q, 'kpp', spec.kpp, cause);
      if (opponent === 'officers') politics.applyImpulse(Q, cause, spec.pressure, 'moscow_talks');
      if (opponent === 'pilsudski') government.changeRelation(Q, 'pilsudski', spec.pilsudski, cause);
      if (F.moscow_talks < 1) {
        F.moscow_talks = 1;
        text = L('The talks with Moscow on a non-aggression pact have begun. One more round is needed before the signing.',
          'Rozmowy z Moskwą o pakcie o nieagresji są rozpoczęte. Do podpisu trzeba jeszcze jednej tury.');
      } else {
        F.moscow_talks += 1;
        change(F, t, 'moscow', 1, cause);
        politics.violenceEffect(Q, cause, spec.violence, 'moscow_pact');
        text = L('Poland and the Soviet Union sign a non-aggression pact. The raids on the eastern border stop.',
          'Polska i Związek Sowiecki podpisują pakt o nieagresji. Napady na granicy wschodniej ustają.');
      }
    } else {
      const war = t >= projects.CUSTOMS_WAR_FROM && t < projects.CUSTOMS_WAR_TO;
      economy.addShock(S.economy, {id: cause + ':output', channel: 'output', value: war ? spec.output_war : spec.output, starts_at: t, ends_at: t + spec.months});
      text = L('Poland concludes a new trade treaty. Coal and other goods gain a new market.',
        'Polska zawiera nowy traktat handlowy. Węgiel i inne towary dostają nowy rynek zbytu.');
    }
    party.writeMirrors(Q);
    Q.pl_fr_result = text;
    return {text: text};
  }
  // One talk with Prague is one step of the ladder, with its chance; a refusal still costs the resource and the year.
  const allianceText = () => L('Poland and Czechoslovakia conclude a defensive alliance: an attack by Germany on one of the states means war with both.',
    'Polska i Czechosłowacja zawierają sojusz obronny: napaść Niemiec na jedno z państw oznacza wojnę z oboma.');
  function pragueTalk(Q, F, spec, cause) {
    const S = Q.S, t = Q.time, step = F.prague + 1, chance = pragueChance(F, t);
    if (chance < 1 && rules.roll(S, 'foreign:prague:' + step + ':t' + t) >= chance) {
      return step === 2 ? L('Prague puts off the talks of the staffs: Beneš does not want to irritate Germany.', 'Praga odkłada rozmowy sztabów: Beneš nie chce drażnić Niemiec.') :
        L('Prague refuses an alliance: Beneš prefers not to bind himself to Poland against Germany.', 'Praga odmawia sojuszu: Beneš woli nie wiązać się z Polską przeciw Niemcom.');
    }
    if (step === 3) {
      concludeAlliance(Q, F, t, cause, true);
      if (rules.chapterNumber(S) !== 4) return allianceText();
      return sentences([allianceText(), campKnown(S) ?
        L('The trust of the West grows, the army is better prepared for war, the agitation of the right rises (+4), and relations with the sanacja worsen (−4).',
          'Zaufanie Zachodu rośnie, wojsko jest lepiej przygotowane do wojny, wzburzenie prawicy wzrasta (+4), a stosunki z sanacją się pogarszają (−4).') :
        L('The trust of the West grows, the army is better prepared for war, and the agitation of the right rises (+4).',
          'Zaufanie Zachodu rośnie, wojsko jest lepiej przygotowane do wojny, a wzburzenie prawicy wzrasta (+4).')]);
    }
    change(F, t, 'prague', 1, cause);
    if (step === 1) return L('Poland and Czechoslovakia sign a trade agreement and an arbitration treaty.', 'Polska i Czechosłowacja podpisują umowę handlową i traktat arbitrażowy.');
    change(F, t, 'army', spec.staffs_army, cause);
    return L('The staffs of both armies begin to exchange information about the German army, and the army orders arms in Czechoslovak factories.',
      'Sztaby obu armii zaczynają wymieniać wiadomości o armii niemieckiej, a wojsko zamawia broń w czechosłowackich zakładach.');
  }

  // ---- The month ---------------------------------------------------------------------------------------------------------------------

  // What the cabinet does without PPS at the settlement of its month: the corps of August 1924, the agreements with Prague of April 1925
  // and, in chapter II, the cooperation of the intelligence services of April 1927 and the League of Nations on Lithuania in December 1927.
  // Z — 2.29: in chapter III the pact with Moscow, the evasive answer to Prague, the declaration with Germany, the refusal of the control of the
  // League and of the eastern pact; nothing of it during a civil war or under a government of a won revolution (quietAbroad).
  // The news is written only in that very month. A border that PPS strengthened itself (the card „Kresy i mniejszości”) is the same corps.
  function noteNews(F, t, id) {
    if (F.notes_t !== t) { F.notes = []; F.notes_t = t; }
    F.notes.push(id);
  }
  function settleMonth(Q, settlement) {
    const S = Q.S;
    if (!S || !settlement) return null;
    const t = settlement.t, F = state(S, t);
    const note = id => noteNews(F, t, id);
    if (rules.chapterNumber(S) === 4) syncConcession(S, F, t);
    if (t >= WINDOWS.stolpce[0]) {
      const ours = borderProject(S);
      if (!F.kop && (ours || !F.done.stolpce)) {
        foundCorps(F, t, ours ? 'foreign:own_border' : 'foreign:cabinet_corps');
        if (!ours && t === WINDOWS.stolpce[0]) note('corps');
      }
      if (!F.done.stolpce) F.done.stolpce = {t: t, choice: 'cabinet'};
    }
    // An event of every game that did not come in its window (the chapter ended before it): the historical course, without a page.
    for (const id of ['border_1923', 'locarno']) {
      if (t < WINDOWS[id][1] || F.done[id]) continue;
      change(F, t, 'west', id === 'locarno' ? LOCARNO.support.west : BORDER.west, 'foreign:historical_' + id);
      F.done[id] = {t: t, choice: 'historical'};
    }
    if (t >= WINDOWS.benes[0] && !F.done.benes) {
      if (F.prague < 1) change(F, t, 'prague', 1, 'foreign:cabinet_benes');
      F.done.benes = {t: t, choice: 'cabinet'};
      if (t === WINDOWS.benes[0]) note('benes');
    }
    if (t >= WINDOWS.prague_staffs[0] && !F.done.prague_staffs) {
      const agrees = F.prague === 1;
      if (agrees) intelligenceWithPrague(F, t, 'foreign:cabinet_staffs');
      F.done.prague_staffs = {t: t, choice: agrees ? 'cabinet' : 'none'};
      if (agrees && t === WINDOWS.prague_staffs[0]) note('staffs');
    }
    if (t >= WINDOWS.lithuania[0] && !F.done.lithuania) {
      F.done.lithuania = {t: t, choice: 'cabinet'};
      if (t === WINDOWS.lithuania[0]) note('lithuania');
    }
    const quiet = quietAbroad(S);
    const course = (id, news, holds, act) => {
      if (t < WINDOWS[id][0] || F.done[id]) return;
      const acts = !quiet && holds;
      if (acts && act) act('foreign:cabinet_' + id);
      F.done[id] = {t: t, choice: acts ? 'cabinet' : 'none'};
      if (acts && news && t === WINDOWS[id][0]) note(news);
    };
    course('moscow_pact', 'moscow_pact', F.moscow < 1, cause => cabinetSignsWithMoscow(F, t, cause));
    course('prague_friendship', 'friendship', F.prague < 3, null);
    // Z — 2.33: the signature ends an alliance with Prague as well (cabinetSignsWithBerlin).
    course('berlin_declaration', F.prague === 3 ? 'declaration_alliance' : 'declaration', true, cause => cabinetSignsWithBerlin(S, F, t, cause));
    course('minorities_treaty', 'minorities', true, cause => change(F, t, 'west', MINORITIES.west, cause));
    course('eastern_pact', 'eastern', true, cause => change(F, t, 'west', EASTERN.refuse_west, cause));
    // Z — 2.30: chapter IV in the order of the dates. A page of news that was not read in its month comes in the next one and then closes.
    settlePact(Q, F, t, note, quiet);
    for (const id of WORLD_PAGES.concat(['gdansk_ceded', 'pomerania_ceded', 'pact', 'pact_strike', 'pact_officers', 'pact_coup'])) if (t >= WINDOWS[id][1] && !F.done[id]) F.done[id] = {t: t, choice: 'none'};
    course('french_loan', 'loan', true, cause => { change(F, t, 'west', LOAN.west, cause); change(F, t, 'army', LOAN.cabinet_army, cause); });
    course('spain_aid', null, false, null);
    course('spain_arms', null, !leads(S), cause => change(F, t, 'army', ARMS.quiet.army, cause));
    course('kowno', 'kowno', !F.lithuania_open, cause => ultimatumToLithuania(F, t, cause));
    settlePrague(Q, F, t, note, quiet);
    course('zaolzie', 'zaolzie', true, cause => takeZaolzie(F, t, cause));
    settleDelayed(Q, F, t, note);
    course('hitler_demands', null, true, cause => settleDemands(Q, F, t, cause));
    // Z — 2.31: the answer to the second demand comes before the guarantee that may follow it in the same month.
    course('pomerania_demand', null, landGiven(F) === 1 && !pactMade(F), cause => settlePomerania(Q, F, t, note, cause));
    settleSpring(Q, F, t, note, quiet);
    course('hitler_breaks', null, landGiven(F) < 1, cause => whatReturns(Q, F, true, cause));
    // Z — 2.36: a cabinet without a card in August refuses the passage of the Red Army; not when the Soviet forces stand in the country or the Soviet
    // government has broken with the cabinet (moscowBound), for then the talks of the three powers do not turn on the consent of Poland.
    settleParis(Q, F, t, note, quiet);
    course('passage', null, !security.conceding(S) && !moscowBound(F), () => { F.passage = 'refused'; });
    course('last_days', null, !security.conceding(S) && !redArmyIn(F), null);
    // Z — 2.35: the alliance with the Soviet Union.
    settleMoscow(Q, F, t, note, quiet);
    // Z — 2.34: the cards of the army; a cabinet without PPS follows the historical course.
    settleArmy(Q, F, t, quiet);
    return F;
  }
  const NEWS = Object.freeze({
    corps: ['In the night of 3 to 4 August an armed band from across the Soviet border raided Stołpce. The cabinet has created the Border Protection Corps: the army guards the eastern border instead of the police.',
      'W nocy z 3 na 4 sierpnia uzbrojony oddział zza sowieckiej granicy napadł na Stołpce. Rząd powołał Korpus Ochrony Pogranicza: granicę wschodnią zamiast policji obejmuje wojsko.'],
    benes: ['Edvard Beneš, the foreign minister of Czechoslovakia, signed a trade agreement and an arbitration treaty with Poland in Warsaw.',
      'Edvard Beneš, minister spraw zagranicznych Czechosłowacji, podpisał w Warszawie umowę handlową i traktat arbitrażowy z Polską.'],
    staffs: ['The intelligence services of the armies of Poland and Czechoslovakia will pass on to each other what they know about the German army.',
      'Wywiady wojsk Polski i Czechosłowacji będą sobie przekazywać, co wiedzą o armii niemieckiej.'],
    lithuania: ['The League of Nations has declared that there is no war between Poland and Lithuania. The border stays closed.',
      'Liga Narodów ogłosiła, że wojny między Polską a Litwą nie ma. Granica pozostaje zamknięta.'],
    moscow_pact: ['Poland and the Soviet Union have signed a non-aggression pact in Moscow for three years.',
      'Polska i Związek Sowiecki podpisały w Moskwie pakt o nieagresji na trzy lata.'],
    friendship: ['Czechoslovakia has proposed a pact of friendship to Poland. The cabinet gave an evasive answer.',
      'Czechosłowacja zaproponowała Polsce pakt przyjaźni. Rząd odpowiedział wymijająco.'],
    declaration: ['Poland and Germany have signed in Berlin a declaration on the non-use of force for ten years.',
      'Polska i Niemcy podpisały w Berlinie deklarację o niestosowaniu przemocy na dziesięć lat.'],
    minorities: ['Poland has announced in Geneva that it will not answer to the League of Nations for its treatment of the minorities until the same obligations bind all states. Britain, France and Italy protest.',
      'Polska ogłosiła w Genewie, że nie będzie odpowiadać przed Ligą Narodów za traktowanie mniejszości, dopóki takie same zobowiązania nie obejmą wszystkich państw. Anglia, Francja i Włochy protestują.'],
    eastern: ['Poland has refused to take part in the eastern pact proposed by France and the Soviet Union.',
      'Polska odmówiła udziału w pakcie wschodnim, który proponowały Francja i Związek Sowiecki.'],
    loan: ['France lends Poland two billion francs for armaments.', 'Francja pożycza Polsce dwa miliardy franków na zbrojenia.'],
    spain_exposed: ['Foreign newspapers have described Polish arms sent to Spain under foreign papers. The right accuses the cabinet of arming the reds.',
      'Zagraniczne gazety opisały polską broń wysyłaną do Hiszpanii pod obcymi papierami. Prawica zarzuca rządowi, że zbroi czerwonych.'],
    kowno: ['After the death of a soldier on the border Poland gave Lithuania an ultimatum. Lithuania gave way, and the two states exchanged envoys.',
      'Po śmierci żołnierza na granicy Polska postawiła Litwie ultimatum. Litwa ustąpiła i oba państwa wymieniły posłów.'],
    kowno_agreed: ['Lithuania has agreed to establish relations with Poland. A Polish envoy goes to Kaunas, and trains and post start across the border.',
      'Litwa zgodziła się nawiązać stosunki z Polską. Do Kowna jedzie polski poseł, a przez granicę ruszają pociągi i poczta.'],
    kowno_refused: ['Lithuania has broken off the talks, and the border stays closed.', 'Litwa zerwała rozmowy i granica zostaje zamknięta.'],
    zaolzie: ['The cabinet gave Prague an ultimatum, and the army occupied Zaolzie.', 'Rząd postawił Pradze ultimatum, a wojsko zajęło Zaolzie.'],
    zaolzie_agreed: ['Prague has given up to Poland the communes of Zaolzie in which most of the inhabitants are Poles.',
      'Praga oddała Polsce gminy na Zaolziu, w których większość mieszkańców to Polacy.'],
    zaolzie_failed: ['The talks with Prague about Zaolzie have ended in nothing.', 'Rozmowy z Pragą o Zaolziu skończyły się niczym.'],
    prague_taken: ['German troops have occupied Prague. Bohemia and Moravia are under Hitler’s rule from now on.', 'Niemieckie wojsko zajęło Pragę. Czechy i Morawy są odtąd pod władzą Hitlera.'],
    zaolzie_german: ['Together with them the Germans have occupied Zaolzie.', 'Razem z nimi Niemcy zajęli Zaolzie.'],
    guarantee: ['Britain, and France after it, have promised Poland help if Germany threatened its independence.', 'Anglia, a za nią Francja, obiecały Polsce pomoc, gdyby Niemcy zagroziły jej niepodległości.'],
    air_loan: ['The cabinet has announced the Air Defence Loan. PPS and the unions have joined its committee and called on the workers to subscribe.',
      'Rząd rozpisał Pożyczkę Obrony Przeciwlotniczej. PPS i związki weszły do jej komitetu i wezwały robotników do wpłat.'],
    air_loan_ours: ['The cabinet has announced the Air Defence Loan, and the unions have called on the workers to subscribe.',
      'Rząd rozpisał Pożyczkę Obrony Przeciwlotniczej, a związki wezwały robotników do wpłat.'],
    // Z — 2.31 (A).
    pomerania_refused: ['Hitler has demanded all Pomerania. The cabinet refused, and Hitler broke the agreement signed in the winter.',
      'Hitler zażądał całego Pomorza. Rząd odmówił, a Hitler zerwał umowę podpisaną zimą.'],
    // Z — 2.32 (A).
    pact_denounced: ['The pact with Hitler has been denounced. Hitler has broken the agreement on non-aggression and threatens Poland with war.',
      'Pakt z Hitlerem został wypowiedziany. Hitler zerwał umowę o nieagresji i grozi Polsce wojną.'],
    pact_coup_won: ['The military have overthrown the cabinet that signed the pact with Hitler. Power has passed to the Military Government.',
      'Wojskowi obalili rząd, który zawarł pakt z Hitlerem. Władzę objął Rząd wojskowy.'],
    pact_coup_lost: ['The military tried to overthrow the cabinet, but the coup failed.', 'Wojskowi próbowali obalić rząd, ale przewrót się nie udał.'],
    // Z — 2.33 (A).
    declaration_alliance: ['Poland and Germany have signed in Berlin a declaration on the non-use of force for ten years. Prague regards its alliance with Poland as broken.',
      'Polska i Niemcy podpisały w Berlinie deklarację o niestosowaniu przemocy na dziesięć lat. Praga uznaje sojusz z Polską za zerwany.'],
    olza_cabinet: ['The cabinet has come to terms with Prague on the Polish schools beyond the Olza, and the staffs of both armies again exchange information about the German army.',
      'Rząd porozumiał się z Pragą w sprawie polskich szkół za Olzą, a sztaby obu armii znów wymieniają wiadomości o armii niemieckiej.'],
    olza_cabinet_only: ['The cabinet has signed with Prague an accord on the Polish schools and offices beyond the Olza.', 'Rząd podpisał z Pragą umowę o polskich szkołach i urzędach za Olzą.'],
    alliance_cabinet: ['The cabinet has accepted the proposal of Prague. Poland and Czechoslovakia have concluded a defensive alliance.',
      'Rząd przyjął propozycję Pragi. Polska i Czechosłowacja zawarły sojusz obronny.'],
    alliance_declined: ['The cabinet has rejected the alliance that Prague proposed.', 'Rząd odrzucił propozycję sojuszu, z którą wystąpiła Praga.'],
    prague_refused: ['The cabinet has declared that Poland will not go to war in defence of Czechoslovakia. The alliance with Prague has ceased to exist.',
      'Rząd oświadczył, że Polska nie przystąpi do wojny w obronie Czechosłowacji. Sojusz z Pragą przestał istnieć.'],
    // Z — 2.35 (A).
    mutual_denounced: ['The new cabinet denounces the pact of mutual assistance with the Soviet Union.', 'Nowy rząd wypowiada pakt o wzajemnej pomocy ze Związkiem Sowieckim.'],
    mutual_denounced_air: ['The new cabinet denounces the pact of mutual assistance with the Soviet Union, and the Soviet air regiments leave Poland.',
      'Nowy rząd wypowiada pakt o wzajemnej pomocy ze Związkiem Sowieckim, a sowieckie pułki lotnicze opuszczają Polskę.'],
    // Z — 2.36 (H).
    paris: ['The French staff has promised in Paris that two weeks after the outbreak of the war France will strike at Germany from the west.',
      'Francuski sztab obiecał w Paryżu, że dwa tygodnie po wybuchu wojny Francja uderzy na Niemcy od zachodu.']});
  // The line of the month page: the news of the month just settled.
  function notice(Q) {
    if (!Q || !Q.S || !Q.S.chapter) return '';
    const F = state(Q.S, Q.time);
    return F.notes_t !== null && F.notes_t === Q.time - 1 ? F.notes.map(id => L(NEWS[id][0], NEWS[id][1])).join(' ') : '';
  }

  return Object.freeze({
    state: state,
    HISTORICAL_COURSE: HISTORICAL_COURSE,
    inCabinet: inCabinet,
    leads: leads,
    partner: partner,
    premierActor: premierActor,
    PARTNER: PARTNER, persuadeChance: persuadeChance, threatStatus: threatStatus,
    corpsStands: corpsStands,
    BORDER: BORDER, borderDue: borderDue, borderVariant: borderVariant, borderStatus: borderStatus, borderView: borderView, borderChoose: borderChoose,
    STOLPCE: STOLPCE, stolpceDue: stolpceDue, stolpceStatus: stolpceStatus, stolpceView: stolpceView, stolpceChoose: stolpceChoose,
    BENES: BENES, benesDue: benesDue, benesStatus: benesStatus, benesView: benesView, benesChoose: benesChoose,
    LOCARNO: LOCARNO, locarnoDue: locarnoDue, locarnoStatus: locarnoStatus, locarnoView: locarnoView, locarnoChoose: locarnoChoose,
    STAFFS: STAFFS, staffsDue: staffsDue, staffsStatus: staffsStatus, staffsView: staffsView, staffsChoose: staffsChoose,
    LITHUANIA: LITHUANIA, lithuaniaDue: lithuaniaDue, lithuaniaStatus: lithuaniaStatus, lithuaniaView: lithuaniaView, lithuaniaChoose: lithuaniaChoose,
    quietAbroad: quietAbroad, leftHere: leftHere, sejmHearsPPS: sejmHearsPPS,
    MOSCOW: MOSCOW, moscowDue: moscowDue, moscowStatus: moscowStatus, moscowView: moscowView, moscowChoose: moscowChoose,
    FRIENDSHIP: FRIENDSHIP, friendshipDue: friendshipDue, friendshipStatus: friendshipStatus, friendshipView: friendshipView, friendshipChoose: friendshipChoose,
    DECLARATION: DECLARATION, declarationDue: declarationDue, declarationVariant: declarationVariant, declarationStatus: declarationStatus,
    declarationView: declarationView, declarationChoose: declarationChoose,
    MINORITIES: MINORITIES, minoritiesDue: minoritiesDue, minoritiesStatus: minoritiesStatus, minoritiesView: minoritiesView, minoritiesChoose: minoritiesChoose,
    EASTERN: EASTERN, easternDue: easternDue, easternStatus: easternStatus, easternView: easternView, easternChoose: easternChoose,
    centreHere: centreHere, declarationSigned: declarationSigned,
    WORLD_PAGES: WORLD_PAGES, worldDue: worldDue, worldView: worldView, worldSeen: worldSeen,
    LOAN: LOAN, loanDue: loanDue, loanStatus: loanStatus, loanView: loanView, loanChoose: loanChoose,
    AID: AID, aidDue: aidDue, aidStatus: aidStatus, aidView: aidView, aidChoose: aidChoose,
    ARMS: ARMS, armsDue: armsDue, armsStatus: armsStatus, armsView: armsView, armsChoose: armsChoose,
    KOWNO: KOWNO, kownoDue: kownoDue, kownoStatus: kownoStatus, kownoView: kownoView, kownoChoose: kownoChoose,
    ZAOLZIE: ZAOLZIE, zaolzieDue: zaolzieDue, zaolzieChance: zaolzieChance, zaolzieStatus: zaolzieStatus, zaolzieView: zaolzieView, zaolzieChoose: zaolzieChoose,
    DEMANDS: DEMANDS, demandsDue: demandsDue, demandsStatus: demandsStatus, demandsView: demandsView, demandsChoose: demandsChoose,
    BREAKS: BREAKS, breaksDue: breaksDue, breaksStatus: breaksStatus, breaksView: breaksView, breaksChoose: breaksChoose,
    WEST39: WEST39, parisDue: parisDue, parisStatus: parisStatus, parisChance: parisChance, parisView: parisView, parisChoose: parisChoose,
    passageDue: passageDue, passageStatus: passageStatus, moscowChance: moscowChance, passageCoupChance: passageCoupChance, passageView: passageView, passageChoose: passageChoose,
    LAST: LAST, lastDue: lastDue, lastStatus: lastStatus, lastView: lastView, lastChoose: lastChoose,
    SPRING: SPRING,
    CONCEDE: CONCEDE, CEDE1: CEDE1, CEDE2: CEDE2, REFUSE2: REFUSE2, LAND: LAND,
    mayConcede: mayConcede, concedeChance: concedeChance, intendsToConcede: intendsToConcede, demandChance: demandChance, partnerLeaveChance: partnerLeaveChance,
    landDue: landDue, landStatus: landStatus, landView: landView, landChoose: landChoose,
    pomeraniaDue: pomeraniaDue, pomeraniaStatus: pomeraniaStatus, pomeraniaView: pomeraniaView, pomeraniaChoose: pomeraniaChoose,
    ALLY: ALLY, PACT: PACT, PLOT: PLOT, pactActive: pactActive, mayAlly: mayAlly, allyChance: allyChance, alliesWithHitler: alliesWithHitler,
    pactDue: pactDue, pactStatus: pactStatus, pactView: pactView, pactChoose: pactChoose,
    pactStrikeDue: pactStrikeDue, pactStrikeStatus: pactStrikeStatus, pactStrikeView: pactStrikeView, pactStrikeChoose: pactStrikeChoose,
    officersDue: officersDue, officersStatus: officersStatus, officersView: officersView, officersChoose: officersChoose,
    plotChance: plotChance, coupDue: coupDue, coupStatus: coupStatus, coupView: coupView, coupChoose: coupChoose,
    OLZA: OLZA, ALLIANCE: ALLIANCE, CALL: CALL, WAR38: WAR38, AFTER38: AFTER38, RIGHT_OF_CHADECJA: RIGHT_OF_CHADECJA,
    friendlyCabinet: friendlyCabinet, staffsSince: staffsSince, pragueProposes: pragueProposes, callChance: callChance, franceChance: franceChance,
    olzaDue: olzaDue, olzaStatus: olzaStatus, olzaView: olzaView, olzaChoose: olzaChoose,
    allianceDue: allianceDue, allianceStatus: allianceStatus, allianceView: allianceView, allianceChoose: allianceChoose,
    callDue: callDue, callStatus: callStatus, callVariant: callVariant, callView: callView, callChoose: callChoose,
    ARMY: ARMY, armyOurs: armyOurs, armyGain: armyGain, armySpending: armySpending, armySpendingView: armySpendingView, armyNotice: armyNotice,
    armyMoneyDue: armyMoneyDue, armyMoneyStatus: armyMoneyStatus, armyMoneyView: armyMoneyView, armyMoneyChoose: armyMoneyChoose,
    armyCommandDue: armyCommandDue, armyCommandStatus: armyCommandStatus, armyCommandView: armyCommandView, armyCommandChoose: armyCommandChoose,
    armyPeopleDue: armyPeopleDue, armyPeopleStatus: armyPeopleStatus, armyPeopleView: armyPeopleView, armyPeopleChoose: armyPeopleChoose,
    armyPlanDue: armyPlanDue, armyPlanStatus: armyPlanStatus, armyPlanView: armyPlanView, armyPlanChoose: armyPlanChoose,
    MUTUAL: MUTUAL, COMINTERN: COMINTERN, AIR: AIR, GARRISONS: GARRISONS, SOVIET_COUP: SOVIET_COUP,
    moscowPath: moscowPath, signMutual: signMutual, sovietCoupChance: sovietCoupChance,
    cominternDue: cominternDue, cominternStatus: cominternStatus, cominternView: cominternView, cominternChoose: cominternChoose,
    airDue: airDue, airStatus: airStatus, airView: airView, airChoose: airChoose,
    garrisonsDue: garrisonsDue, garrisonsStatus: garrisonsStatus, garrisonsCoupChance: garrisonsCoupChance, garrisonsView: garrisonsView, garrisonsChoose: garrisonsChoose,
    sovietCoupDue: sovietCoupDue, sovietCoupStatus: sovietCoupStatus, sovietCoupView: sovietCoupView, sovietCoupChoose: sovietCoupChoose,
    CARD: CARD, CARD_REST: CARD_REST, cardAvailable: cardAvailable, optionStatus: optionStatus, cardView: cardView, chooseOption: chooseOption,
    pragueChance: pragueChance,
    settleMonth: settleMonth,
    notice: notice,
  });
}));
