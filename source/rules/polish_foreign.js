// Polish foreign policy (Z — 2.27): the hidden state of the relations of Poland with its neighbours and with the West, the four events
// of chapter I (the recognition of the eastern border in 1923, the raid on Stołpce in 1924, Beneš in Warsaw and Locarno in 1925), the
// two events of chapter II (Z — 2.28: the officers from Prague in April 1927 and the dispute with Lithuania in December 1927), the five events
// of chapter III (Z — 2.29: the pact with Moscow in August 1932, the pact of friendship with Czechoslovakia in February 1933, the declaration
// with Germany in February 1934, the minorities treaty in September 1934 and the eastern pact in October 1934), the events of chapter IV
// (Z — 2.30: the loan from France and Spain in the autumn of 1936, Lithuania in March 1938, Zaolzie in October 1938, the demands of Hitler, the
// broken agreement and the last days of peace in 1939), four pages of news from the world, the card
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
  // 1 the trade and arbitration agreements, 2 the cooperation of the staffs, 3 a defensive alliance; `moscow`: 1 the non-aggression pact;
  // `berlin` is not used yet.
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
    hitler_demands: Object.freeze([T(1939, 1), T(1939, 1)]), hitler_breaks: Object.freeze([T(1939, 5), T(1939, 5)]), last_days: Object.freeze([T(1939, 8), T(1939, 8)])});
  // Z — 2.28: the chapter in which an event may come; the others belong to chapter I.
  const EVENT_CHAPTER = Object.freeze({prague_staffs: 2, lithuania: 2,
    moscow_pact: 3, prague_friendship: 3, berlin_declaration: 3, minorities_treaty: 3, eastern_pact: 3,
    hitler_chancellor: 3, rhineland: 4, french_loan: 4, spain_aid: 4, spain_arms: 4, anschluss: 4, kowno: 4, sudetes: 4, zaolzie: 4,
    hitler_demands: 4, hitler_breaks: 4, last_days: 4});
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
    Object.freeze({from: WINDOWS.sudetes[0], event: 'sudetes', set: Object.freeze({})}),
    Object.freeze({from: WINDOWS.zaolzie[0], event: 'zaolzie', set: Object.freeze({west: 20, zaolzie: 'taken'})}),
    Object.freeze({from: WINDOWS.hitler_demands[0], event: 'hitler_demands', set: Object.freeze({demands: 'secret'})}),
    Object.freeze({from: T(1939, 3), event: 'spring_1939', set: Object.freeze({west: 40, army: 36})}),
    Object.freeze({from: WINDOWS.hitler_breaks[0], event: 'hitler_breaks', set: Object.freeze({west: 35})}),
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
  const leads = S => inCabinet(S) && S.cabinet.party === 'pps';
  const partner = S => inCabinet(S) && !leads(S);
  // Whose relation is „the relation with the premier”: his party, or a non-party premier himself (as convinceChance of PolishGovernment).
  function premierActor(S) {
    if (!cabinetActive(S)) return null;
    return S.cabinet.sanacja ? projects.governmentActor(S) : S.cabinet.party || S.cabinet.pm;
  }

  // ---- Common steps of the answers --------------------------------------------------------------------------------------

  const chapterRuns = (Q, number) => !!Q && !!Q.S && !!Q.S.chapter && !!Q.polish_politics_rules && Q.S.chapter.status !== 'ended' && rules.chapterNumber(Q.S) === number;
  const eventOpen = (Q, id) => chapterRuns(Q, EVENT_CHAPTER[id] || 1) && Q.time >= WINDOWS[id][0] && Q.time <= WINDOWS[id][1] && !(Q.S.foreign && Q.S.foreign.done[id]);
  const cash = (S, cost) => projects.partyCashStatus(S, cost);
  function pay(S, cost) {
    S.party_orgs.cash = Math.max(0, Math.round((S.party_orgs.cash - cost) * 1e6) / 1e6);
  }
  const moveVoters = (Q, national) => {
    if (!electorate.hasCells(Q.S)) return;
    electorate.shiftPps(Q.S, cell => cell.identity_id === 'polish', national);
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
    return actor === 'pilsudski' ? 'pilsudski' : S.cabinet.sanacja ? 'sanacja' : 'party';
  }
  function persuadeChance(S) {
    const actor = premierActor(S);
    return clip(hasRelation(S, actor) ? S.actors.relations[actor] : 50, 10, 90) / 100;
  }
  // A cabinet before which PPS once backed down does not take its threats seriously (pps_threat_discounted of PolishGovernment).
  // The sanacja may rule without a majority of the Sejm, so a majority without PPS does not close the threat before its cabinet.
  const sanacjaCabinet = S => !!S.cabinet && !!S.cabinet.sanacja;
  const threatStatus = S => (!sanacjaCabinet(S) && government.majorityWithoutPPS(S) ?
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
  const threatChance = Q => (sanacjaCabinet(Q.S) ? security.resistChance(Q) : 1);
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
      pilsudski: L('The better our relations with Piłsudski, the greater the chance that the premier agrees.', 'Im lepsze nasze stosunki z Piłsudskim, tym większa szansa, że premier się zgodzi.'),
      sanacja: L('The better our relations with the sanacja, the greater the chance that the premier agrees.', 'Im lepsze nasze stosunki z sanacją, tym większa szansa, że premier się zgodzi.'),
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
    Q.pl_fr_threat_after = Q.pl_fr_threat_sure ? '' : threatAfter(kind);
  }
  // What the threat does, whole sentences with their own punctuation.
  function threatLine(Q, kind) {
    if (!sanacjaCabinet(Q.S)) {
      return L('The cabinet has no majority without us, so the premier will give way', 'Rząd nie ma bez nas większości, więc premier ustąpi') + Q.pl_fr_threat_cost;
    }
    if (threatChance(Q) >= 1) {
      return {
        pilsudski: L('Piłsudski needs our votes, so he will give way, but he will hold it against us (−3).', 'Piłsudski potrzebuje naszych głosów, więc ustąpi, ale będzie miał nam to za złe (−3).'),
        sanacja: L('The sanacja needs our votes, so it will give way, but it will hold it against us (−3).', 'Sanacja potrzebuje naszych głosów, więc ustąpi, ale będzie miała nam to za złe (−3).'),
        none: L('The sanacja needs our votes, so it will give way.', 'Sanacja potrzebuje naszych głosów, więc ustąpi.'),
      }[kind];
    }
    return L('The stronger our unions and the Milicja, the greater the chance that the premier gives way.',
      'Im silniejsze nasze związki i Milicja, tym większa szansa, że premier ustąpi.');
  }
  // The second sentence while an open threat may fail: the relation and the price of a failure. Never empty.
  function threatAfter(kind) {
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
    Q.pl_fr_act_coalition = Q.pl_fr_border >= 3 ? government.reformObjectionText(Q, KRESY + '.self_government') : '';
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
    Q.pl_fr_corps_coalition = government.reformObjectionText(Q, KRESY + '.border');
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
        'Granica zostaje pod opieką policji. Napady na miasteczka i pociągi trwają, endecja zarzuca rządowi bezczynność, a w wojsku mówi się o słabości rządów sejmowych.');
    });
  }

  // ---- Beneš in Warsaw, April 1925 --------------------------------------------------------------------------------------------
  // H: the trade agreement and the arbitration treaty with Czechoslovakia of April 1925. P: the offer of an alliance and its chance.
  const BENES = Object.freeze({output: 0.1, months: 6, cost: 1, chance: 0.10, army: 2, voters: 0.3, blocked_until: T(1927, 4)});
  const benesDue = Q => eventOpen(Q, 'benes') && inCabinet(Q.S);
  function benesStatus(Q, choice) {
    if ((leads(Q.S) ? ['sign', 'alliance', 'demand'] : PARTNER_CHOICES).indexOf(choice) < 0) return no(L('Unknown answer.', 'Nieznana odpowiedź.'));
    if (choice === 'alliance') return cash(Q.S, BENES.cost);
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
        pay(Q.S, BENES.cost);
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
          'Polska odmawia podpisu. W kraju rząd zbiera pochwały, ale w Paryżu i Londynie mówi się, że Warszawa przeszkadza w pojednaniu z Niemcami, a zagraniczne banki wstrzymują kredyt.'),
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
  const lithuaniaStatus = (Q, choice) => (choice === 'offer' ? cash(Q.S, LITHUANIA.cost) : choice === 'nothing' ? OK :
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
      pay(S, LITHUANIA.cost);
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
    criticise: Object.freeze({lewica: -3, lsi: 3, camp: -3}), silent: Object.freeze({lewica: 3})});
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
  // The second part of the option „Skrytykuj umowę w Sejmie”: only what really changes.
  function criticiseLine(S) {
    const camp = governingCamp(S), left = leftHere(S);
    const name = sanacjaCabinet(S) ? L('with the sanacja', 'z sanacją') : camp === 'zln' ? L('with the National Democrats', 'z endecją') : L('with the premier’s party', 'z partią premiera');
    const first = left ? L('The discontent of the Left of PPS falls (−3) and the International appreciates it', 'Niezadowolenie Lewicy PPS spada (−3) i Międzynarodówka to docenia') :
      L('The International appreciates it', 'Międzynarodówka to docenia');
    return first + (camp ? L(', but our relations ' + name + ' worsen (−3).', ', ale stosunki ' + name + ' się pogarszają (−3).') : '.');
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
      const cabinetSigns = () => {
        cabinetSignsWithBerlin(S, F, t, cause);
        return L('The cabinet signs with Germany a declaration on the non-use of force for ten years. Germany lifts the duties and bans of the customs war, and Paris receives the news badly.',
          'Rząd podpisuje z Niemcami deklarację o niestosowaniu przemocy na dziesięć lat. Niemcy znoszą cła i zakazy z czasów wojny celnej, a Paryż przyjmuje tę wiadomość źle.');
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
      if (choice === 'silent') return L('The club of PPS does not speak on the agreement. The declaration comes into force.', 'Klub PPS nie zabiera głosu w sprawie umowy. Deklaracja wchodzi w życie.');
      security.lsiChange(Q, spec.lsi, cause);
      relate(Q, governingCamp(S), spec.camp, cause);
      return L('Our deputy says from the rostrum of the Sejm that the agreement weakens the alliance with France, and that Hitler will break it as soon as it suits him. The cabinet does not change its mind, and the declaration comes into force.',
        'Nasz poseł mówi z trybuny Sejmu, że umowa osłabia sojusz z Francją, a Hitler zerwie ją, kiedy tylko będzie mu wygodnie. Rząd nie zmienia zdania i deklaracja wchodzi w życie.');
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
      centreHere(S) ? L('Our relations with the Church do not suffer, and the discontent of the Centre of PPS falls (−2).', 'Stosunki z Kościołem się nie psują i niezadowolenie Centrum PPS spada (−2).') :
        L('Our relations with the Church do not suffer.', 'Stosunki z Kościołem się nie psują.'),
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
  const kownoStatus = (Q, choice) => (choice === 'talks' && leads(Q.S) ? cash(Q.S, KOWNO.talks.cost) :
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
      L('Cost: 1 resource. Lithuania fears Germany too and may agree to relations without being forced, but it does not have to.',
        'Koszt: 1 jednostka środków. Litwa boi się także Niemiec i może zgodzić się na stosunki bez przymusu, ale nie musi.'),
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
        pay(Q.S, e.cost);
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
    return status.available && choice === 'talks' ? cash(Q.S, ZAOLZIE.talks.cost) : status;
  }
  const zaolzieChance = F => clip(ZAOLZIE.talks.chance + ZAOLZIE.talks.prague * F.prague + (F.prague_friendship ? ZAOLZIE.talks.friendship : 0), 0.05, 0.95);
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
      deliveriesWait(F) && L('France will also stop the deliveries of arms from the loan.', 'Francja wstrzyma też dostawy broni z pożyczki.')]);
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
        pay(S, e.cost);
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
      return L('Prague accepts the ultimatum, and the army enters Zaolzie, greeted by crowds. Paris and London say that Poland has divided Czechoslovakia together with Hitler.',
        'Praga przyjmuje ultimatum i wojsko wkracza na Zaolzie, witane przez tłumy. Paryż i Londyn mówią, że Polska podzieliła Czechosłowację razem z Hitlerem.') + stopped;
    });
  }

  // ---- Hitler's demands, January 1939 (chapter IV) --------------------------------------------------------------------------------------------------
  // Z — 2.30. H: the demands on Danzig and the motorway of X 1938, XI 1938 and I 1939, kept secret by the cabinet. P: the choices and the effects.
  const DEMANDS = Object.freeze({west: 5, output: -0.1, months: 6, reveal: Object.freeze({credibility: 5, premier: -10})});
  const demandsDue = Q => lateDue(Q, 'hitler_demands') && inCabinet(Q.S);
  const demandsStatus = (Q, choice) => openStatus(Q, leads(Q.S) ? ['tell', 'secret'] : ['keep', 'persuade', 'reveal'], choice);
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
  // `pl_fr_demands`: 1 our premier decides, 2 another premier does; `pl_fr_signed`: the declaration of 1934 stands.
  function demandsView(Q) {
    Q.pl_fr_demands = leads(Q.S) ? 1 : 2;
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
    if (sanacjaCabinet(Q.S)) security.setPpsMode(Q, 'opposition');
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
      if (choice === 'keep') return cabinetHides();
      if (choice === 'persuade') return pressPremier(Q, 'hitler_demands', choice, record, cause, cabinetTells, cabinetHides);
      if (choice === 'secret') {
        F.demands = 'secret';
        F.demands_ours = true;
        return L('The cabinet rejects Hitler’s demands and tells nobody of them.', 'Rząd odrzuca żądania Hitlera i nikomu o nich nie mówi.');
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
        (needs ? L(' The premier is furious, but he cannot govern without our votes.', ' Premier jest wściekły, ale bez naszych głosów nie może rządzić.') :
          L(' The premier removes our ministers from the cabinet.', ' Premier usuwa naszych ministrów z rządu.'));
    });
  }

  // ---- Hitler breaks the agreement, May 1939 (chapter IV) --------------------------------------------------------------------------------------------
  // Z — 2.30. H: the speech of Hitler of 28 IV 1939 and the answer of the Sejm of 5 V 1939. P: what returns from the earlier answers of PPS.
  const BREAKS = Object.freeze({west: -5, right: 3, credibility: 3});
  const breaksDue = Q => lateDue(Q, 'hitler_breaks');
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
        'W marcu Hitler zajął resztę Czech. Jesienią PPS mówiła, czym skończy się rozbiór sąsiada: nasza wiarygodność rośnie (+3).'));
    }
    const first = ours ? L('Hitler also announced that he had demanded Danzig from us several months ago. London asks why we hid it, and the agitation of the right rises (+3).',
      'Hitler ogłosił też, że Gdańska żądał od nas już kilka miesięcy temu. Londyn pyta, dlaczego to ukryliśmy, a wzburzenie prawicy wzrasta (+3).') :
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

  // ---- The last days of peace, August 1939 (chapter IV) ------------------------------------------------------------------------------------------------
  // Z — 2.30. H: the pact of 23 VIII 1939 and the mobilisation announced on 29 VIII, called off and announced again on 30 VIII. P: the effects.
  const LAST = Object.freeze({army: 4, west: -4});
  const lastDue = Q => lateDue(Q, 'last_days');
  const lastStatus = (Q, choice) => openStatus(Q, leads(Q.S) ? ['mobilise', 'wait'] : ['seen'], choice);
  // `pl_fr_last`: 1 our premier decides, 2 the page only informs; `pl_fr_last_out`: PPS has no ministers.
  function lastView(Q) {
    Q.pl_fr_last = leads(Q.S) ? 1 : 2;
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
  const SPRING = Object.freeze({at: PRAGUE_FALLS, west: 20, army: 5});
  function settleSpring(Q, F, t, note, quiet) {
    if (t < SPRING.at || F.done.spring_1939) return;
    const news = id => { if (t === SPRING.at) note(id); };
    news('prague_taken');
    if (F.zaolzie === 'lost') news('zaolzie_german');
    if (!quiet) {
      change(F, t, 'west', SPRING.west, 'foreign:guarantee');
      news('guarantee');
      change(F, t, 'army', SPRING.army, 'foreign:air_loan');
      news(leads(Q.S) ? 'air_loan_ours' : 'air_loan');
    }
    F.done.spring_1939 = {t: t, choice: quiet ? 'none' : 'cabinet'};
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
    return P.alliance + offer + (F.prague_plan ? P.plan : 0) + (F.prague_friendship ? P.friendship : 0) + P.threat.filter(e => t >= e[0]).reduce((n, e) => n + e[1], 0);
  }
  function pragueStatus(Q, F) {
    if (Q.time < CARD.prague.from) return no(L('The talks with Prague will begin in 1925.', 'Rozmowy z Pragą zaczną się w 1925 roku.'));
    if (F.prague >= 3) return no(L('The alliance with Czechoslovakia is already concluded.', 'Sojusz z Czechosłowacją jest już zawarty.'));
    // Z — 2.30: after the occupation of Prague in March 1939 there is nobody to talk to; after an ultimatum over Zaolzie Prague does not talk.
    if (Q.time >= PRAGUE_FALLS) return no(L('Czechoslovakia is no more: the Germans rule in Prague.', 'Czechosłowacji już nie ma: w Pradze rządzą Niemcy.'));
    if (F.zaolzie === 'taken') return no(L('After the ultimatum over Zaolzie Prague does not want to talk with us.', 'Po ultimatum w sprawie Zaolzia Praga nie chce z nami rozmawiać.'));
    if (F.prague_blocked_until !== null && Q.time < F.prague_blocked_until) {
      return no(L('After the dispute over Zaolzie Prague does not want to talk for now.', 'Po sporze o Zaolzie Praga nie chce na razie rozmawiać.'));
    }
    return cash(Q.S, CARD.prague.cost);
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
      return cash(S, CARD.moscow.cost);
    }
    if (option === 'trade') return cash(S, CARD.trade.cost);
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
    const spec = CARD[option];
    if (spec.cost) pay(S, spec.cost);
    let text;
    if (option === 'france') {
      economy.changePool(S, -spec.budget, t, cause, 'Purchases of arms in France', 'Zakupy broni we Francji');
      change(F, t, 'west', spec.west, cause);
      government.changeRelation(Q, 'zln', spec.zln, cause);
      text = L('The staffs of Poland and France return to their talks, and the army orders arms in French factories. Paris counts on Poland with more confidence.',
        'Sztaby Polski i Francji wracają do rozmów, a wojsko zamawia broń we francuskich zakładach. Paryż pewniej liczy się z Polską.');
    } else if (option === 'prague') {
      text = pragueTalk(Q, F, spec, cause);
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
  function pragueTalk(Q, F, spec, cause) {
    const S = Q.S, t = Q.time, step = F.prague + 1, chance = pragueChance(F, t);
    if (chance < 1 && rules.roll(S, 'foreign:prague:' + step + ':t' + t) >= chance) {
      return step === 2 ? L('Prague puts off the talks of the staffs: Beneš does not want to irritate Germany.', 'Praga odkłada rozmowy sztabów: Beneš nie chce drażnić Niemiec.') :
        L('Prague refuses an alliance: Beneš prefers not to bind himself to Poland against Germany.', 'Praga odmawia sojuszu: Beneš woli nie wiązać się z Polską przeciw Niemcom.');
    }
    change(F, t, 'prague', 1, cause);
    if (step === 1) return L('Poland and Czechoslovakia sign a trade agreement and an arbitration treaty.', 'Polska i Czechosłowacja podpisują umowę handlową i traktat arbitrażowy.');
    if (step === 2) {
      change(F, t, 'army', spec.staffs_army, cause);
      return L('The staffs of both armies begin to exchange information about the German army, and the army orders arms in Czechoslovak factories.',
        'Sztaby obu armii zaczynają wymieniać wiadomości o armii niemieckiej, a wojsko zamawia broń w czechosłowackich zakładach.');
    }
    change(F, t, 'west', spec.alliance_west, cause);
    change(F, t, 'army', spec.alliance_army, cause);
    return L('Poland and Czechoslovakia conclude a defensive alliance: an attack by Germany on one of the states means war with both.',
      'Polska i Czechosłowacja zawierają sojusz obronny: napaść Niemiec na jedno z państw oznacza wojnę z oboma.');
  }

  // ---- The month ---------------------------------------------------------------------------------------------------------------------

  // What the cabinet does without PPS at the settlement of its month: the corps of August 1924, the agreements with Prague of April 1925
  // and, in chapter II, the cooperation of the intelligence services of April 1927 and the League of Nations on Lithuania in December 1927.
  // Z — 2.29: in chapter III the pact with Moscow, the evasive answer to Prague, the declaration with Germany, the refusal of the control of the
  // League and of the eastern pact; nothing of it during a civil war or under a government of a won revolution (quietAbroad).
  // The news is written only in that very month. A border that PPS strengthened itself (the card „Kresy i mniejszości”) is the same corps.
  function settleMonth(Q, settlement) {
    const S = Q.S;
    if (!S || !settlement) return null;
    const t = settlement.t, F = state(S, t);
    const note = id => {
      if (F.notes_t !== t) { F.notes = []; F.notes_t = t; }
      F.notes.push(id);
    };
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
    course('berlin_declaration', 'declaration', true, cause => cabinetSignsWithBerlin(S, F, t, cause));
    course('minorities_treaty', 'minorities', true, cause => change(F, t, 'west', MINORITIES.west, cause));
    course('eastern_pact', 'eastern', true, cause => change(F, t, 'west', EASTERN.refuse_west, cause));
    // Z — 2.30: chapter IV in the order of the dates. A page of news that was not read in its month comes in the next one and then closes.
    for (const id of WORLD_PAGES) if (t >= WINDOWS[id][1] && !F.done[id]) F.done[id] = {t: t, choice: 'none'};
    course('french_loan', 'loan', true, cause => { change(F, t, 'west', LOAN.west, cause); change(F, t, 'army', LOAN.cabinet_army, cause); });
    course('spain_aid', null, false, null);
    course('spain_arms', null, !leads(S), cause => change(F, t, 'army', ARMS.quiet.army, cause));
    course('kowno', 'kowno', !F.lithuania_open, cause => ultimatumToLithuania(F, t, cause));
    course('zaolzie', 'zaolzie', true, cause => takeZaolzie(F, t, cause));
    settleDelayed(Q, F, t, note);
    course('hitler_demands', null, true, () => { F.demands = 'secret'; });
    settleSpring(Q, F, t, note, quiet);
    course('hitler_breaks', null, true, cause => whatReturns(Q, F, true, cause));
    course('last_days', null, true, null);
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
      'Rząd rozpisał Pożyczkę Obrony Przeciwlotniczej, a związki wezwały robotników do wpłat.']});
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
    LAST: LAST, lastDue: lastDue, lastStatus: lastStatus, lastView: lastView, lastChoose: lastChoose,
    SPRING: SPRING,
    CARD: CARD, CARD_REST: CARD_REST, cardAvailable: cardAvailable, optionStatus: optionStatus, cardView: cardView, chooseOption: chooseOption,
    pragueChance: pragueChance,
    settleMonth: settleMonth,
    notice: notice,
  });
}));
