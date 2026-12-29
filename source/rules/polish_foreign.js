// Polish foreign policy (Z — 2.27): the hidden state of the relations of Poland with its neighbours and with the West, the four events
// of chapter I (the recognition of the eastern border in 1923, the raid on Stołpce in 1924, Beneš in Warsaw and Locarno in 1925), the
// two events of chapter II (Z — 2.28: the officers from Prague in April 1927 and the dispute with Lithuania in December 1927), the card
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
    prague_staffs: Object.freeze([T(1927, 4), T(1927, 4)]), lithuania: Object.freeze([T(1927, 12), T(1927, 12)])});
  // Z — 2.28: the chapter in which an event may come; the others belong to chapter I.
  const EVENT_CHAPTER = Object.freeze({prague_staffs: 2, lithuania: 2});
  // The historical course for a game that meets this module later (an older save): what each date has already settled. Its event is marked
  // as done, so that it does not come again with the same effect. Later releases extend the list.
  const HISTORICAL_COURSE = Object.freeze([
    Object.freeze({from: WINDOWS.border_1923[0], event: 'border_1923', set: Object.freeze({west: 55})}),
    Object.freeze({from: WINDOWS.stolpce[0], event: 'stolpce', set: Object.freeze({army: 23, kop: true})}),
    Object.freeze({from: WINDOWS.benes[0], event: 'benes', set: Object.freeze({prague: 1})}),
    Object.freeze({from: WINDOWS.locarno[0], event: 'locarno', set: Object.freeze({west: 45})}),
    Object.freeze({from: WINDOWS.prague_staffs[0], event: 'prague_staffs', set: Object.freeze({prague: 2, army: 25})}),
    Object.freeze({from: WINDOWS.lithuania[0], event: 'lithuania', set: Object.freeze({})}),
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
      S.foreign = applyHistoricalCourse(Object.assign({}, START, {moscow_talks: 0, prague_offer: false, prague_plan: false, prague_blocked_until: null, kop: false,
        lithuania_open: false,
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
      // The same recipients and field as the trust of the project border_protection (settleRewards of polish_party.js), at once.
      if (electorate.hasCells(S)) {
        electorate.changeCells(S, electorate.filterOfList(projects.PROJECT_TYPES.border_protection.beneficiaries), {trust_pps: BORDER.trust});
        electorate.writeClassMirrors(Q);
      }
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
  // Piłsudski minds a joint plan only when the cabinet is not his: in his own one it is his decision.
  const pilsudskiMindsPlan = Q => pilsudskiCounts(Q) && !Q.S.cabinet.sanacja && premierActor(Q.S) !== 'pilsudski';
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
    Q.pl_fr_plan_pils = pilsudskiMindsPlan(Q) ? 1 : 0;
    partnerView(Q, staffsStatus);
    Q.pl_fr_result = '';
  }
  function intelligenceWithPrague(F, t, cause) {
    change(F, t, 'prague', 1, cause);
    change(F, t, 'army', CARD.prague.staffs_army, cause);
  }
  function planWithPrague(Q, F, cause) {
    const t = Q.time, minds = pilsudskiMindsPlan(Q);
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

  // ---- The card „Sprawy zagraniczne” -------------------------------------------------------------------------------------------------
  // Z — 2.27 (P): a permanent card of the Government deck while the premier is ours; one matter in twelve months, with the month's action, and
  // every decision builds reformism as on the ministry cards.
  const CARD_REST = 12;
  const CARD = Object.freeze({
    france: Object.freeze({budget: 1, west: 5, zln: 2}),
    prague: Object.freeze({cost: 1, from: T(1925, 4), staffs: 0.50, alliance: 0.10, offer: 0.15, plan: 0.15, staffs_army: 2, alliance_west: 5, alliance_army: 3,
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
    return P.alliance + offer + (F.prague_plan ? P.plan : 0) + P.threat.filter(e => t >= e[0]).reduce((n, e) => n + e[1], 0);
  }
  function pragueStatus(Q, F) {
    if (Q.time < CARD.prague.from) return no(L('The talks with Prague will begin in 1925.', 'Rozmowy z Pragą zaczną się w 1925 roku.'));
    if (F.prague >= 3) return no(L('The alliance with Czechoslovakia is already concluded.', 'Sojusz z Czechosłowacją jest już zawarty.'));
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
  function descriptionText(t) {
    const hitler = t >= T(1933, 1);
    const first = hitler ? L('Poland lies between Germany, ruled by Hitler, and the Soviet Union.', 'Polska leży między Niemcami, w których rządzi Hitler, a Związkiem Sowieckim.') :
      t >= T(1925, 10) ? L('Poland lies between Germany, which at Locarno recognised its border with France but not with us, and the Soviet Union.',
        'Polska leży między Niemcami, które w Locarno uznały swoją granicę z Francją, ale nie z nami, a Związkiem Sowieckim.') :
      L('Poland lies between Germany, which has not accepted the new border, and Soviet Russia, with which it has only just ended a war.',
        'Polska leży między Niemcami, które nie pogodziły się z nową granicą, a Rosją Sowiecką, z którą dopiero co skończyła wojnę.');
    return first + ' ' + L('It has two alliances: with France in case of a war with Germany and with Romania in case of a war with Russia.',
      'Ma dwa sojusze: z Francją na wypadek wojny z Niemcami i z Rumunią na wypadek wojny z Rosją.') + ' ' +
      (hitler ? L('We are divided from Czechoslovakia by the dispute over Zaolzie, and from Lithuania by the dispute over Wilno.',
        'Z Czechosłowacją dzieli nas spór o Zaolzie, a z Litwą spór o Wilno.') :
        L('We are divided from Czechoslovakia by the dispute over Zaolzie, and from Lithuania by the dispute over Wilno, because of which the two states have no diplomatic relations.',
          'Z Czechosłowacją dzieli nas spór o Zaolzie, a z Litwą spór o Wilno, przez który oba państwa nie utrzymują stosunków dyplomatycznych.')) + ' ' +
      L('In a year the cabinet can take up one of these matters.', 'W ciągu roku rząd może zająć się jedną z tych spraw.');
  }
  function cardView(Q) {
    const S = Q.S, F = state(S, Q.time), opponent = moscowOpponent(Q);
    Q.pl_gc_ministry = projects.ministryLine(Q, 'polish_gov_foreign');
    Q.pl_gc_budget = projects.budgetLine(S);
    Q.pl_fr_text = descriptionText(Q.time);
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
      'Liga Narodów ogłosiła, że wojny między Polską a Litwą nie ma. Granica pozostaje zamknięta.']});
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
    CARD: CARD, CARD_REST: CARD_REST, cardAvailable: cardAvailable, optionStatus: optionStatus, cardView: cardView, chooseOption: chooseOption,
    pragueChance: pragueChance,
    settleMonth: settleMonth,
    notice: notice,
  });
}));
