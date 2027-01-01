// Polish chapter government: actors and relations, offer evaluation, cabinets and portfolios,
// agreements and the government-support card (docs/POLISH_IMPLEMENTATION_PLAN.md, stage 3;
// technical reference 8.1–8.9, 9.1–9.4, 9.8, 17.4, 20.1.1). Stage 4 gives the programme points of
// agreements concrete projects and dates, and adds the currency and credit crises to majorCrisis.
//
// Plain JavaScript without dependencies, like polish_rules.js and polish_institutions.js, whose
// clock, rolls, clubs and ballots it uses, and like polish_economy.js, whose crises it reads. `npm run
// build` copies it to out/html/; the page loads it after polish_economy.js as `window.PolishGovernment`,
// and Node tests load it with
// require(). Numbers marked P in the reference are taken as written; profiles of actors,
// configurations and candidates are the approved test profiles (P), not historical positions.
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./polish_rules.js'), require('./polish_institutions.js'), require('./polish_economy.js'));
  } else {
    root.PolishGovernment = factory(root.PolishRules, root.PolishInstitutions, root.PolishEconomy);
  }
}(typeof self !== 'undefined' ? self : this, function (rules, institutions, economy) {
  'use strict';

  if (!rules || !institutions || !economy) throw new Error('PolishGovernment needs polish_rules.js, polish_institutions.js and polish_economy.js first');

  const copy = value => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
  const clip = (value, low, high) => Math.max(low, Math.min(high, value));
  const compareId = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  // Polish version (decision 2A): the texts of this module are written in both languages and L picks the current one.
  const L = rules.L;

  // ---- Actors and their test profiles (8.1, 8.6, 5.5) ---------------------------------------------

  const ACTOR_PROFILE_ID = 'actor_profiles_v2';
  const TOPICS = Object.freeze(['land', 'fiscal', 'institution', 'army', 'church', 'autonomy']);

  // Synthetic P profiles of 8.6: positions −2..2 per topic (unlisted topics 0), hard red lines and
  // preferred portfolios. They are test data, not the historical positions of these parties, except the topic
  // autonomy (the autonomy of the Slavic minorities: −2 polonisation, 0 cultural rights, +1 territorial autonomy,
  // +2 federation). Stage 8 (8f, actor_profiles_v2) dates it for 1922–1926 from HISTORICAL_SOURCES.md: PPS +1 (its
  // autonomy bills of 1921 and 1925), Wyzwolenie +1 (declared, without a bill), Piast and PSChD −1 (the Lanckorona
  // pact of 1923), NPR 0 (cultural autonomy), ZLN −2 (cultural autonomy only, assimilation), the other minorities +1;
  // the Jewish representation and the KPP stay 0 (no data on the autonomy of the Slavic lands).
  const ACTOR_PROFILES = Object.freeze({
    pps: {name: 'PPS', ideals: {land: 1, fiscal: 2, institution: 2, army: 0, autonomy: 1}, red_lines: [], preferred_portfolios: ['labor']},
    psl_wyzwolenie: {name: 'PSL Wyzwolenie', ideals: {land: 1, fiscal: 2, institution: 2, army: 1, autonomy: 1},
      red_lines: ['discriminatory_land_access', 'end_parliamentary_control'], preferred_portfolios: ['agriculture', 'interior']},
    psl_piast: {name: 'PSL Piast', ideals: {land: 0, fiscal: 0, institution: 0, army: 0, autonomy: -1},
      red_lines: ['land_confiscation', 'smallholder_burden'], preferred_portfolios: ['agriculture']},
    npr: {name: 'NPR', ideals: {land: 0, fiscal: 0, institution: 0, army: 0},
      red_lines: ['violent_takeover', 'religious_confrontation', 'end_union_autonomy'], preferred_portfolios: ['labor']},
    pschd: {name: 'PSChD', ideals: {land: -1, fiscal: -1, institution: -1, army: 0, autonomy: -1},
      red_lines: ['religious_confrontation', 'land_confiscation'], preferred_portfolios: ['education', 'justice']},
    zln: {name: 'ZLN', ideals: {land: -1, fiscal: -1, institution: -1, army: 1, autonomy: -2},
      red_lines: ['territorial_autonomy', 'communists_in_cabinet'], preferred_portfolios: ['education', 'finance']},
    kpp: {name: 'KPP', ideals: {land: 2, fiscal: 2, institution: 2, army: 0},
      red_lines: ['give_up_own_organisation'], preferred_portfolios: []},
    jewish_rep: {name: 'Jewish representation', ideals: {land: 0, fiscal: 0, institution: 2, army: 0},
      red_lines: ['legal_discrimination', 'equating_with_bund'], preferred_portfolios: [], minority: true},
    other_minorities_rep: {name: 'Other national minorities', ideals: {land: 1, fiscal: 0, institution: 2, army: 0, autonomy: 1},
      red_lines: ['legal_discrimination', 'breaking_signed_land_agreement'], preferred_portfolios: [], minority: true},
    // Z — 1.51 (decision D1B): the Non-party Bloc of Cooperation with the Government, founded in chapter II on the path of Sanacja; it votes
    // with the cabinet of the camp of Piłsudski and for a strong executive (P).
    bbwr: {name: 'BBWR', ideals: {land: 0, fiscal: 0, institution: -2, army: 1, autonomy: -1}, red_lines: ['communists_in_cabinet'], preferred_portfolios: []},
    // Z — 1.52 (E1A): the club of the Piłsudczycy who left PPS; it votes with the camp of Piłsudski and keeps a care for labour (P).
    pps_dfr: {name: 'PPS – dawna Frakcja Rewolucyjna', ideals: {land: 0, fiscal: 1, institution: -1, army: 1, autonomy: 0}, red_lines: ['communists_in_cabinet'],
      preferred_portfolios: ['labor']},
  });

  // Partners PPS can talk to, with the field that inherited scenes read as a mirror.
  const PARTNERS = Object.freeze(['psl_wyzwolenie', 'psl_piast', 'npr', 'pschd', 'zln', 'kpp', 'jewish_rep', 'other_minorities_rep']);
  const PARTNER_PARTY = Object.freeze({psl_wyzwolenie: 'psl_wyzwolenie', psl_piast: 'psl_piast', npr: 'npr', pschd: 'pschd',
    zln: 'zln', kpp: 'kpp', jewish_rep: 'minorities_bloc', other_minorities_rep: 'minorities_bloc'});
  const MIRRORED = Object.freeze(['psl_wyzwolenie', 'psl_piast', 'npr', 'pschd', 'zln', 'kpp', 'minorities_bloc']);

  // Relations between other actors, for their own offers (8.6); unlisted pairs are neutral 50.
  const PAIR_RELATIONS = Object.freeze({'psl_piast|psl_wyzwolenie': 50, 'psl_piast|pschd': 60, 'psl_piast|zln': 60, 'pschd|zln': 70});

  function pairRelation(a, b) {
    if (a === b) return 100;
    const key = [a, b].sort().join('|');
    return Object.prototype.hasOwnProperty.call(PAIR_RELATIONS, key) ? PAIR_RELATIONS[key] : 50;
  }

  // ---- Relations: one owner, mirrors for inherited scenes (8.1, 5.5; decision 2 of stage 3) --------

  function createActorsState(Q) {
    const relations = {};
    for (const id of PARTNERS) {
      const party = PARTNER_PARTY[id];
      // 5.5: both minority representations start from 50; the others from the opening fields.
      relations[id] = PARTNER_PARTY[id] === 'minorities_bloc' ? 50 : clip(Number(Q[party + '_relation']) || 0, 0, 100);
    }
    return {
      profile_id: ACTOR_PROFILE_ID,
      relations: relations,
      relation_base: Object.assign({}, relations),
      mirror_base: {},
      pps: {credibility: 50, applied: []},
      kpp_channel: {contact_open: false, opened_at: null},
    };
  }

  // The inherited field of the minority bloc is only the seat-weighted average of the two
  // representations (by Sejm seats; 1/3 and 2/3 without seats), never a third author (5.5).
  function minorityBlocRelation(S) {
    const seats = {jewish_rep: 0, other_minorities_rep: 0};
    for (const club of S.parliament.clubs) if (Object.prototype.hasOwnProperty.call(seats, club.id)) seats[club.id] = club.seats;
    const total = seats.jewish_rep + seats.other_minorities_rep;
    const wJ = total > 0 ? seats.jewish_rep / total : 1 / 3;
    const wO = total > 0 ? seats.other_minorities_rep / total : 2 / 3;
    return wJ * S.actors.relations.jewish_rep + wO * S.actors.relations.other_minorities_rep;
  }

  function writeRelationMirrors(Q) {
    const S = Q.S;
    for (const party of MIRRORED) {
      const value = party === 'minorities_bloc' ? minorityBlocRelation(S) : S.actors.relations[party];
      Q[party + '_relation'] = value;
      S.actors.mirror_base[party] = value;
    }
    // Z — 1.79: the relation with the Church for the Party tab and the Library (read only; nothing writes it back).
    Q.pl_church_relation = ensureChurch(S);
  }

  // Inherited scenes (advisers and others) still write the mirror fields. Their changes are taken
  // over here, so the relation has one owner and nothing is lost or counted twice.
  function syncRelations(Q) {
    const S = Q.S;
    if (!S || !S.actors) return;
    const base = S.actors.mirror_base;
    const united = slUnited(S), shared = [], labour = spUnited(S), sharedSp = [];
    for (const party of MIRRORED) {
      if (!Object.prototype.hasOwnProperty.call(base, party)) continue;
      const delta = Number(Q[party + '_relation']) - base[party];
      if (!Number.isFinite(delta) || Math.abs(delta) < 1e-9) continue;
      S.history.reasons.push({t: Q.time, kind: 'relation_legacy_write', actor: party, delta: delta});
      // Z — 2.09: with the Stronnictwo Ludowe the writes to its two parties are one change of its relation (slCombine).
      if (united && SL_PAIR[party]) { shared.push(delta); continue; }
      // Z — 2.15 (S1A): so are the writes to the two parties of the Stronnictwo Pracy.
      if (labour && SP_PAIR[party]) { sharedSp.push(delta); continue; }
      const ids = party === 'minorities_bloc' ? ['jewish_rep', 'other_minorities_rep'] : [party];
      for (const id of ids) S.actors.relations[id] = clip(S.actors.relations[id] + delta, 0, 100);
    }
    if (shared.length) {
      const delta = shared.length > 1 ? slCombine(shared[0], shared[1]) : shared[0];
      const value = clip(S.actors.relations.psl_piast + delta, 0, 100);
      S.actors.relations.psl_piast = value;
      S.actors.relations.psl_wyzwolenie = value;
    }
    if (sharedSp.length) {
      const delta = sharedSp.length > 1 ? slCombine(sharedSp[0], sharedSp[1]) : sharedSp[0];
      const value = clip(S.actors.relations.npr + delta, 0, 100);
      S.actors.relations.npr = value;
      S.actors.relations.pschd = value;
    }
    writeRelationMirrors(Q);
  }

  // ---- Z — 2.09 (decision L1A of 26 XII 2026): the Stronnictwo Ludowe has one relation with PPS ------------------------------------------
  // Once PSL „Piast” and PSL „Wyzwolenie” have united (PolishSecurity.peasantsSettle), both relations have the same value, and every change of
  // the relation with one is a change with both. A decision that names both parties (a reaction with the same cause in the same month) counts
  // once, by the larger change when both go the same way, and by their sum when they go opposite ways (P).
  const SL_PAIR = Object.freeze({psl_piast: 'psl_wyzwolenie', psl_wyzwolenie: 'psl_piast'});
  const slUnited = S => !!(S && S.chapter_three && S.chapter_three.peasants && S.chapter_three.peasants.status === 'sl');
  const slCombine = (a, b) => (Math.sign(a) === Math.sign(b) ? (Math.abs(a) >= Math.abs(b) ? a : b) : a + b);
  function slDelta(S, t, reason, delta) {
    return pairDelta(S.chapter_three.peasants, t, reason, delta);
  }
  function pairDelta(p, t, reason, delta) {
    if (!reason) return delta;
    if (!p.applied || p.applied.t !== t) p.applied = {t: t, causes: {}};
    const done = p.applied.causes[reason] || 0;
    let apply = delta;
    if (done && Math.sign(done) === Math.sign(delta)) apply = Math.abs(delta) > Math.abs(done) ? delta - done : 0;
    p.applied.causes[reason] = done + apply;
    return apply;
  }
  // The union: both relations take their average weighted by the seats, and the values the relations drift back to become one.
  function peasantsUnite(Q, value) {
    const S = Q.S, base = relationBase(S);
    syncRelations(Q);
    S.actors.relations.psl_piast = clip(value, 0, 100);
    S.actors.relations.psl_wyzwolenie = clip(value, 0, 100);
    const middle = (base.psl_piast + base.psl_wyzwolenie) / 2;
    base.psl_piast = middle;
    base.psl_wyzwolenie = middle;
    writeRelationMirrors(Q);
    return S.actors.relations.psl_piast;
  }
  // A cabinet or a list names one of the two parties without the other.
  const slSplit = (S, members) => slUnited(S) && members.filter(m => SL_PAIR[m]).length === 1;
  // ---- Z — 2.15 (decision S1A of 27 XII 2026): the Stronnictwo Pracy has one relation with PPS ---------------------------------------------
  // In X 1937 NPR and the Christian Democrats unite with the hallerczycy into the Stronnictwo Pracy (PolishSecurity.allianceMonth), as the peasant
  // parties did into the Stronnictwo Ludowe: one relation, one club on the State tab, one list and a cabinet only with both. The codes stay.
  const SP_PAIR = Object.freeze({npr: 'pschd', pschd: 'npr'});
  const spUnited = S => !!(S && S.chapter_four && S.chapter_four.labour_party && S.chapter_four.labour_party.status === 'sp');
  const spSplit = (S, members) => spUnited(S) && members.filter(m => SP_PAIR[m]).length === 1;
  const SP_CABINET_REASON = () => L('The Labour Party enters a cabinet only as a whole.', 'Stronnictwo Pracy wchodzi do rządu tylko w całości.');
  // The union: both relations take their average weighted by the seats, and the values the relations drift back to become one.
  function labourUnite(Q, value) {
    const S = Q.S, base = relationBase(S);
    syncRelations(Q);
    S.actors.relations.npr = clip(value, 0, 100);
    S.actors.relations.pschd = clip(value, 0, 100);
    const middle = (base.npr + base.pschd) / 2;
    base.npr = middle;
    base.pschd = middle;
    writeRelationMirrors(Q);
    return S.actors.relations.npr;
  }
  // L3A: after „Wyzwolenie” joined PPS it is part of our club until some of its peasants leave PPS again.
  const wyzwolenieInPps = S => { const p = S && S.chapter_three && S.chapter_three.peasants; return !!p && p.status === 'pplp' && !p.restored_at; };
  const IN_PPS_REASON = () => L('PSL “Wyzwolenie” is now part of PPS.', 'PSL „Wyzwolenie” jest teraz częścią PPS.');

  function relation(S, id) {
    const value = S.actors.relations[id];
    // A non-party premier has the neutral relation 50 with every party (decision 3).
    return value === undefined && CANDIDATES[id] && !CANDIDATES[id].party ? 50 : value;
  }

  // The profile an evaluator uses: a party of 8.6, or a non-party premier whose ideals are his own
  // programme, without red lines or portfolio demands (decision 3, P).
  function profileOf(id) {
    if (ACTOR_PROFILES[id]) return ACTOR_PROFILES[id];
    const candidate = CANDIDATES[id];
    if (candidate && !candidate.party) {
      return {name: candidate.name, ideals: candidate.programme || {}, red_lines: [], preferred_portfolios: [], expert: true};
    }
    return null;
  }

  function changeRelation(Q, id, delta, reason) {
    const S = Q.S;
    syncRelations(Q);
    if (id === 'church') ensureChurch(S);
    // Z — 2.41 (A4): nothing changes the relation with Piłsudski after his death; such a change moves the relation with the sanacja.
    if (id === 'pilsudski' && campTalkLate(S)) id = 'bbwr';
    if (!Object.prototype.hasOwnProperty.call(S.actors.relations, id)) throw new Error('changeRelation: unknown actor ' + id);
    if (SL_PAIR[id] && slUnited(S)) {
      // Z — 2.09 (L1A): the Stronnictwo Ludowe has one relation.
      const value = clip(S.actors.relations[id] + slDelta(S, Q.time, reason, delta), 0, 100);
      S.actors.relations[id] = value;
      S.actors.relations[SL_PAIR[id]] = value;
    } else if (SP_PAIR[id] && spUnited(S)) {
      // Z — 2.15 (S1A): the Stronnictwo Pracy has one relation.
      const value = clip(S.actors.relations[id] + pairDelta(S.chapter_four.labour_party, Q.time, reason, delta), 0, 100);
      S.actors.relations[id] = value;
      S.actors.relations[SP_PAIR[id]] = value;
    } else S.actors.relations[id] = clip(S.actors.relations[id] + delta, 0, 100);
    S.history.reasons.push({t: Q.time, kind: 'relation', actor: id, delta: delta, reason: reason || ''});
    writeRelationMirrors(Q);
    const value = S.actors.relations[id];
    // Z — 1.79: the Christian Democrats follow the bishops, so every change of the relation with the Church moves theirs by half.
    const spill = id === 'church' ? churchSpill(delta) : 0;
    if (spill && Object.prototype.hasOwnProperty.call(S.actors.relations, 'pschd')) changeRelation(Q, 'pschd', spill, 'church:' + (reason || ''));
    return value;
  }

  // ---- Z — 1.94 (decision 5A of 13 XII 2026, „ale nie za ostro też”; P): the relations with the parties drift back -----------------
  // Every two months each relation with a party that is more than 10 points from its value of 1922 moves 1 point back towards it.
  // In the last month before a Sejm election the campaign worsens the relations with the parties outside our list (−5) and improves
  // those with our partners on the list (+3), once per election. The Church and Piłsudski are not parties and do not drift.
  const RELATION_DRIFT = Object.freeze({every: 2, band: 10, step: 1, campaign_rival: -5, campaign_partner: 3});
  const DRIFT_EXCLUDED = Object.freeze(['church', 'pilsudski']);
  // The opening values of 1922, for saves made before 1.94.
  const RELATION_BASE_1922 = Object.freeze({psl_wyzwolenie: 65, psl_piast: 45, npr: 50, pschd: 30, zln: 5, kpp: 10, jewish_rep: 50, other_minorities_rep: 50});
  function relationBase(S) {
    if (!S.actors.relation_base) S.actors.relation_base = Object.assign({}, RELATION_BASE_1922);
    return S.actors.relation_base;
  }
  // Z — 2.45 (point 8 of the approved proposal of 1 I 2027; P): a good relation does not fade while we sit in one cabinet with the party, nor for
  // half a year after we improved it, unless something has made it worse meanwhile (the campaign of an election does not count).
  const RELATION_HOLD = 6;
  function relationHeld(S, id, t) {
    const c = S.cabinet;
    if (c && c.pps_mode === 'member' && (c.party === id || (c.partner_ids || []).indexOf(id) >= 0)) return true;
    const log = S.history.reasons;
    let better = false;
    for (let i = log.length - 1; i >= 0 && log[i].t > t - RELATION_HOLD; i--) {
      const r = log[i];
      if (r.kind !== 'relation' || r.actor !== id || String(r.reason || '').indexOf('campaign:') === 0) continue;
      if (r.delta < 0) return false;
      if (r.delta > 0) better = true;
    }
    return better;
  }
  function settleRelations(Q, t) {
    const S = Q.S;
    if (!S || !S.actors || !S.actors.relations) return;
    const base = relationBase(S), R = S.actors.relations;
    syncRelations(Q);
    if (t % RELATION_DRIFT.every === 0) {
      for (const id of Object.keys(R)) {
        if (DRIFT_EXCLUDED.indexOf(id) >= 0 || base[id] === undefined) continue;
        const gap = R[id] - base[id];
        if (Math.abs(gap) > RELATION_DRIFT.band && !(gap > 0 && relationHeld(S, id, t))) R[id] = clip(R[id] - Math.sign(gap) * RELATION_DRIFT.step, 0, 100);
      }
    }
    const next = S.parliament && S.parliament.next_election;
    if (next && next.time - 1 === t && S.actors.campaign_election !== next.id) {
      S.actors.campaign_election = next.id;
      const list = alliancesFor(S, next.id).find(a => a.members.indexOf('pps') >= 0);
      const partners = list ? list.members.filter(m => m !== 'pps') : [];
      for (const id of Object.keys(R)) {
        if (DRIFT_EXCLUDED.indexOf(id) >= 0 || base[id] === undefined) continue;
        const delta = partners.indexOf(id) >= 0 ? RELATION_DRIFT.campaign_partner : RELATION_DRIFT.campaign_rival;
        R[id] = clip(R[id] + delta, 0, 100);
        S.history.reasons.push({t: t, kind: 'relation', actor: id, delta: delta, reason: 'campaign:' + next.id});
      }
    }
    writeRelationMirrors(Q);
  }

  // ---- Z — 1.79 (the user's decisions of 12 XII 2026): the relation of PPS with the Catholic Church -------------------------------
  // P: a scale of 0–100 kept with the relations of the parties (S.actors.relations.church). It starts at 30, as PPS demanded the
  // separation of the Church and the state and a secular school (HISTORICAL_SOURCES.md, PL-CARDS-1.79). Below 25 the priests call from
  // the pulpits before an election not to vote for PPS, below 20 the bishops may issue a pastoral letter against us, and from 60 the
  // Church stops fighting PPS. A save from before 1.79 gets the start value when the relation is first read.
  const CHURCH = Object.freeze({start: 30, hostile: 25, letter: 20, friendly: 60});
  function ensureChurch(S) {
    if (!S || !S.actors || !S.actors.relations) return CHURCH.start;
    if (typeof S.actors.relations.church !== 'number') S.actors.relations.church = CHURCH.start;
    return S.actors.relations.church;
  }
  const churchRelation = S => ensureChurch(S);
  const churchFriendly = S => churchRelation(S) >= CHURCH.friendly;
  const churchHostile = S => churchRelation(S) < CHURCH.hostile;
  // Half of a change, rounded away from zero (+5 → +3, −5 → −3).
  const churchSpill = delta => (delta < 0 ? -1 : 1) * Math.round(Math.abs(delta) / 2);
  // A change in the words of the cards, with the half that follows with the Christian Democrats: „stosunki z Kościołem (−8) i chadecją
  // (−4) się pogarszają”. `extra` is a change of the Christian Democrats of the same option, counted in their number.
  function churchWords(delta, extra) {
    const n = v => (v > 0 ? '+' : '−') + Math.abs(v);
    const pschd = churchSpill(delta) + (extra || 0);
    const both = pschd ? [' (' + n(delta) + ') and the Christian Democrats (' + n(pschd) + ')', ' (' + n(delta) + ') i chadecją (' + n(pschd) + ')'] :
      [' (' + n(delta) + ')', ' (' + n(delta) + ')'];
    return delta < 0 ? L('relations with the Church' + both[0] + ' worsen', 'stosunki z Kościołem' + both[1] + ' się pogarszają') :
      L('relations with the Church' + both[0] + ' improve', 'stosunki z Kościołem' + both[1] + ' się poprawiają');
  }

  // Z — 1.83 (the user's decision of 12 XII 2026, the card „Linia wobec Kościoła”): the line of PPS towards the Church, chosen once in
  // chapter I and kept in S.actors.church_line ({choice, t, broken_at, broken_by}). The truce (the Church +15, the Left of PPS +8) silences the
  // pulpit before elections and the pastoral letters while it lasts. It breaks when PPS files the bill of the secular school or of the
  // termination of pregnancy, campaigns against the power of the clergy over the school, backs the separation of the Church and the state,
  // or passes a secular law of its ministries (the secular school, civil marriage, the equal rights of women): the Church −15. The secular
  // banner: the Church −10, the Left of PPS −5, workers and the intelligentsia +2. P: game values; the card is a game idea, not a documented
  // decision of PPS (HISTORICAL_SOURCES.md, PL-CARDS-1.83).
  // Z — 1.84 (the user's decisions 1A and 2A of 12 XII 2026, after the note that merely stopping our attacks cannot win the Church over):
  // the truce no longer changes the relations, the Left of PPS +4, and breaking it costs the Church −10. The new line „Wiara i
  // sprawiedliwość społeczna idą razem” (faith) seeks the support of the Church and softens some of our demands: the Church +15, the Left
  // of PPS +10, the trust of the countryside +2 and of the intelligentsia −2; it silences the pulpit and the letters as the truce does, is
  // broken by the same steps and then costs the Church −20. P: game values, an alternate-history line (PL-CARDS-1.84).
  const CHURCH_LINE = Object.freeze({truce: 0, truce_lewica: 4, broken: -10, faith: 15, faith_lewica: 10, faith_rural: 2, faith_intelligentsia: -2,
    faith_broken: -20, secular: -10, secular_lewica: -5, secular_trust: 2});
  // Z — 1.89 (decision 14A of 13 XII 2026): the secular state is the present line, confirmed without effects; its three values are kept
  // for the records of older saves only.
  const CHURCH_PEACE_LINES = Object.freeze(['truce', 'faith']);
  const churchLine = S => (S && S.actors && S.actors.church_line) || null;
  // True while the truce or the agreement of the line „Wiara i sprawiedliwość społeczna idą razem” lasts.
  const churchTruce = S => { const line = churchLine(S); return !!line && CHURCH_PEACE_LINES.indexOf(line.choice) >= 0 && line.broken_at === null; };
  const churchFaith = S => churchTruce(S) && churchLine(S).choice === 'faith';
  const truceCost = S => (churchFaith(S) ? CHURCH_LINE.faith_broken : CHURCH_LINE.broken);
  // The sentence an option adds when it would break the truce or the agreement.
  const truceWarning = S => (!churchTruce(S) ? '' : churchFaith(S)
    ? L(' It breaks our agreement with the Church: ' + churchWords(truceCost(S)) + '.', ' Zerwie to nasze porozumienie z Kościołem: ' + churchWords(truceCost(S)) + '.')
    : L(' It breaks our truce with the Church: ' + churchWords(truceCost(S)) + '.', ' Zerwie to nasz rozejm z Kościołem: ' + churchWords(truceCost(S)) + '.'));
  function breakChurchTruce(Q, cause) {
    const S = Q.S;
    if (!churchTruce(S)) return '';
    const faith = churchFaith(S), cost = truceCost(S);
    S.actors.church_line.broken_at = Q.time;
    S.actors.church_line.broken_by = cause;
    Q.pl_church_truce = 0;
    changeRelation(Q, 'church', cost, 'church_truce:' + cause);
    S.history.reasons.push({t: Q.time, kind: 'church_truce_broken', cause: cause});
    return faith ? L(' This breaks our agreement with the Church: ' + churchWords(cost) + '.', ' Zrywamy tym porozumienie z Kościołem: ' + churchWords(cost) + '.')
      : L(' This breaks our truce with the Church: ' + churchWords(cost) + '.', ' Zrywamy tym rozejm z Kościołem: ' + churchWords(cost) + '.');
  }

  // Reputation of execution (17.4): 50 at the start; a fulfilled significant obligation +3, a new
  // culpable breach −5 and a backed-down threat (9.8) −5; once per ID, bounded 0–100.
  function changeCredibility(Q, id, delta, kind) {
    const S = Q.S, pps = S.actors.pps;
    if (pps.applied.indexOf(id) >= 0) return pps.credibility;
    pps.applied.push(id);
    pps.credibility = clip(pps.credibility + delta, 0, 100);
    S.history.reasons.push({t: Q.time, kind: 'credibility', id: id, delta: delta, reason: kind || ''});
    return pps.credibility;
  }

  // ---- Z — 2.43 (point 5 of stage 3, approved on 1 I 2027; PL-CARDS-2.43): the change of course towards the cabinet -------------------------------
  // Joining a cabinet of the sanacja, backing it from outside and going into opposition are changes of course; so is leaving any cabinet at the
  // demand of a faction. On the card of our stance and at the demand of a faction the second change within two years costs 3 points of
  // credibility and each further one 6. Leaving in protest on another card counts as a change but costs nothing by itself; a cabinet that fell or
  // dismissed us does not count. Game values (P).
  const COURSE = Object.freeze({months: 24, second: 3, further: 6});
  const courseList = (S, t) => (S.actors.pps.course || []).filter(x => x.t > t - COURSE.months);
  const courseMode = S => (S.cabinet && S.cabinet.status === 'active' ? S.cabinet.pps_mode : 'opposition') || 'opposition';
  // The cost of a change to the given stance now (0, 3 or 6).
  function courseCost(Q, to) {
    const S = Q.S;
    if (courseMode(S) === to) return 0;
    const n = courseList(S, Q.time).length + 1;
    return n < 2 ? 0 : n === 2 ? COURSE.second : COURSE.further;
  }
  function courseLine(Q, to) {
    const cost = courseCost(Q, to);
    return cost ? L('It is another change of our stance within two years, so our credibility falls (−' + cost + ').', 'To kolejna zmiana stanowiska w ciągu dwóch lat, więc nasza wiarygodność spada (−' + cost + ').') : '';
  }
  // Called before the stance changes; paid: the change costs credibility.
  function courseChange(Q, to, by, paid) {
    const S = Q.S, from = courseMode(S), cost = paid ? courseCost(Q, to) : 0;
    if (from === to) return 0;
    S.actors.pps.course = courseList(S, Q.time).concat([{t: Q.time, from: from, to: to, by: by || ''}]);
    if (cost) changeCredibility(Q, 'course:t' + Q.time + ':' + S.actors.pps.course.length, -cost, 'course');
    return cost;
  }

  // ---- Reactions of the PPS factions (10.1; stage 5) ---------------------------------------------------

  const FACTION_IDS = Object.freeze(['centrum', 'lewica', 'pilsudczycy']);
  // Z — 1.98: the trade unionists of chapter III (PolishParty.createUnionists) count in the normalization only once they exist.
  // Z — 2.09: the peasants of PPS are a faction too once „Wyzwolenie” joined PPS.
  const factionIdsOf = factions => FACTION_IDS.concat(['zwiazkowcy', 'chlopi'].filter(id => !!factions[id]));

  // One political reaction of a faction with its cause (10.1, 10.2): the raw strength and dissent change once,
  // strengths are normalized once, and the cause is kept for the faction's case (decision 3 of stage 5). Since
  // stage 5 the owner is S.actors.pps.factions; a state without it (a test fixture) keeps the mirror fields.
  function factionReaction(Q, factionId, change, cause) {
    const S = Q.S, dStrength = (change && change.strength) || 0, dDissent = (change && change.dissent) || 0;
    const causeId = cause && cause.id ? cause.id : String(cause || '');
    const factions = S && S.actors && S.actors.pps && S.actors.pps.factions;
    if (!factions) {
      if (dStrength) Q[factionId + '_strength'] = Math.max(0, (Number(Q[factionId + '_strength']) || 0) + dStrength);
      if (dDissent) Q[factionId + '_dissent'] = clip((Number(Q[factionId + '_dissent']) || 0) + dDissent, 0, 99);
      if (S) S.history.reasons.push({t: Q.time, kind: 'faction_reaction', faction: factionId, strength: dStrength, delta: dDissent, cause: causeId});
      return null;
    }
    const f = factions[factionId];
    if (!f) throw new Error('factionReaction: unknown faction ' + factionId);
    const before = f.dissent;
    f.strength = Math.max(0, f.strength + dStrength);
    // Z — 1.95 (the user's note „To się znowu wydarzyło 3 razy”): after its second split a faction's discontent no longer grows.
    f.dissent = f.spent ? 0 : clip(f.dissent + dDissent, 0, 99);
    let total = 0;
    const ids = factionIdsOf(factions);
    for (const id of ids) total += Math.max(0, factions[id].strength);
    if (total > 0) for (const id of ids) factions[id].strength = 100 * Math.max(0, factions[id].strength) / total;
    const record = {t: Q.time, faction: factionId, strength: dStrength, dissent: f.dissent - before, cause: causeId,
      kind: (cause && cause.kind) || 'reaction', reverse: cause && cause.reverse ? copy(cause.reverse) : null};
    S.actors.pps.reactions.push(record);
    if (f.dissent - before > 0) f.reactions.push({t: Q.time, cause: causeId, kind: record.kind, amount: f.dissent - before, reverse: record.reverse, closed: false});
    S.history.reasons.push({t: Q.time, kind: 'faction_reaction', faction: factionId, strength: dStrength, delta: record.dissent, cause: causeId});
    return f;
  }

  // Several factions change in one action (an adviser's line): every raw change first, one normalization at
  // the end (10.4.3: "normalizacja raz").
  function factionReactions(Q, changes, cause) {
    const S = Q.S, factions = S.actors.pps.factions;
    for (const c of changes) {
      const f = factions[c.faction];
      if (!f) throw new Error('factionReactions: unknown faction ' + c.faction);
      const before = f.dissent;
      f.strength = Math.max(0, f.strength + (c.strength || 0));
      f.dissent = f.spent ? 0 : clip(f.dissent + (c.dissent || 0), 0, 99);
      const record = {t: Q.time, faction: c.faction, strength: c.strength || 0, dissent: f.dissent - before, cause: cause.id,
        kind: cause.kind || 'reaction', reverse: cause.reverse ? copy(cause.reverse) : null};
      S.actors.pps.reactions.push(record);
      if (f.dissent - before > 0) f.reactions.push({t: Q.time, cause: cause.id, kind: record.kind, amount: f.dissent - before, reverse: record.reverse, closed: false});
      S.history.reasons.push({t: Q.time, kind: 'faction_reaction', faction: c.faction, strength: c.strength || 0, delta: record.dissent, cause: cause.id});
    }
    let total = 0;
    const ids = factionIdsOf(factions);
    for (const id of ids) total += Math.max(0, factions[id].strength);
    if (total > 0) for (const id of ids) factions[id].strength = 100 * Math.max(0, factions[id].strength) / total;
  }

  // Faction reactions to a real break with a cabinet (9.3 `withdraw`, also a threat carried out; stage 5): one
  // reaction per faction of the profile, with its cause, once per cabinet. The test profile is empty (P, plan of
  // stage 5): the mechanism runs, the numbers wait for a decision and the calibration of stage 8.
  const WITHDRAW_REACTIONS = Object.freeze({});

  function withdrawReactions(Q, cabinetId, mode) {
    const S = Q.S;
    if (!S.actors || !S.actors.pps || !S.actors.pps.factions) return [];
    const out = [];
    for (const id of FACTION_IDS) {
      const change = WITHDRAW_REACTIONS[id];
      if (!change) continue;
      const causeId = 'withdraw:' + cabinetId + ':' + id;
      if (S.actors.pps.reactions.some(r => r.cause === causeId)) continue;
      out.push(factionReaction(Q, id, change, {id: causeId, kind: 'withdrawal', reverse: null}));
    }
    S.history.reasons.push({t: Q.time, kind: 'withdraw_reactions', cabinet_id: cabinetId, mode: mode, reactions: out.length});
    return out;
  }

  // The reverse of a reaction caused by the policy of the cabinet PPS is in or supports: leaving it.
  function cabinetPolicyReverse(S) {
    const cabinet = S.cabinet;
    if (!cabinet || cabinet.status !== 'active') return null;
    const bound = cabinet.partner_ids.indexOf('pps') >= 0 || cabinet.supporter_ids.indexOf('pps') >= 0;
    return bound ? {kind: 'leave_cabinet', cabinet_id: cabinet.id} : null;
  }

  // ---- Opening government (2.4, 3) --------------------------------------------------------------------

  const PORTFOLIOS = Object.freeze(['labor', 'interior', 'finance', 'economic', 'justice', 'agriculture', 'reichswehr', 'education', 'foreign']);

  // Until 1.62 the new game opened in January 1922 with Ponikowski's predominantly expert cabinet ('ponikowski_1'), tolerated by
  // PPS from outside with a marked toleration; the code for that cabinet stays for the saves of those games. Z — 1.63 (decisions 1A
  // and 2A of 5 XII 2026): the new game opens in July 1922 with the non-party cabinet of Julian Nowak, agreed by Piłsudski with the
  // conservatives and the leaders of PSL Piast and proposed on Rataj's motion (PL-1922-CABINET-CRISIS; historically appointed on
  // 31 VII 1922, a simplification of a few days). PPS is outside the cabinet and bound by no agreement; its stance to Nowak is
  // TBD — historical research required. P: PSL Piast as the one supporting club of the record, without a signed agreement.
  const OPENING_CABINET_ID = 'nowak_1922';
  function createGovernmentState(Q) {
    const portfolios = {};
    for (const key of PORTFOLIOS) portfolios[key] = 'expert';
    return {
      actors: createActorsState(Q),
      agreements: {},
      cabinet: {id: OPENING_CABINET_ID, pm: 'nowak', pm_name: 'Julian Nowak', party: null,
        configuration_id: 'expert', status: 'active', pps_mode: 'opposition', portfolios: portfolios,
        partner_ids: [], supporter_ids: ['psl_piast'], appointment_basis: 'naczelnik_panstwa', pps_threat_discounted: false,
        programme: {fiscal: 0}, formed_at: Q.time, agreement_ids: [], accepted_postulates: [], plan: [],
        dismissal_motion: null, pending_threat: null, opening: true},
      negotiation: null,
      cabinet_crisis: null,
    };
  }

  // ---- Offer evaluation (8.1–8.3) --------------------------------------------------------------------

  // Programme fit for the topics of the offer only; without topics there is no offer (8.1).
  // Z — 0.81 (decision 6B of 20 X 2026 and the user's notes on the secular school; P): the clubs' views on the Church, read only
  // in the votes on laws (the secular school, the termination of pregnancy) and never in the formation of a cabinet; PSL Piast
  // is against. Part of the deputies of the other minorities votes against too (PolishProjects, CHURCH_SPLIT). Game values —
  // TBD, historical research required.
  const BILL_CHURCH_IDEALS = Object.freeze({pschd: -2, zln: -1, psl_piast: -2, npr: 0, psl_wyzwolenie: 1, jewish_rep: 0, other_minorities_rep: 0});

  function programFit(actorId, programme, bill) {
    const profile = profileOf(actorId);
    if (!profile) throw new Error('programFit: no profile for ' + actorId);
    const topics = Object.keys(programme || {});
    if (!topics.length) throw new Error('programFit: an offer needs at least one programme topic');
    let distance = 0;
    for (const topic of topics) {
      if (TOPICS.indexOf(topic) < 0) throw new Error('programFit: unknown topic ' + topic);
      const ideal = bill && topic === 'church' && BILL_CHURCH_IDEALS[actorId] !== undefined ? BILL_CHURCH_IDEALS[actorId] : (profile.ideals[topic] || 0);
      distance += Math.abs(programme[topic] - ideal);
    }
    return 100 * (1 - distance / (4 * topics.length));
  }

  // Features of an offer that can cross a red line. Most come from the programme; the rest are
  // explicit flags of a concrete offer.
  function offerFeatures(offer) {
    const p = offer.programme || {};
    const features = new Set(offer.flags || []);
    if (p.land === 2) features.add('land_confiscation');
    if (p.church === 2) features.add('religious_confrontation');
    // Stage 5 (test "Oś autonomii"): the autonomy of the voivodeships (+1) already crosses the ZLN red line.
    if (p.autonomy >= 1) features.add('territorial_autonomy');
    if (p.institution === -2) features.add('end_parliamentary_control');
    if ((offer.members || []).indexOf('kpp') >= 0) features.add('communists_in_cabinet');
    return features;
  }

  function redLineViolations(actorId, offer) {
    const features = offerFeatures(offer);
    return profileOf(actorId).red_lines.filter(line => features.has(line));
  }

  // Share of the partner's demands that the offer meets (8.3): a cabinet member demands one of its
  // preferred portfolios (weight 2); an external minority supporter demands its minority terms
  // (weight 2); an explicit absence of demands gives 100.
  // 8.9 (P): in the broad cabinet of Skrzyński NPR accepts Industry and Trade as well as Labour, because its joint minimum
  // records the full worker protection and keeps the unions independent; without it PPS and NPR would both need Labour.
  // Implemented in stage 8 (decision A2).
  const PORTFOLIO_ALTERNATIVES = Object.freeze({skrzynski_broad: Object.freeze({npr: Object.freeze(['economic'])})});
  // Z — 0.88 (decision 1A of 24 X 2026; P): in every cabinet a partner whose portfolio PPS takes accepts a second one of its
  // own, so PPS can hold Labour and the Interior: NPR takes Industry and Trade, PSL Wyzwolenie the Education. A partner loses
  // its demand only when PPS takes both. The portfolios of the broad cabinet of Skrzyński stay fixed (8.9).
  const PORTFOLIO_FALLBACKS = Object.freeze({npr: Object.freeze(['economic']), psl_wyzwolenie: Object.freeze(['education'])});
  const ownPortfolios = actorId => profileOf(actorId).preferred_portfolios.concat(PORTFOLIO_FALLBACKS[actorId] || []);

  function portfolioFit(actorId, offer) {
    const profile = profileOf(actorId);
    // In a list offer the proportional split of candidates is accepted; it is never a ministry (6.5).
    if (offer.kind === 'electoral_list') return 100;
    const demands = [];
    // 9.6: the KPP in a front with PPS asks for no ministry; its conditions are the legal programme and its rules.
    if ((offer.members || []).indexOf(actorId) >= 0 && actorId !== 'kpp') {
      if (!profile.preferred_portfolios.length) throw new Error('portfolioFit: ' + actorId + ' has no portfolio profile');
      const alternatives = (PORTFOLIO_ALTERNATIVES[offer.configuration_id] || {})[actorId] || [];
      const preferred = ownPortfolios(actorId).concat(alternatives);
      demands.push({weight: 2, met: preferred.some(key => offer.portfolios && offer.portfolios[key] === actorId)});
    } else if (profile.minority) {
      // Z — 0.88: the concession agreed with this club; an offer without one counts its terms, as before.
      const concession = concessionOf(offer, actorId);
      if (concession) return concession.fit;
      demands.push({weight: 2, met: (offer.minority_terms || []).length > 0});
    }
    if (!demands.length) return 100;
    const total = demands.reduce((n, d) => n + d.weight, 0);
    return 100 * demands.filter(d => d.met).reduce((n, d) => n + d.weight, 0) / total;
  }

  // The relation used by one actor when it evaluates an offer: PPS offers use the relation with PPS;
  // other offers the relation with the leading party, or 50 with a non-party candidate (8.6).
  function offerRelation(S, actorId, offer) {
    if (offer.by === 'pps') return relation(S, actorId);
    // Z — 0.71 (decision 3A): a club judges a non-party premier by its historical stance to him (EXPERT_STANCES); a proposal
    // of PPS itself (by 'pps', e.g. a law in his cabinet) is still judged by the relation with PPS.
    if (expertOffer(offer)) return STANCE_VALUES[expertStance(actorId, offer.candidate_id)];
    if (offer.by === 'pps_expert') return 50;
    if (!offer.lead_party) return 50;
    return pairRelation(actorId, offer.lead_party);
  }

  function breachPenalty(S, actorId) {
    let breaches = 0;
    for (const id of Object.keys(S.agreements).sort()) {
      const agreement = S.agreements[id];
      if (agreement.parties.indexOf(actorId) < 0 || agreement.parties.indexOf('pps') < 0) continue;
      for (const obligation of agreement.obligations || []) {
        if (obligation.owner === 'pps' && obligation.status === 'breached' && !obligation.resolved) breaches += 1;
      }
    }
    return Math.min(30, 5 * breaches);
  }

  // The score without the need component, used for the best alternative (8.3).
  function baseScore(S, actorId, offer) {
    const credibility = offer.by === 'pps' ? S.actors.pps.credibility : 50;
    return 0.25 * offerRelation(S, actorId, offer) + 0.35 * programFit(actorId, offer.programme) +
      0.20 * portfolioFit(actorId, offer) + 0.10 * credibility - breachPenalty(S, actorId);
  }

  // offerScore for one partner (8.3). `need` is given by the caller (needForThisAgreement); the
  // adviser bonus applies only to the one offer it was prepared for.
  function offerScore(S, actorId, offer, need) {
    const score = baseScore(S, actorId, offer) + 0.10 * clip(need || 0, 0, 100) + (offer.advisor_bonus || 0);
    return clip(score, 0, 100);
  }

  // Base scores of feasible other offers are bounded 0–90 and scaled to 0–100 (8.3).
  function scaledAlternative(base) {
    return clip(base, 0, 90) * 100 / 90;
  }

  function needFor(bestAlternative, crisisCooperation) {
    return clip(100 - (bestAlternative || 0) + (crisisCooperation || 0), 0, 100);
  }

  // Z — 2.11 (decision F2A): while our front with the communists lasts in chapter IV the ludowcy refuse a joint list and a cabinet with PPS.
  const ppsOffer = offer => offer.by === 'pps' || (offer.members || []).indexOf('pps') >= 0 || (offer.supporters || []).indexOf('pps') >= 0;
  const frontVetoes = (S, actorId, offer) => ppsOffer(offer) && !!globalThis.PolishSecurity && !!globalThis.PolishSecurity.frontVeto &&
    globalThis.PolishSecurity.frontVeto(S, actorId);

  function evaluatePartner(S, actorId, offer, need) {
    const violations = redLineViolations(actorId, offer);
    const score = offerScore(S, actorId, offer, need);
    const gates = (offer.gates || []).filter(gate => gate.actor === actorId && relation(S, actorId) < gate.min);
    const front = offer.kind === 'electoral_list' && frontVetoes(S, actorId, offer);
    const reasons = [];
    for (const line of violations) reasons.push('red line: ' + line.replace(/_/g, ' '));
    for (const gate of gates) reasons.push('relation below ' + gate.min);
    if (front) reasons.push('our front with the communists');
    // Z — 2.22 (K3A): the KPP takes the list of the Popular Front it proposed itself.
    const assured = actorId === 'kpp' && offer.kind === 'electoral_list' && offer.configuration_id === 'popular_front';
    if (!violations.length && !gates.length && !front && !assured && score < 60) reasons.push('score ' + score.toFixed(1) + ' is below 60');
    return {actor: actorId, score: Math.round(score * 100) / 100, need: need, accept: !violations.length && !gates.length && !front && (assured || score >= 60),
      red_lines: violations, reasons: reasons, front: front};
  }

  // Z — 0.61 (decision 1B, simplified; P): a club deciding on a cabinet scores it in four visible parts, without the
  // hidden need of 8.3: 30% relation, 35% programme fit, 20% its portfolio (or the minority terms), 15% the credibility
  // of PPS (50 when PPS does not make the offer), minus broken promises, plus a broker's bonus; it agrees at 60. The
  // other bargaining of PPS (support demands, joint lists, Grabski's terms) keeps offerScore with its need.
  const FORMATION_WEIGHTS = Object.freeze({relation: 0.30, programme: 0.35, portfolio: 0.20, credibility: 0.15});
  const FORMATION_THRESHOLD = 60;

  function formationScoreParts(S, actorId, offer) {
    const credibility = offer.by === 'pps' ? S.actors.pps.credibility : 50;
    const parts = {
      relation: FORMATION_WEIGHTS.relation * offerRelation(S, actorId, offer),
      programme: FORMATION_WEIGHTS.programme * programFit(actorId, offer.programme),
      portfolio: FORMATION_WEIGHTS.portfolio * portfolioFit(actorId, offer),
      credibility: FORMATION_WEIGHTS.credibility * credibility,
      penalty: -breachPenalty(S, actorId),
      bonus: offer.advisor_bonus || 0,
      premier: premierPart(actorId, offer),
    };
    parts.total = clip(parts.relation + parts.programme + parts.portfolio + parts.credibility + parts.penalty + parts.bonus + parts.premier, 0, 100);
    return parts;
  }

  function evaluateCabinetPartner(S, actorId, offer) {
    const violations = redLineViolations(actorId, offer);
    const parts = formationScoreParts(S, actorId, offer);
    const score = parts.total;
    const gates = (offer.gates || []).filter(gate => gate.actor === actorId && relation(S, actorId) < gate.min);
    // Z — 0.71 (decision 3A): an opponent of a non-party prime minister refuses him whatever the score, as it votes against him.
    const opponent = offer.by !== 'pps' && expertOffer(offer) && !!CANDIDATES[offer.candidate_id] && expertStance(actorId, offer.candidate_id) === 'against';
    // Z — 0.88 (decision 2A): self-government in the east secures the support of a minority club whatever its score.
    // Z — 2.22 (K1): from VIII 1935 the KPP backs a cabinet of PPS whatever the relations.
    const assured = !!(concessionOf(offer, actorId) || {}).assured || (actorId === 'kpp' && ppsOffer(offer) && kppFrontLine(offer.t));
    // Z — 2.22 (K4A): while the front lasts the ludowcy enter a cabinet of PPS without ministers of the KPP at friendly relations.
    const front = frontVetoes(S, actorId, offer) && ((offer.members || []).indexOf('kpp') >= 0 || relation(S, actorId) < KPP_FRONT_PEASANT_GATE);
    // Z — 2.46: a partner that broke off the talks over a prime minister of PPS keeps its word for the term of the Sejm (premierRefused).
    const noPremier = offer.by === 'pps' && (CANDIDATES[offer.candidate_id] || {}).party === 'pps' && premierRefused(S, actorId);
    const reasons = [];
    for (const line of violations) reasons.push('red line: ' + line.replace(/_/g, ' '));
    for (const gate of gates) reasons.push('relation below ' + gate.min);
    if (opponent) reasons.push('an opponent of the prime minister');
    if (noPremier) reasons.push('no prime minister of PPS');
    if (front) reasons.push('our front with the communists');
    if (!violations.length && !gates.length && !opponent && !front && !noPremier && !assured && score < FORMATION_THRESHOLD) reasons.push('score ' + shownScore(score) + ' is below 60');
    return {actor: actorId, score: Math.round(score * 100) / 100, need: null, parts: parts, opponent: opponent, front: front, no_premier: noPremier,
      accept: !violations.length && !gates.length && !opponent && !front && !noPremier && (assured || score >= FORMATION_THRESHOLD), red_lines: violations, reasons: reasons};
  }

  // Leverage of PPS in one conversation (8.2): a diagnostic result, never an extra bonus.
  function leverage(input) {
    const pivotal = input.canSucceedWithPPS && !input.canSucceedWithoutPPS ? 100 : 0;
    const seatWeight = clip(100 * input.ppsSeats / (0.30 * input.chamberSize), 0, 100);
    return clip(0.60 * pivotal + 0.25 * seatWeight + 0.15 * input.credibility, 0, 100);
  }

  // ---- Talks with other parties (8.1; card 6.1) -------------------------------------------------------

  const OUTREACH_COOLDOWN_MONTHS = 3;

  function seatsOf(S, actorId) {
    return S.parliament.clubs.filter(club => club.id === actorId).reduce((n, club) => n + club.seats, 0);
  }

  function kppChannelOpen(S, time) {
    const channel = S.actors.kpp_channel;
    return !!(channel.contact_open && channel.opened_at !== null && channel.opened_at < time);
  }

  function outreachStatus(Q, actorId) {
    const S = Q.S;
    if (PARTNERS.indexOf(actorId) < 0) return {available: false, reason: L('Not a partner for talks.', 'To nie jest partner do rozmów.')};
    if (seatsOf(S, actorId) <= 0) return {available: false, reason: L('Not in the current parliament.', 'Nie ma tej partii w obecnym Sejmie.')};
    if (actorId === 'kpp' && !kppChannelOpen(S, Q.time)) return {available: false, reason: L('No open channel to the KPP yet.', 'Nie ma jeszcze otwartego kanału do KPP.')};
    const wait = rules.cooldownRemaining(Q, 'outreach.' + actorId);
    if (wait > 0) {
      return {available: false, reason: L('Talked recently: ' + wait + (wait === 1 ? ' month' : ' months') + ' before the next talk.',
        'Niedawna rozmowa: następna za ' + wait + ' ' + rules.plural(wait, 'miesiąc', 'miesiące', 'miesięcy') + '.')};
    }
    return {available: true, reason: ''};
  }

  // Z — 1.71 (decision 4A of 10 XII 2026): the card of the contact comes at most twice in a chapter — after a second refusal, or after a
  // break of the contact, it comes back only in the next chapter.
  const KPP_CONTACT_DECLINES = 2;
  function kppContactDeclines(S) {
    const d = S.actors.kpp_channel.declines;
    return d && d.chapter === rules.chapterNumber(S) ? d.count : 0;
  }
  const kppContactLastDecline = Q => kppContactDeclines(Q.S) === KPP_CONTACT_DECLINES - 1;
  function kppContactStatus(Q) {
    const S = Q.S;
    if (S.actors.kpp_channel.contact_open) return {available: false, reason: L('The channel to the KPP is already open.', 'Kanał do KPP jest już otwarty.')};
    if (S.actors.kpp_channel.broken_chapter === rules.chapterNumber(S)) {
      return {available: false, reason: L('In this chapter we have already broken off the contact with the KPP.', 'W tym rozdziale zerwaliśmy już kontakt z KPP.')};
    }
    if (kppContactDeclines(S) >= KPP_CONTACT_DECLINES) {
      return {available: false, reason: L('In this chapter we have already refused the contact twice.', 'W tym rozdziale dwa razy odmówiliśmy już kontaktu.')};
    }
    if (relation(S, 'kpp') < 10) return {available: false, reason: L('Our relations with the KPP are too cold.', 'Nasze stosunki z KPP są zbyt chłodne.')};
    return {available: true, reason: ''};
  }

  // Z — 1.64 (decision 2A of 5 XII 2026): one talk with the clubs of the national minorities instead of two separate talks — the
  // relations with the Jewish representation and with the other minorities both improve by the gain of one talk (+4, or +2 from 70),
  // and the next talk with them waits three months. The separate talks stay in the rules for an older save.
  // Z — 1.65 (decision 7 of 5 XII 2026): the same for the parliamentary left (PSL Wyzwolenie and NPR) and for the right (the Christian
  // Democrats and the National Democrats); a party without seats gains nothing. The talks with BBWR (or the ZNR on the path C) come once
  // the camp has founded its party: BBWR has no relation of its own that the game uses, so the talks improve our relations with Piłsudski
  // (decision 7c A). PSL Piast keeps its own talk (outreach).
  const MINORITY_CLUBS = Object.freeze(['jewish_rep', 'other_minorities_rep']);
  const TALK_GROUPS = Object.freeze({
    left: Object.freeze(['psl_wyzwolenie', 'npr']),
    right: Object.freeze(['pschd', 'zln']),
    minorities: MINORITY_CLUBS,
    camp: Object.freeze(['pilsudski'])});
  const campFounded = Q => Array.isArray(Q.parties) && Q.parties.indexOf('bbwr') >= 0;
  // Z — 2.41 (A4): after the death of Piłsudski the talks with the camp improve the relation with the sanacja.
  const pilsudskiDead = S => !!(S && S.actors && S.actors.pilsudski && S.actors.pilsudski.died_at);
  const campTalkLate = S => pilsudskiDead(S) && typeof S.actors.relations.bbwr === 'number';
  const CAMP_LATE = Object.freeze(['bbwr']);
  const talkMembers = (S, group) => (group === 'camp' ? (campTalkLate(S) ? CAMP_LATE : TALK_GROUPS.camp) : TALK_GROUPS[group].filter(id => seatsOf(S, id) > 0));
  function campTalkView(Q) {
    const S = Q.S, late = campTalkLate(S), security = globalThis.PolishSecurity, name = security ? security.campName(S) : 'BBWR';
    Q.pl_out_camp_late = late ? 1 : 0;
    Q.pl_out_camp_relation = late ? Math.round(S.actors.relations.bbwr) : 0;
    Q.pl_out_camp_gain = late && S.actors.relations.bbwr >= 70 ? 2 : 4;
    Q.pl_out_camp_of = name === 'Sanacja' ? L('the sanacja', 'sanacji') : name;
    Q.pl_out_camp_with = late ? L('the sanacja', 'sanacją') : name;
  }
  // Z — 2.41 (R1 2.20): the talks name the People's Party and the Labour Party once the older parties have united.
  function talkNamesView(Q) {
    const sl = slUnited(Q.S), sp = spUnited(Q.S);
    Q.pl_out_piast_with = sl ? L('the People’s Party', 'ze Stronnictwem Ludowym') : L('PSL Piast', 'z PSL „Piast”');
    Q.pl_out_piast_of = sl ? L('the People’s Party', 'Stronnictwa Ludowego') : L('PSL Piast', 'PSL „Piast”');
    Q.pl_out_wyz_with = sl ? L('the People’s Party', 'ze Stronnictwem Ludowym') : L('PSL Wyzwolenie', 'z PSL „Wyzwolenie”');
    Q.pl_out_wyz_of = sl ? L('the People’s Party', 'Stronnictwa Ludowego') : L('PSL Wyzwolenie', 'PSL „Wyzwolenie”');
    Q.pl_out_npr_with = sp ? L('the Labour Party', 'ze Stronnictwem Pracy') : L('NPR', 'z NPR');
    Q.pl_out_npr_long = sp ? L('the Labour Party', 'ze Stronnictwem Pracy') : L('NPR', 'z Narodową Partią Robotniczą');
    Q.pl_out_npr_name = sp ? L('the Labour Party', 'Stronnictwo Pracy') : L('NPR', 'Narodowa Partia Robotnicza');
    Q.pl_out_npr_of = sp ? L('the Labour Party', 'Stronnictwa Pracy') : 'NPR';
    Q.pl_out_chd_with = sp ? L('the Labour Party', 'ze Stronnictwem Pracy') : L('the Christian Democrats', 'z chadecją');
  }
  function groupTalkStatus(Q, group) {
    const S = Q.S;
    if (!TALK_GROUPS[group]) return {available: false, reason: L('Not a partner for talks.', 'To nie jest partner do rozmów.')};
    if (group === 'camp' ? !campFounded(Q) : !talkMembers(S, group).length) {
      return {available: false, reason: group === 'minorities' ? L('The minorities have no clubs in the current parliament.', 'Mniejszości nie mają klubów w obecnym Sejmie.') :
        group === 'camp' ? L('The camp of Piłsudski has no party of its own yet.', 'Sanacja nie ma jeszcze własnego ugrupowania.') :
          L('None of these parties is in the current parliament.', 'Żadnej z tych partii nie ma w obecnym Sejmie.')};
    }
    const wait = rules.cooldownRemaining(Q, 'outreach.' + group);
    if (wait > 0) {
      return {available: false, reason: L('Talked recently: ' + wait + (wait === 1 ? ' month' : ' months') + ' before the next talk.',
        'Niedawna rozmowa: następna za ' + wait + ' ' + rules.plural(wait, 'miesiąc', 'miesiące', 'miesięcy') + '.')};
    }
    if (group === 'camp' && campTalkLate(S) && S.actors.relations.bbwr >= 100) {
      return {available: false, reason: L('Our relations with the sanacja are already as good as they can be.', 'Nasze stosunki z sanacją są już tak dobre, jak to możliwe.')};
    }
    return {available: true, reason: ''};
  }
  function groupTalk(Q, group) {
    syncRelations(Q);
    const status = groupTalkStatus(Q, group);
    if (!status.available) throw new Error('groupTalk: ' + group + ' (' + status.reason + ')');
    rules.commitMainAction(Q, 'party.outreach', {partner: group});
    const gains = {};
    for (const id of talkMembers(Q.S, group)) {
      gains[id] = relation(Q.S, id) >= 70 ? 2 : 4;
      changeRelation(Q, id, gains[id], 'party.outreach');
    }
    Q.S.cooldowns['outreach.' + group] = Q.time + OUTREACH_COOLDOWN_MONTHS;
    return gains;
  }
  const minorityTalkStatus = Q => groupTalkStatus(Q, 'minorities');
  const minorityTalk = Q => groupTalk(Q, 'minorities');

  // Z — 1.79 brought the talks with the bishops (the month's action, +4 or +2 from 70, the Left of PPS +2, the next after three months);
  // Z — 1.83 (the user's decision 1B of 12 XII 2026): they left the game.

  // Z — 1.65: the card of the talks offers PSL Piast alone and the four groups; the contact with the KPP is a card of its own.
  function outreachAvailable(Q) {
    // Z — 1.83 (the user's decision 1B of 12 XII 2026): the talks with the bishops left the card.
    return outreachStatus(Q, 'psl_piast').available || Object.keys(TALK_GROUPS).some(group => groupTalkStatus(Q, group).available);
  }

  // One talk with one partner: 1 T, 0 R, cd 3 M for this partner; +4, or +2 from relation 70 (8.1).
  function outreach(Q, actorId) {
    syncRelations(Q);
    const status = outreachStatus(Q, actorId);
    if (!status.available) throw new Error('outreach: ' + actorId + ' is not available (' + status.reason + ')');
    rules.commitMainAction(Q, 'party.outreach', {partner: actorId});
    const gain = relation(Q.S, actorId) >= 70 ? 2 : 4;
    changeRelation(Q, actorId, gain, 'party.outreach');
    Q.S.cooldowns['outreach.' + actorId] = Q.time + OUTREACH_COOLDOWN_MONTHS;
    return gain;
  }

  // Opening a channel to the KPP (kpp.contact, 17.2): talks include the KPP from the next month.
  function kppContact(Q) {
    syncRelations(Q);
    const status = kppContactStatus(Q);
    if (!status.available) throw new Error('kppContact: ' + status.reason);
    rules.commitMainAction(Q, 'kpp.contact', {partner: 'kpp'});
    Q.S.actors.kpp_channel = Object.assign({}, Q.S.actors.kpp_channel, {contact_open: true, opened_at: Q.time});
    changeRelation(Q, 'kpp', 4, 'kpp.contact');
  }

  // Z — 1.69 (decision 2A of 9 XII 2026): „Do not take up the contact” — nothing changes, the month's decision stays free, and the card
  // rests six months (CARD_REST_MONTHS) before it can come back.
  function kppContactDecline(Q) {
    const S = Q.S, chapter = rules.chapterNumber(S);
    S.history.actions.push({t: Q.time, action_id: 'kpp.contact.declined', cost_t: 0});
    S.actors.kpp_channel = Object.assign({}, S.actors.kpp_channel, {declines: {chapter: chapter, count: kppContactDeclines(S) + 1}});
    rules.skipCard(Q);
  }

  // ---- Cabinets: portfolios, configurations and candidates (8.4–8.8; decisions 3 and 4) ----------------

  const PORTFOLIO_NAMES = Object.freeze({
    labor: 'Praca i Opieka Społeczna (Labour, including public works)',
    interior: 'Sprawy Wewnętrzne (Interior)',
    finance: 'Skarb (Treasury)',
    economic: 'Przemysł i Handel (Industry and Trade)',
    justice: 'Sprawiedliwość (Justice)',
    agriculture: 'Rolnictwo i Dobra Państwowe (Agriculture)',
    reichswehr: 'Sprawy Wojskowe (Military Affairs)',
    education: 'Wyznania Religijne i Oświecenie Publiczne (Education)',
    foreign: 'Sprawy Zagraniczne (Foreign Affairs)',
  });
  const PORTFOLIO_SHORT = Object.freeze({labor: 'Labour', interior: 'Interior', finance: 'Treasury', economic: 'Industry and Trade',
    justice: 'Justice', agriculture: 'Agriculture', reichswehr: 'Military Affairs', education: 'Education', foreign: 'Foreign Affairs'});
  const PORTFOLIO_NAMES_PL = Object.freeze({
    labor: 'Praca i Opieka Społeczna (w tym roboty publiczne)',
    interior: 'Sprawy Wewnętrzne',
    finance: 'Skarb',
    economic: 'Przemysł i Handel',
    justice: 'Sprawiedliwość',
    agriculture: 'Rolnictwo i Dobra Państwowe',
    reichswehr: 'Sprawy Wojskowe',
    education: 'Wyznania Religijne i Oświecenie Publiczne',
    foreign: 'Sprawy Zagraniczne',
  });
  const PORTFOLIO_SHORT_PL = Object.freeze({labor: 'Praca', interior: 'Sprawy Wewnętrzne', finance: 'Skarb', economic: 'Przemysł i Handel',
    justice: 'Sprawiedliwość', agriculture: 'Rolnictwo', reichswehr: 'Sprawy Wojskowe', education: 'Oświata', foreign: 'Sprawy Zagraniczne'});
  const portfolioName = key => L(PORTFOLIO_NAMES[key], PORTFOLIO_NAMES_PL[key]);

  // Z — 1.31 (the goals of the chapter): how PPS has held power so far — months in a cabinet, months of support from outside
  // (the opening toleration of Ponikowski is given, not chosen, so it does not count), its portfolios and a premier of PPS.
  function powerRecord(Q) {
    const S = Q.S, t = Q.time, list = S.history.cabinets.concat(S.cabinet ? [S.cabinet] : []);
    const record = {member: 0, support: 0, premier: false, portfolios: [], now: 'opposition'};
    // Z — 1.58: in a later chapter the record counts only the months of that chapter; before, the balance of chapter II named the
    // toleration of chapter I as its verdict for a PPS in opposition since 1926.
    // Z — 2.41 (A5): in chapters III and IV too it counts from the start of the chapter that is played, not from the start of chapter II.
    const n = rules.chapterNumber(S), own = n === 4 ? S.chapter_four : n === 3 ? S.chapter_three : n === 2 ? S.chapter_two : null;
    const from = own ? (typeof own.started_at === 'number' ? own.started_at : own.entered_at || 0) : 0;
    for (const c of list) {
      const end = c.ended_at !== null && c.ended_at !== undefined ? c.ended_at : t;
      const months = Math.max(0, end - Math.max(c.formed_at || 0, from));
      if (from && end <= from) continue;
      if (c.pps_mode === 'member') {
        record.member += months;
        for (const key of Object.keys(c.portfolios || {})) if (c.portfolios[key] === 'pps' && record.portfolios.indexOf(key) < 0) record.portfolios.push(key);
        if (c.party === 'pps') record.premier = true;
      } else if (c.pps_mode === 'external_support' && (c.formed_at || 0) > 1) record.support += months;
    }
    const c = S.cabinet;
    if (!c || c.status !== 'active') record.now = list.length ? 'none' : 'toleration';
    else record.now = c.pps_mode === 'member' ? (c.party === 'pps' ? 'premier' : 'member') : c.pps_mode === 'external_support' ? 'toleration' : 'opposition';
    record.portfolio_names = record.portfolios.map(key => L(PORTFOLIO_NAMES[key], PORTFOLIO_SHORT_PL[key]));
    return record;
  }
  const portfolioShort = key => L(PORTFOLIO_SHORT[key], PORTFOLIO_SHORT_PL[key]);
  // The position of PPS as the chapter report stores it (English, decision 5A) and its Polish display.
  const POSITIONS_PL = Object.freeze({'Opposition': 'opozycja', 'Government formation pending': 'trwa tworzenie rządu',
    'Supports the cabinet from outside; no PPS ministries': 'poparcie gabinetu z zewnątrz; bez ministerstw PPS',
    'External toleration of Ponikowski; outside the cabinet; no PPS ministries': 'tolerowanie Ponikowskiego z zewnątrz; poza gabinetem; bez ministerstw PPS'});
  rules.registerStoredText(text => {
    if (POSITIONS_PL[text]) return POSITIONS_PL[text];
    const m = /^In the cabinet(: (.+))?$/.exec(text);
    if (!m) return undefined;
    const keys = Object.keys(PORTFOLIO_SHORT);
    return 'w rządzie' + (m[2] ? ' (' + m[2].split(', ').map(name => PORTFOLIO_SHORT_PL[keys.filter(k => PORTFOLIO_SHORT[k] === name)[0]] || name).join(', ') + ')' : '');
  });
  // Public works stay a programme topic; they are part of Labour, not a tenth portfolio (8.5, 20.1.1).
  const PROGRAMME_ONLY_TOPICS = Object.freeze(['public_works']);
  const MINORITY_TERMS = Object.freeze(['language_rights', 'school_rights', 'legal_equality']);
  // Z — 0.88 (decision 2A of 24 X 2026 with the user's note: one decision for each minority club, at the lowest price that
  // secures its support; P on the background of PL-1922-MINORITY-VOTES and the ugoda of VII 1925): a minority representation
  // supports a cabinet of PPS from outside for one concession. For each club the formation offers the cheapest concession after
  // which it agrees (`fit` is the part of its score for its demand; `assured` agrees whatever the score); the price with
  // PSL Piast and the right is paid at the appointment, the concession is a promise of the cabinet.
  const MINORITY_CONCESSIONS = Object.freeze({
    equality: Object.freeze({terms: Object.freeze(['legal_equality']), fit: 50, assured: false,
      costs: Object.freeze({psl_piast: -2, pschd: -2, zln: -2}), name: ['legal equality', 'równość wobec prawa']}),
    // Z — Koalicja: the language rights and the schools are one promise (school_rights); language_rights stays readable in old games.
    schools: Object.freeze({terms: Object.freeze(['school_rights']), fit: 100, assured: false,
      costs: Object.freeze({psl_piast: -4, pschd: -3, zln: -4}), name: ['language rights and minority schools', 'prawa językowe i szkoły mniejszości']}),
    autonomy: Object.freeze({terms: Object.freeze(['territorial_autonomy']), fit: 100, assured: true,
      costs: Object.freeze({psl_piast: -8, pschd: -5, zln: -10}), name: ['self-government in the east', 'samorząd na wschodzie']}),
    // Z — 1.34 (the pair of the worker-peasant alliance and federalism, the user's decision of 25 XI 2026): the people's bloc — the clubs of
    // the minorities support a cabinet of the left without a separate concession: no promise and no anger of the right.
    bloc: Object.freeze({terms: Object.freeze([]), fit: 100, assured: false, costs: Object.freeze({}), name: ['the people’s bloc', 'blok ludowy']}),
  });
  const CLUB_CONCESSIONS = Object.freeze({jewish_rep: Object.freeze(['equality', 'schools']), other_minorities_rep: Object.freeze(['schools', 'autonomy'])});
  const concessionOf = (offer, club) => MINORITY_CONCESSIONS[(offer.minority_concessions || {})[club]] || null;
  const SEGMENTS = institutions.MINORITY_SEGMENTS;
  const HISTORICAL_WINDOW_BONUS = 8;
  const IMPASSE_AFTER = 3;

  // Configurations of 8.6 with the fixed minimum programmes of decision 4 (P): land / fiscal /
  // institution positions on the scale −2..2; only the topics listed enter the agreement.
  const CONFIGURATION_NAMES_PL = Object.freeze({pps_majority: 'Rząd większościowy PPS', left_minority: 'PPS i PSL Wyzwolenie',
    left_labour: 'PPS, PSL Wyzwolenie i NPR', centre_left: 'Centrolew', centre: 'Centrum', broad_centre: 'Szerokie centrum',
    skrzynski_broad: 'Szeroki gabinet Skrzyńskiego', national_unity: 'Jedność narodowa', united_left: 'Zjednoczona lewica z komunistami',
    workers_front: 'Front robotniczy z komunistami', expert: 'Gabinet fachowców', chjeno_piast: 'Chjeno-Piast', sl_left: 'PPS i Stronnictwo Ludowe'});
  const configName = id => (CONFIGURATIONS[id] ? L(CONFIGURATIONS[id].name, CONFIGURATION_NAMES_PL[id]) : L('Cabinet', 'Gabinet'));
  const CONFIGURATIONS = Object.freeze({
    pps_majority: {name: 'PPS majority government', members: ['pps'], programme: {land: 1, fiscal: 2, institution: 2},
      gates: [], majority_alone: true, minority_support: false},
    left_minority: {name: 'PPS and PSL Wyzwolenie', members: ['pps', 'psl_wyzwolenie'], programme: {land: 1, fiscal: 1, institution: 2},
      gates: [{actor: 'psl_wyzwolenie', min: 50}], minority_support: true},
    left_labour: {name: 'PPS, PSL Wyzwolenie and NPR', members: ['pps', 'psl_wyzwolenie', 'npr'],
      programme: {land: 1, fiscal: 1, institution: 1}, gates: [{actor: 'psl_wyzwolenie', min: 50}, {actor: 'npr', min: 55}],
      minority_support: true},
    centre_left: {name: 'Centre-left', members: ['pps', 'psl_wyzwolenie', 'psl_piast', 'npr'], programme: {land: 0, fiscal: 0, institution: 1},
      gates: [{actor: 'psl_wyzwolenie', min: 50}, {actor: 'psl_piast', min: 55}, {actor: 'npr', min: 55}], minority_support: true},
    // Z — 1.54 (decision 8A of 3 XII 2026): from chapter II a cabinet of the centre — PPS with PSL Piast, the Christian Democrats and NPR,
    // without PSL Wyzwolenie and without a crisis (docs/POLISH_CHAPTER2_OUTLINE.md 7: „rząd centrum (chadecja, Piast i PPS)”; P).
    centre: {name: 'Centre', members: ['pps', 'psl_piast', 'pschd', 'npr'], programme: {land: 0, fiscal: 0, church: 0},
      gates: [{actor: 'psl_piast', min: 55}, {actor: 'pschd', min: 55}, {actor: 'npr', min: 55}], minority_support: true, requires: 'later_chapter'},
    broad_centre: {name: 'Broad centre', members: ['pps', 'psl_wyzwolenie', 'psl_piast', 'npr', 'pschd'],
      programme: {land: 0, fiscal: 0, church: 0}, crisis: 'major', minority_support: true,
      gates: [{actor: 'psl_wyzwolenie', min: 50}, {actor: 'psl_piast', min: 55}, {actor: 'npr', min: 55}, {actor: 'pschd', min: 55}]},
    skrzynski_broad: {name: 'Broad cabinet of Skrzyński', members: ['pps', 'psl_piast', 'npr', 'pschd', 'zln'], programme: {fiscal: 0},
      // Z — 1.93 (decision 1A): its crisis gate is the reason of skrzynskiStatus (no majority of Chjeno-Piast, or the major crisis of 8.6).
      gates: [], candidate: 'skrzynski', minority_support: false,
      portfolio_map: {labor: 'pps', economic: 'npr', agriculture: 'psl_piast', justice: 'pschd', finance: 'zln'}},
    national_unity: {name: 'National unity', members: ['pps', 'psl_wyzwolenie', 'psl_piast', 'npr', 'pschd', 'zln'], programme: {fiscal: 0},
      crisis: 'severe', minority_support: false,
      gates: [{actor: 'psl_wyzwolenie', min: 55}, {actor: 'psl_piast', min: 55}, {actor: 'npr', min: 55}, {actor: 'pschd', min: 55}, {actor: 'zln', min: 45}]},
    united_left: {name: 'United left with the communists', members: ['pps', 'psl_wyzwolenie', 'npr', 'kpp'],
      programme: {land: 2, fiscal: 2, institution: 2}, requires: 'kpp_preparation', minority_support: false,
      gates: [{actor: 'psl_wyzwolenie', min: 60}, {actor: 'npr', min: 60}, {actor: 'kpp', min: 65}]},
    workers_front: {name: 'Workers’ front with the communists', members: ['pps', 'kpp'], programme: {land: 2, fiscal: 2, institution: 2},
      requires: 'kpp_preparation', minority_support: false, gates: [{actor: 'kpp', min: 70}]},
    expert: {name: 'Cabinet of experts', members: [], programme: null, gates: [], expert: true, minority_support: false},
    // Z — 2.09 (L1A): once the peasant parties have united, PPS can form a cabinet with the whole Stronnictwo Ludowe (P).
    sl_left: {name: 'PPS and the People’s Party', members: ['pps', 'psl_wyzwolenie', 'psl_piast'], programme: {land: 1, fiscal: 1, institution: 1},
      gates: [{actor: 'psl_wyzwolenie', min: 50}], minority_support: true, requires: 'sl'},
    // Formed by other parties only; PPS is outside (8.6).
    chjeno_piast: {name: 'Chjeno-Piast', members: ['zln', 'pschd', 'psl_piast'], programme: {land: 0, fiscal: -1}, gates: [],
      npc: true, lead_party: 'psl_piast', candidate: 'witos'},
  });
  const COMMUNIST_CONFIGURATIONS = Object.freeze(['united_left', 'workers_front']);
  const PPS_CONFIGURATIONS = Object.freeze(['left_minority', 'centre_left', 'centre', 'left_labour', 'pps_majority', 'broad_centre',
    'skrzynski_broad', 'national_unity', 'united_left', 'workers_front', 'expert', 'sl_left']);

  // ---- Z — 2.22 (the user's decisions K1–K8 of 28 XII 2026): the communists elected in a fair election in a cabinet of PPS --------------
  // K1 (B with the user's words „to zależy od naszych relacji z nimi … ale nawet jeśli słabe relacje to od 35”): until the VII congress of
  // the Comintern (25 VII – 20 VIII 1935, PL-CARDS-2.11) the KPP enters a cabinet of PPS only at good relations (the gates of 65 and 70, and
  // 65 for its support from outside); from VIII 1935 it backs the popular front whatever the relations, except its red line.
  // K2 (C): the KPP sits in the cabinet with ministers or backs it from outside, without ministers: a switch on the summary of the cabinets
  // of the left; in the workers' front it leaves PPS alone in the cabinet. A minister of the KPP takes Industry and Trade (P, as in the
  // Provisional People's Government of 2.20), or the first portfolio left free.
  // K4 (A): while our front with the communists lasts (2.11) the ludowcy still refuse a joint list with PPS, and they refuse a cabinet with
  // ministers of the KPP; a cabinet of PPS without them they enter at friendly relations (65).
  // K7 (A, P): the KPP leaves a cabinet it sits in or backs when its relation with us falls below 40, or 10 points below its level when it
  // came in, if that was lower; a cabinet without a majority without it falls at once.
  const KPP_POPULAR_FRONT_AT = rules.timeOf(1935, 8);
  const KPP_SUPPORT_GATE = 65;
  const KPP_SUPPORT_CONFIGURATIONS = Object.freeze(['left_minority', 'left_labour', 'sl_left', 'workers_front']);
  const KPP_FRONT_PEASANT_GATE = 65;
  const KPP_LEAVE = Object.freeze({below: 40, margin: 10, refusals: 2});
  const KPP_PORTFOLIO_ORDER = Object.freeze(['economic', 'labor', 'agriculture', 'education', 'justice', 'finance', 'interior', 'foreign']);
  const kppFrontLine = t => typeof t === 'number' && t >= KPP_POPULAR_FRONT_AT;
  // The switch of the support of the KPP from outside: in the cabinets of the left once the front with the KPP is prepared (chapter II on).
  // Z — 2.37: after the coup of the supporters of the Soviet Union was defeated (S.foreign.soviet_coup), PPS forms no cabinet with the communists and
  // takes no support from them, although the popular-front line makes the KPP accept every offer of PPS.
  const coupDefeated = S => !!S.foreign && !!S.foreign.soviet_coup && S.foreign.soviet_coup.outcome === 'defended';
  const kppSupportAllowed = (S, configId) => KPP_SUPPORT_CONFIGURATIONS.indexOf(configId) >= 0 && kppFrontPrepared(S) && seatsOf(S, 'kpp') > 0 && !coupDefeated(S);
  const kppSupportOn = (S, draft) => !!draft && !!draft.kpp_support && draft.pps_mode === 'member' && kppSupportAllowed(S, draft.configuration_id);
  // The gates of an offer: none for the KPP from VIII 1935; for its support from outside 65 before.
  // Z — 2.46: S, the relief of the centre (gatesOf).
  function offerGates(S, config, kppOut, t) {
    const all = gatesOf(S, config), own = all.filter(g => g.actor !== 'kpp');
    if (kppFrontLine(t)) return own;
    return kppOut ? own.concat([{actor: 'kpp', min: KPP_SUPPORT_GATE}]) : all;
  }
  // Z — 2.46 (the relief approved with 2.45, 1 I 2027; P): while the characteristic Parlamentaryzm works, the parties of the centre (PSL Piast, NPR and
  // the Christian Democrats) enter a cabinet of PPS at relations 10 points lower. And the broad cabinet needs neither a crisis nor these relations once
  // Piłsudski has given way to the Centrolew (1931) or the President has called a free election (1937): S.politics.broad_open, set by PolishSecurity.
  const CENTRE_RELIEF = Object.freeze({points: 10, parties: Object.freeze(['psl_piast', 'npr', 'pschd'])});
  const broadOpen = (S, configId) => configId === 'broad_centre' && !!S && !!S.politics && !!S.politics.broad_open;
  function gatesOf(S, config) {
    if (config === CONFIGURATIONS.broad_centre && broadOpen(S, 'broad_centre')) return [];
    const relief = !!S && rules.profileActive(S, 'parliamentarism') ? CENTRE_RELIEF.points : 0;
    return (config.gates || []).map(g => (relief && CENTRE_RELIEF.parties.indexOf(g.actor) >= 0 ? {actor: g.actor, min: g.min - relief} : g));
  }

  // Candidates of decision 3 (P): a party leader has the profile of his party; an expert has a
  // neutral profile, except Grabski and Skrzyński (8.9). Windows are the historical themes of 8.7
  // (H) and give +8 in the ranking of already feasible and accepted offers.
  const CANDIDATES = Object.freeze({
    // Z — 0.71 (decision 5A with the factions, 7 X 2026; P): the candidates of PPS stand for its factions. Daszyński (centrum)
    // always; Moraczewski (piłsudczycy; prime minister in 1918–1919) and Czapiński (lewica; his place in the left is a
    // simplification of the game, TBD — historical research required) when their faction has 30% of the party's strength and
    // has not split.
    daszynski: {name: 'Ignacy Daszyński', party: 'pps', faction: 'centrum', windows: []},
    moraczewski: {name: 'Jędrzej Moraczewski', party: 'pps', faction: 'pilsudczycy', windows: []},
    czapinski: {name: 'Kazimierz Czapiński', party: 'pps', faction: 'lewica', windows: []},
    // Z — 2.02 (the user's decision of 20 XII 2026): in chapter III, while Daszyński is ill, the candidate of PPS is Mieczysław Niedziałkowski,
    // the chairman of the parliamentary club of PPS from 1929 and the editor of „Robotnik” from 1927 (pl.wikipedia; PL-CARDS-2.02). His place
    // in the Centre is a gameplay simplification. In a cabinet with the communists the candidate of the Left leads instead.
    niedzialkowski: {name: 'Mieczysław Niedziałkowski', party: 'pps', faction: 'centrum', windows: [], chapter: 3},
    thugutt: {name: 'Stanisław Thugutt', party: 'psl_wyzwolenie', windows: []},
    // Z — 1.40 (decision Z2A of 28 XI 2026): the return of Witos from the beginning of 1926 (historically 10 V 1926).
    witos: {name: 'Wincenty Witos', party: 'psl_piast', windows: [[1923, 5, 1923, 12], [1926, 1, 1926, 6]]},
    // Z — 0.71: Ponikowski stands until his resignation of VI 1922, not in the crisis that follows it.
    ponikowski: {name: 'Antoni Ponikowski', party: null, windows: [[1922, 1, 1922, 5]], programme: {fiscal: 0}},
    // Stage 7c (8.7, 17.16.3; H: the attempt of VI–VII 1922 in PL-1922-1926-CABINETS): the Naczelnik's candidate after
    // the dispute with Ponikowski; he still needs the support of the Sejm.
    // Z — 0.71 (decision 4A; H: PL-1922-1926-PM-CANDIDATES): an expert stands only in the period of his historical crisis —
    // Śliwiński while Piłsudski is Naczelnik, Nowak from the crisis of VI 1922 to XII 1922 (decision 2B of 8 X 2026: in VI–VII
    // 1922 an alternative beside Śliwiński; historically he came only after Śliwiński fell), Sikorski only
    // after the assassination of the President (XII 1922 – V 1923), Grabski from
    // XII 1923 and again in V 1926, when he tried a non-party cabinet.
    // Śliwiński: historically VI–VII 1922; a fall of Ponikowski before VI 1922 (alternate history) brings the same candidate of
    // the Naczelnik (P).
    sliwinski: {name: 'Artur Śliwiński', party: null, windows: [[1922, 1, 1922, 7]], programme: {fiscal: 0}, requires: 'naczelnik',
      // Z — 0.88 (decision 4A of 24 X 2026; P): from 1923 the non-party candidate of the left — he may lead a party cabinet of
      // the parties that back him (PPS, the peasant parties, NPR), also after the fall of his cabinet of 1922. H: a member of
      // PPS from 1902 and a close collaborator of Piłsudski; in VII 1922 the left and the centre-left voted for his cabinet.
      party_windows: [[1923, 1, 1926, 5]]},
    nowak: {name: 'Julian Nowak', party: null, windows: [[1922, 6, 1922, 12]], programme: {fiscal: 0}},
    sikorski: {name: 'Władysław Sikorski', party: null, windows: [[1922, 12, 1923, 5]], programme: {fiscal: 0}, requires: 'president_killed'},
    grabski: {name: 'Władysław Grabski', party: null, windows: [[1923, 12, 1925, 11], [1926, 5, 1926, 5]], programme: {fiscal: 1}},
    // Z — 0.71 (decision 4A): Skrzyński leads only his own broad cabinet of XI 1925, never a cabinet of experts.
    skrzynski: {name: 'Aleksander Skrzyński', party: null, windows: [[1925, 11, 1926, 5]], programme: {fiscal: 0}, config_only: 'skrzynski_broad'},
    // Stage 7 (16.7, P): the constitutional cabinet of Piłsudski on the programme of a legal cabinet; only after an
    // agreed premiership, never an automatic expert of the head of state (not in CANDIDATE_ORDER).
    pilsudski: {name: 'Józef Piłsudski', party: null, windows: [], programme: {fiscal: 0}, gated: true},
  });
  const CANDIDATE_ORDER = Object.freeze(['daszynski', 'niedzialkowski', 'moraczewski', 'czapinski', 'thugutt', 'witos', 'sliwinski', 'nowak', 'sikorski',
    'ponikowski', 'grabski', 'skrzynski']);
  const PPS_CANDIDATES = Object.freeze(CANDIDATE_ORDER.filter(id => CANDIDATES[id].party === 'pps'));
  // The word for a prime minister without a party of the game, on the top bar, the State tab and the creator of cabinets. Z — 1.66
  // (the user's decision of 5 XII 2026; HISTORICAL_SOURCES.md PL-CARDS-1.66): Julian Nowak is „bezpartyjny konserwatysta”, a gameplay
  // simplification after Tommasini (not directly bound to any party) and Kornat (a rather apolitical premier), although Kornat also
  // writes that he joined the Stronnictwo Prawicy Narodowej; the others stay „bezpartyjny”.
  const PM_LABELS = Object.freeze({nowak: ['non-party conservative', 'bezpartyjny konserwatysta']});
  // Z — 2.04: a cabinet without a named premier (the cabinet of the nationalist coup) keeps its name in both languages.
  const pmName = cabinet => (cabinet && cabinet.pm_name_pl ? L(cabinet.pm_name, cabinet.pm_name_pl) : cabinet ? cabinet.pm_name : '');
  function pmLabel(candidateId) {
    const label = PM_LABELS[candidateId];
    return label ? L(label[0], label[1]) : L('non-party', 'bezpartyjny');
  }
  const FACTION_CANDIDATE_STRENGTH = 30;

  // Z — 0.71 (decision 3A; H: PL-1922-1926-PM-CANDIDATES, P for the values): the clubs that historically backed or fought each
  // non-party prime minister. A supporter judges him with 80 instead of the neutral 50 of a non-party premier, an opponent
  // with 20 and votes against his cabinet. Śliwiński: the left, Piast and the minorities for, the right against (7 VII 1922,
  // 201:195); Nowak: the Kraków conservatives, Piast and the centre-left for — the right protested his designation, but its vote
  // on him is TBD — historical research required, so it stays neutral; Sikorski: Piast, NPR, PPS, Wyzwolenie, the Christian
  // Democrats and the Slavic minorities for, ZLN, the Jewish deputies and the communists against; Grabski: the centre and the
  // right for, the left abstaining, the minorities and the communists against (21 XII 1923, 194:76).
  const EXPERT_STANCES = Object.freeze({
    ponikowski: Object.freeze({for: ['pps', 'psl_wyzwolenie', 'psl_piast', 'npr', 'pschd'], against: []}),
    sliwinski: Object.freeze({for: ['pps', 'psl_wyzwolenie', 'psl_piast', 'npr', 'jewish_rep', 'other_minorities_rep'], against: ['zln', 'pschd']}),
    nowak: Object.freeze({for: ['psl_piast', 'psl_wyzwolenie', 'npr', 'pps'], against: []}),
    sikorski: Object.freeze({for: ['psl_piast', 'npr', 'pps', 'psl_wyzwolenie', 'pschd', 'other_minorities_rep'], against: ['zln', 'jewish_rep', 'kpp']}),
    grabski: Object.freeze({for: ['zln', 'pschd', 'psl_piast', 'npr'], against: ['jewish_rep', 'other_minorities_rep', 'kpp']}),
  });
  const STANCE_VALUES = Object.freeze({for: 80, neutral: 50, against: 20});

  function expertStance(actorId, candidateId) {
    const profile = EXPERT_STANCES[candidateId];
    if (!profile) return 'neutral';
    return profile.for.indexOf(actorId) >= 0 ? 'for' : profile.against.indexOf(actorId) >= 0 ? 'against' : 'neutral';
  }

  // An offer led by a non-party premier: a cabinet of experts proposed by PPS or by the other parties.
  function expertOffer(offer) {
    const config = CONFIGURATIONS[offer.configuration_id];
    return !!config && !!config.expert;
  }

  // A President died in an assassination (B3, the historical branch of 1922).
  function presidentKilled(S) {
    return !!(S.politics && S.politics.episodes && S.politics.episodes.some(e => e.kind === 'security_crisis' && e.outcome === 'death'));
  }

  // Z — 0.71 (decision 5A with the factions; P): how the clubs take a prime minister of PPS — a part "premier" of their score.
  // Moraczewski is welcome to the clubs friendly to Piłsudski (until V 1923 Wyzwolenie, Piast and NPR, then Wyzwolenie and
  // NPR) and unwelcome to the hostile ones (ZLN and the Christian Democrats, from V 1923 also Piast); Czapiński is welcome to
  // Wyzwolenie only; Daszyński is neutral.
  const PREMIER_PART = 5;
  function premierPart(actorId, offer) {
    if (offer.by !== 'pps' || !CANDIDATES[offer.candidate_id] || CANDIDATES[offer.candidate_id].party !== 'pps') return 0;
    const early = typeof offer.t === 'number' && offer.t < rules.timeOf(1923, 5);
    if (offer.candidate_id === 'moraczewski') {
      if ((early ? ['psl_wyzwolenie', 'psl_piast', 'npr'] : ['psl_wyzwolenie', 'npr']).indexOf(actorId) >= 0) return PREMIER_PART;
      if ((early ? ['zln', 'pschd'] : ['zln', 'pschd', 'psl_piast']).indexOf(actorId) >= 0) return -PREMIER_PART;
    }
    if (offer.candidate_id === 'czapinski') {
      if (actorId === 'psl_wyzwolenie') return PREMIER_PART;
      if (['psl_piast', 'npr', 'pschd', 'zln'].indexOf(actorId) >= 0) return -PREMIER_PART;
    }
    return 0;
  }
  const EXPERTS = Object.freeze(CANDIDATE_ORDER.filter(id => !CANDIDATES[id].party));

  // Z — 1.54 (decision 8 of 3 XII 2026: the parties matter more than the premier): in chapter II the experts of 1922–1926 no longer stand;
  // Aleksander Skrzyński is the one non-party premier the President appoints — of the crisis cabinet after the coup on the path L, and of a
  // cabinet of experts or of a party cabinet none of whose leaders can lead it (P).
  const CHAPTER_TWO_EXPERT = 'skrzynski';
  const laterChapter = S => !!S && !!S.chapter && rules.chapterNumber(S) > 1;
  // Z — 2.02: Aleksander Skrzyński died in a car accident on 25 IX 1931 (pl.wikipedia; PL-CARDS-2.02).
  const SKRZYNSKI_LAST = rules.timeOf(1931, 8);
  function inWindow(candidateId, time, S) {
    if (laterChapter(S)) return candidateId === CHAPTER_TWO_EXPERT && time <= SKRZYNSKI_LAST;
    return CANDIDATES[candidateId].windows.some(w => time >= rules.timeOf(w[0], w[1]) && time <= rules.timeOf(w[2], w[3]));
  }

  // The period in which a non-party man may lead a party cabinet of the parties that back him (Z — 0.88: Śliwiński).
  function partyWindow(candidateId, time) {
    return (CANDIDATES[candidateId].party_windows || []).some(w => time >= rules.timeOf(w[0], w[1]) && time <= rules.timeOf(w[2], w[3]));
  }

  // Z — 0.88 (decision 3A of 24 X 2026): a cabinet led by its own candidate stands only in his period — the broad cabinet of
  // Skrzyński in XI 1925 – V 1926 (H: PL-1922-1926-PM-CANDIDATES); before, his name opened it in any real crisis.
  const ROMAN_MONTHS = Object.freeze(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']);
  function windowWords(candidateId) {
    return CANDIDATES[candidateId].windows.map(w => ROMAN_MONTHS[w[1] - 1] + ' ' + w[0] + ' – ' + ROMAN_MONTHS[w[3] - 1] + ' ' + w[2]).join(L(' and ', ' i '));
  }
  function ownCandidateStatus(Q, configId) {
    const config = CONFIGURATIONS[configId];
    // Z — 1.54: the broad cabinet of Skrzyński belongs to the autumn of 1925; in chapter II he leads only a cabinet of experts.
    if (config.candidate && laterChapter(Q.S)) return {available: false, reason: L('Only while ' + CANDIDATES[config.candidate].name + ' stands: ' + windowWords(config.candidate) + '.',
      'Tylko w okresie, gdy kandyduje ' + CANDIDATES[config.candidate].name + ': ' + windowWords(config.candidate) + '.')};
    if (!config.candidate || inWindow(config.candidate, Q.time, Q.S)) return {available: true, reason: ''};
    const name = CANDIDATES[config.candidate].name;
    return {available: false, reason: L('Only while ' + name + ' stands: ' + windowWords(config.candidate) + '.',
      'Tylko w okresie, gdy kandyduje ' + name + ': ' + windowWords(config.candidate) + '.')};
  }

  function majorityRequired(S) {
    const total = S.parliament.clubs.reduce((n, club) => n + club.seats, 0);
    return Math.floor(total / 2) + 1;
  }

  function seatsOfList(S, ids) {
    return ids.reduce((n, id) => n + seatsOf(S, id), 0);
  }

  // The national grievance of 15.1 and an active institutional emergency (an open case of unlawful violence against
  // institutions, 8.8) from S.politics of stage 7; a state without it reads 0 and no emergency.
  function nationalGrievance(S) {
    return S.politics && typeof S.politics.national_grievance === 'number' ? S.politics.national_grievance : 0;
  }

  function institutionalEmergency(S) {
    const cases = S.politics && S.politics.cases ? S.politics.cases : {};
    return Object.keys(cases).some(id => cases[id].institutional && cases[id].status === 'open');
  }

  // majorCrisis of 8.6: two cabinet falls in six months, national grievance of 60, the currency crisis of 11.9 or the
  // active scenario credit crisis; severeCrisis adds grievance 75, three falls or an institutional emergency (8.8).
  function crisisState(Q, context) {
    const S = Q.S, t = Q.time;
    const falls = S.history.cabinets.filter(c => c.end_reason === 'fall' && c.ended_at > t - 6).length +
      (S.cabinet && S.cabinet.fell_at !== undefined && S.cabinet.fell_at !== null && S.cabinet.fell_at > t - 6 ? 1 : 0);
    const currency = !!S.economy && economy.currencyCrisis(S.economy);
    const credit = !!S.economy && economy.creditCrisis(S.economy, t);
    const grievance = nationalGrievance(S), emergency = institutionalEmergency(S);
    const major = falls >= 2 || grievance >= 60 || currency || credit;
    return {falls: falls, currency: currency, credit: credit, grievance: grievance, emergency: emergency, major: major,
      allowed: major && !(context && context.reason === 'post_election'), severe: major && (grievance >= 75 || falls >= 3 || emergency)};
  }

  function daszynskiUnavailable(Q) {
    const S = Q.S;
    // Z — 1.97: from January 1931 Daszyński is ill and has withdrawn from the leadership (the flag is set only from 1931).
    if (Q.daszynski_left_adviser_pool) return L('Ignacy Daszyński is ill and has withdrawn from the leadership of the party.', 'Ignacy Daszyński jest chory i wycofał się z kierownictwa partii.');
    if (Q.polish_presidency && Q.polish_presidency.current && Q.polish_presidency.current.holder_id === 'ignacy_daszynski') {
      return L('Ignacy Daszyński is President.', 'Ignacy Daszyński jest prezydentem.');
    }
    if (S.parliament.speaker && S.parliament.speaker.person_id === 'ignacy_daszynski') {
      return L('Ignacy Daszyński is Marshal of the Sejm.', 'Ignacy Daszyński jest marszałkiem Sejmu.');
    }
    return '';
  }

  // An expert whose own cabinet fell is not proposed again (decision 3), also while that cabinet is
  // still caretaker during the formation of its successor.
  function expertFallen(S, candidateId) {
    // Z — 1.54: the one non-party premier of chapter II stays a candidate after a fall of his cabinet (P).
    if (laterChapter(S) && candidateId === CHAPTER_TWO_EXPERT) return false;
    const current = S.cabinet;
    if (current && current.pm === candidateId && current.fell_at !== undefined && current.fell_at !== null) return true;
    return S.history.cabinets.some(c => c.pm === candidateId && c.end_reason === 'fall');
  }

  function partnersOf(offer) {
    return offer.members.filter(m => m !== 'pps').concat(offer.supporters.filter(s => s !== 'pps'));
  }

  // The premiership agreed with Piłsudski and not yet executed (16.7): the agreement of S.actors.pilsudski.
  function pilsudskiPremierAgreed(S) {
    const id = S.actors && S.actors.pilsudski && S.actors.pilsudski.agreement_id;
    const a = id ? S.agreements[id] : null;
    return !!a && a.status === 'active' && a.variant === 'pils_premier' && a.execution_started_at === null;
  }

  // Z — 0.71 (decision 4A; H: PL-1922-1926-PM-CANDIDATES): an expert stands in his period and leads a cabinet of experts; a
  // party leader leads a party cabinet in which his party is the largest club (Thugutt also the Centre-left and the broad
  // centre, as in his mission of XII 1923); a candidate of PPS also needs his faction (5A) and two partner parties in the cabinet.
  // The condition of an expert beyond his period: Sikorski only after the assassination, Śliwiński only under the Naczelnik.
  function expertRequirement(Q, candidateId) {
    const candidate = CANDIDATES[candidateId];
    if (candidate.requires === 'president_killed' && !presidentKilled(Q.S)) {
      return L('Only after the assassination of the President.', 'Dopiero po zamachu na prezydenta.');
    }
    if (candidate.requires === 'naczelnik') {
      const head = Q.polish_presidency && Q.polish_presidency.current;
      if (head && head.holder_id !== 'jozef_pilsudski') return L('Only while Piłsudski is Naczelnik.', 'Tylko gdy Piłsudski jest Naczelnikiem.');
    }
    return '';
  }

  // The non-party man the head of state proposes in this period: the first expert of the period with his conditions (8.7).
  function headCandidate(Q) {
    return EXPERTS.filter(id => expertPeriodStatus(Q, id).available)[0] || null;
  }

  // Z — 0.76 (decision 5 of 8 X 2026; P): a cabinet of experts led by another man than the Naczelnik's own candidate goes against
  // Piłsudski and needs talks: when PPS submits such an offer, its relation with Piłsudski falls by 5 and the talks cost 1 R.
  // Only while the Naczelnik appoints the cabinet and the party model keeps that relation.
  const AGAINST_NACZELNIK = Object.freeze({relation: 5, cash: 1});
  function againstNaczelnik(Q, draft) {
    const S = Q.S, head = Q.polish_presidency && Q.polish_presidency.current;
    if ((head && head.office_id === 'prezydent_rp') || !S.actors || S.actors.relations.pilsudski === undefined) return false;
    const config = CONFIGURATIONS[draft.configuration_id], candidate = CANDIDATES[draft.candidate_id], own = headCandidate(Q);
    return !!config && !!config.expert && draft.pps_mode !== 'opposition' && !!own && !!candidate && !candidate.party &&
      draft.candidate_id !== own && draft.candidate_id !== 'pilsudski';
  }

  function payAgainstNaczelnik(Q, draft, negotiationId) {
    if (!againstNaczelnik(Q, draft)) return false;
    const S = Q.S;
    changeRelation(Q, 'pilsudski', -AGAINST_NACZELNIK.relation, 'against_naczelnik:' + negotiationId);
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - AGAINST_NACZELNIK.cash);
    S.history.reasons.push({t: Q.time, kind: 'against_naczelnik', negotiation_id: negotiationId, candidate_id: draft.candidate_id,
      relation: -AGAINST_NACZELNIK.relation, cash: -AGAINST_NACZELNIK.cash});
    return true;
  }

  function expertPeriodStatus(Q, candidateId) {
    const S = Q.S;
    if (expertFallen(S, candidateId)) return {available: false, reason: L('His cabinet has fallen.', 'Jego gabinet upadł.')};
    if (!inWindow(candidateId, Q.time, S)) return {available: false, reason: L('Not a candidate in this period.', 'W tym okresie nie kandyduje.')};
    const requirement = expertRequirement(Q, candidateId);
    return requirement ? {available: false, reason: requirement} : {available: true, reason: ''};
  }

  function leaderStatus(Q, candidateId, draft) {
    const S = Q.S, candidate = CANDIDATES[candidateId], config = CONFIGURATIONS[draft.configuration_id];
    if (config.expert) return {available: false, reason: L('A cabinet of experts has a non-party prime minister.', 'Gabinet fachowców ma bezpartyjnego premiera.')};
    const offer = buildCabinetOffer(Q, Object.assign({}, draft, {candidate_id: candidateId}), {});
    if (offer.members.indexOf(candidate.party) < 0) return {available: false, reason: L('His party is not in this cabinet.', 'Jego partii nie ma w tym gabinecie.')};
    if (seatsOf(S, candidate.party) <= 0) return {available: false, reason: L('His party has no MPs.', 'Jego partia nie ma posłów.')};
    const largest = offer.members.every(m => seatsOf(S, m) <= seatsOf(S, candidate.party));
    // Z — 2.46: the partner that refused a prime minister of PPS, or got the office from us, leads the cabinet though PPS is larger.
    if (candidate.party === 'pps' && offer.members.some(m => premierRefused(S, m))) {
      return {available: false, reason: premierRefusedWhy(S, offer.members.filter(m => premierRefused(S, m))[0])};
    }
    const given = premierRefused(S, candidate.party);
    const broadMission = candidateId === 'thugutt' && ['centre_left', 'broad_centre'].indexOf(draft.configuration_id) >= 0 && !laterChapter(S);
    if (!largest && !broadMission && !given) {
      return {available: false, reason: L(ACTOR_PROFILES[candidate.party].name + ' is not the largest club of this cabinet.',
        actorName(candidate.party) + ' nie jest największym klubem tego gabinetu.')};
    }
    const withCommunists = COMMUNIST_CONFIGURATIONS.indexOf(draft.configuration_id) >= 0;
    if (candidate.party === 'pps') {
      if (candidateId === 'daszynski') {
        const blocked = daszynskiUnavailable(Q);
        if (blocked) return {available: false, reason: blocked};
      } else if (candidateId === 'niedzialkowski') {
        if (rules.chapterNumber(S) < 3) return {available: false, reason: L('Only in chapter III.', 'Tylko w rozdziale III.')};
        if (!daszynskiUnavailable(Q)) return {available: false, reason: L('Ignacy Daszyński leads the party.', 'Partią kieruje Ignacy Daszyński.')};
        if (withCommunists) return {available: false, reason: L('In a cabinet with the communists the candidate of the Left of PPS leads.', 'W rządzie z komunistami premierem jest kandydat Lewicy PPS.')};
      } else {
        const faction = S.actors.pps.factions ? S.actors.pps.factions[candidate.faction] : null;
        const strength = faction ? faction.strength : 0;
        if (!faction || faction.split || faction.resigned) {
          return {available: false, reason: L('His faction has left the party.', 'Jego frakcja odeszła z partii.')};
        }
        // Z — 2.02: in chapter III a cabinet with the communists takes the candidate of the Left whatever its strength.
        if (strength < FACTION_CANDIDATE_STRENGTH && !(candidateId === 'czapinski' && withCommunists && rules.chapterNumber(S) >= 3)) {
          return {available: false, reason: L('His faction has ' + Math.round(strength) + '% of the party; it needs ' + FACTION_CANDIDATE_STRENGTH + '%.',
            'Jego frakcja jest w partii za słaba.')};
        }
      }
      // The partner parties in the cabinet count, not the outside support of the minorities, which the summary sets later.
      // Z — 2.02 (the user's decision of 20 XII 2026): in chapter III the largest club of the cabinet gives the premier with one partner too.
      if (!config.majority_alone && rules.chapterNumber(S) < 3 && offer.members.filter(m => m !== 'pps').length < 2) {
        return {available: false, reason: L('A prime minister of PPS needs at least two partner parties in the cabinet.',
          'Premier z PPS wymaga co najmniej dwóch partii partnerskich w gabinecie.')};
      }
    }
    // Z — 2.03 (decision 9): after the final verdict of the Brest trial Witos is abroad until the camp no longer governs (PolishSecurity.witosSettle).
    if (candidateId === 'witos' && globalThis.PolishSecurity && globalThis.PolishSecurity.witosAbroad && globalThis.PolishSecurity.witosAbroad(Q)) {
      return {available: false, reason: L('Wincenty Witos is abroad after the verdict of the Brest trial.', 'Wincenty Witos jest za granicą po wyroku w procesie brzeskim.')};
    }
    if (candidateId === 'thugutt' && !given && (relation(S, 'psl_wyzwolenie') < 60 || relation(S, 'psl_piast') < 55)) {
      return {available: false, reason: L('Needs relations of 60 with PSL Wyzwolenie and 55 with PSL Piast.',
        'Wymaga dobrych stosunków z oboma stronnictwami ludowymi.')};
    }
    return {available: true, reason: ''};
  }

  function candidateStatus(Q, candidateId, draft) {
    const S = Q.S, candidate = CANDIDATES[candidateId];
    const config = CONFIGURATIONS[draft.configuration_id];
    if (!candidate) return {available: false, reason: L('Unknown candidate.', 'Nieznany kandydat.')};
    if (config.candidate && config.candidate !== candidateId) {
      return {available: false, reason: L('This cabinet is led by ' + CANDIDATES[config.candidate].name + '.',
        'Na czele tego gabinetu stoi ' + CANDIDATES[config.candidate].name + '.')};
    }
    if (config.candidate === candidateId) return ownCandidateStatus(Q, draft.configuration_id);
    if (candidate.config_only && !(laterChapter(S) && candidateId === CHAPTER_TWO_EXPERT)) {
      return {available: false, reason: L('He leads only his own cabinet: ' + configName(candidate.config_only) + '.',
        'Stoi tylko na czele własnego gabinetu: ' + configName(candidate.config_only) + '.')};
    }
    if (candidateId === 'pilsudski') {
      if (!pilsudskiPremierAgreed(S)) {
        return {available: false, reason: L('Only after an agreed premiership with Piłsudski (16.7).', 'Tylko po uzgodnieniu premierostwa z Piłsudskim.')};
      }
      if ((S.actors.relations.pilsudski || 0) < 65) {
        return {available: false, reason: L('Needs a relation of 65 with Piłsudski: without it he withdraws his consent.',
          'Bez przyjaznych stosunków z nami Piłsudski wycofuje zgodę.')};
      }
      return {available: true, reason: ''};
    }
    if (!candidate.party) {
      const partyRole = !config.expert && partyWindow(candidateId, Q.time);
      const period = partyRole ? {available: true, reason: ''} : expertPeriodStatus(Q, candidateId);
      if (!period.available) return period;
      if (config.expert) {
        const own = headCandidate(Q);
        if (againstNaczelnik(Q, Object.assign({}, draft, {candidate_id: candidateId})) && Q.S.party_orgs.cash < AGAINST_NACZELNIK.cash) {
          return {available: false, reason: L('The talks against the Naczelnik’s own candidate (' + CANDIDATES[own].name + ') cost ' +
            AGAINST_NACZELNIK.cash + ' R; PPS has ' + rules.num(Q.S.party_orgs.cash, 1) + ' R.', 'Rokowania wbrew kandydatowi Naczelnika (' +
            CANDIDATES[own].name + ') kosztują ' + AGAINST_NACZELNIK.cash + ' jednostkę środków, a PPS ma tylko ' + rules.num(Q.S.party_orgs.cash, 1) + '.')};
        }
        return period;
      }
      // A party cabinet takes a non-party premier only when none of its party leaders can lead it (P).
      if (CANDIDATE_ORDER.some(id => CANDIDATES[id].party && leaderStatus(Q, id, draft).available)) {
        return {available: false, reason: L('A party cabinet is led by the leader of its largest party.', 'Gabinet partyjny prowadzi lider jego największej partii.')};
      }
      // Z — 1.54: in chapter II the non-party premier of the President leads such a cabinet without the stances of 1922–1926.
      if (laterChapter(S) && candidateId === CHAPTER_TWO_EXPERT) return period;
      // Z — 0.88 (decision 4A of 24 X 2026; P): a non-party man leads a party cabinet only when every party of it backs him
      // (EXPERT_STANCES) — Grabski, the candidate of the centre and the right, never leads a cabinet with PPS.
      const backing = EXPERT_STANCES[candidateId] ? EXPERT_STANCES[candidateId].for : [];
      const notBacking = config.members.filter(m => backing.indexOf(m) < 0);
      if (notBacking.length) {
        return {available: false, reason: L('A non-party prime minister of a party cabinet needs the backing of all its parties; not backed by: ' +
          listNames(notBacking) + '.', 'Bezpartyjny premier gabinetu partyjnego potrzebuje poparcia wszystkich jego partii; nie popiera go: ' + listNames(notBacking) + '.')};
      }
      return period;
    }
    return leaderStatus(Q, candidateId, draft);
  }

  // The candidates of one offer in the order of the step "prime minister": those who can lead it, and, greyed, the leaders
  // of its parties and the experts of the period who cannot.
  function candidateOptions(Q, draft) {
    const config = CONFIGURATIONS[draft.configuration_id];
    const ids = CANDIDATE_ORDER.concat(pilsudskiPremierAgreed(Q.S) ? ['pilsudski'] : []);
    const members = config.expert ? [] : config.members;
    const ppsLargest = members.indexOf('pps') >= 0 && members.every(m => seatsOf(Q.S, m) <= seatsOf(Q.S, 'pps'));
    return ids.filter(id => !CANDIDATES[id].chapter || rules.chapterNumber(Q.S) >= CANDIDATES[id].chapter).map(id => {
      const status = candidateStatus(Q, id, draft), candidate = CANDIDATES[id];
      // The faction candidates of PPS are shown only when PPS could give the premier at all (the largest club).
      const faction = candidate.party === 'pps' && id !== 'daszynski' && id !== 'niedzialkowski';
      const own = !!candidate.party && !config.expert && config.members.indexOf(candidate.party) >= 0 && (!faction || ppsLargest);
      const period = !candidate.party && id !== 'pilsudski' && (!candidate.config_only || laterChapter(Q.S)) && inWindow(id, Q.time, Q.S) && config.expert;
      return {id: id, available: status.available, reason: status.reason, shown: status.available || own || period};
    }).filter(o => o.shown);
  }

  // Automatic portfolios (decision 4): PPS takes its claim, partners their first free preferred
  // portfolio (8.6; since 0.88 also their second one, PORTFOLIO_FALLBACKS), the larger club first; the rest go to non-party
  // experts. One owner each.
  // Z — 2.46: `given` — the portfolios PPS gave up to a partner that feared a prime minister of PPS ({portfolio: party}).
  function allocatePortfolios(S, config, members, claim, given) {
    const owner = {};
    if (config.portfolio_map) {
      for (const key of Object.keys(config.portfolio_map)) {
        const who = config.portfolio_map[key];
        owner[key] = members.indexOf(who) >= 0 ? who : 'expert';
      }
    } else if (config.majority_alone && members.indexOf('pps') >= 0) {
      for (const key of PORTFOLIOS) owner[key] = 'pps';
    } else {
      for (const key of Object.keys(given || {})) if (members.indexOf(given[key]) >= 0) owner[key] = given[key];
      const content = PORTFOLIOS.map(key => owner[key]).filter(Boolean);
      if (members.indexOf('pps') >= 0) for (const key of claim || []) if (PORTFOLIOS.indexOf(key) >= 0 && !owner[key]) owner[key] = 'pps';
      const order = members.filter(m => m !== 'pps').sort((a, b) => seatsOf(S, b) - seatsOf(S, a) || compareId(a, b));
      for (const member of order) {
        if (content.indexOf(member) >= 0) continue;
        const free = ownPortfolios(member).filter(key => !owner[key])[0];
        if (free) owner[free] = member;
      }
      // Z — 1.22 (decision 4A of 22 XI 2026): the portfolios nobody claimed go to the partners in turn, the larger club first (the KPP
      // asks for none; without partners they go to PPS). Military Affairs stays with a non-party general: the ministers of military
      // affairs of 1918–1926 were serving generals (a gameplay rule; the source is TBD).
      // Z — 2.22 (K2C, P): a minister of the KPP takes Industry and Trade, or the first portfolio left free.
      if (members.indexOf('kpp') >= 0) {
        const free = KPP_PORTFOLIO_ORDER.filter(key => !owner[key])[0];
        if (free) owner[free] = 'kpp';
      }
      const takers = order.filter(m => m !== 'kpp');
      const rest = takers.length ? takers : (members.indexOf('pps') >= 0 ? ['pps'] : []);
      let turn = 0;
      for (const key of PORTFOLIOS) {
        if (owner[key] || key === 'reichswehr' || !rest.length) continue;
        owner[key] = rest[turn % rest.length];
        turn += 1;
      }
    }
    // One owner for each of the nine portfolios, always in the same order.
    const ordered = {};
    for (const key of PORTFOLIOS) ordered[key] = owner[key] || 'expert';
    return ordered;
  }

  function buildCabinetOffer(Q, draft, context) {
    const config = CONFIGURATIONS[draft.configuration_id];
    const mode = config.expert && draft.pps_mode === 'member' ? 'external_support' : draft.pps_mode;
    // Z — 2.22 (K2C): with the switch the KPP backs the cabinet from outside instead of sitting in it.
    const kppOut = kppSupportOn(Q.S, draft);
    const members = config.expert ? [] : (mode === 'member' ? config.members.slice() : config.members.filter(m => m !== 'pps')).filter(m => !kppOut || m !== 'kpp');
    const candidate = CANDIDATES[draft.candidate_id] || CANDIDATES.nowak;
    const supporters = [];
    if (mode === 'external_support') supporters.push('pps');
    const clubs = minorityClubs(draft);
    supporters.push(...clubs);
    if (kppOut) supporters.push('kpp');
    const offer = {by: 'pps', kind: 'cabinet', configuration_id: draft.configuration_id, candidate_id: draft.candidate_id, pps_mode: mode,
      members: members, supporters: supporters, t: Q.time,
      programme: copy(config.expert ? candidate.programme : config.programme),
      portfolios: allocatePortfolios(Q.S, config, members, mode === 'member' ? draft.portfolio_claim : [], draft.given),
      minority_terms: [], minority_concessions: {}, gates: offerGates(Q.S, config, kppOut, Q.time), lead_party: candidate.party,
      stabilisation_terms: stabilisationTermsOpen(draft, Q) ? draft.stabilisation_terms || 'none' : 'none',
      context: context || {}};
    settleConcessions(Q.S, offer, clubs);
    return offer;
  }

  // Z — 0.88 (decision 2A): the minority clubs PPS asks for support — both with the older switch, or those chosen one by one.
  function minorityClubs(draft) {
    const config = CONFIGURATIONS[draft.configuration_id];
    if (!config || !config.minority_support) return [];
    if (Array.isArray(draft.minority_clubs)) return SEGMENTS.filter(id => draft.minority_clubs.indexOf(id) >= 0);
    return draft.seek_minority_support ? SEGMENTS.slice() : [];
  }

  // For each club asked: the cheapest of its concessions after which it agrees; without one, the largest (which it refuses).
  function settleConcessions(S, offer, clubs) {
    const bloc = rules.pairActive(S, 'worker_peasant', 'federalism') && offer.by === 'pps' &&
      (LEFT_CONFIGURATIONS.indexOf(offer.configuration_id) >= 0 || offer.configuration_id === 'centre_left');
    for (const club of clubs) {
      const list = bloc ? ['bloc'] : CLUB_CONCESSIONS[club];
      let chosen = list[list.length - 1];
      for (const id of list) {
        offer.minority_concessions[club] = id;
        if (evaluateCabinetPartner(S, club, offer).accept) { chosen = id; break; }
      }
      offer.minority_concessions[club] = chosen;
    }
    const terms = [];
    for (const club of clubs) for (const term of MINORITY_CONCESSIONS[offer.minority_concessions[club]].terms) if (terms.indexOf(term) < 0) terms.push(term);
    offer.minority_terms = terms;
  }

  // Offers of other parties: Chjeno-Piast led by Witos, or experts tolerated by the clubs that sign.
  function npcOffer(Q, configId, candidateId) {
    const config = CONFIGURATIONS[configId];
    const candidate = CANDIDATES[candidateId];
    return {by: 'npc', kind: 'cabinet', configuration_id: configId, candidate_id: candidateId, pps_mode: 'opposition',
      members: config.expert ? [] : config.members.slice(), supporters: [],
      programme: copy(config.expert ? candidate.programme : config.programme),
      portfolios: allocatePortfolios(Q.S, config, config.expert ? [] : config.members, []),
      minority_terms: [], gates: [], lead_party: config.expert ? null : config.lead_party, context: {}};
  }

  // Z — 0.61 (decision 4A; P): PPS buys its portfolios with influence points: its share of the cabinet's seats × 100, plus
  // 10 when the other members have no majority without it. Labour costs 10, Interior and the Treasury 20, the others 10.
  // A partner keeps its preferred portfolio when it would refuse without it (decision of 0.61); otherwise PPS may take it
  // and the screen shows the partner's lower score.
  const PORTFOLIO_COSTS = Object.freeze({labor: 10, interior: 20, finance: 20, economic: 10, justice: 10, agriculture: 10,
    reichswehr: 10, education: 10, foreign: 10});
  const PIVOT_BONUS = 10;
  // Z — 1.33 (reformism; the user's decision f of 25 XI 2026): the shadow cabinet — a party that prepares its ministers ahead brings
  // 20 influence points more to the formation, enough for one more portfolio.
  const SHADOW_CABINET_POINTS = 20;
  const DEFAULT_CLAIMS = Object.freeze(['labor', 'economic']);
  // Z — 2.45 (point 7 of the approved proposal of 1 I 2027): under a premier of ours the card marks Labour and the Interior at once.
  const PREMIER_CLAIMS = Object.freeze(['labor', 'interior']);

  function influencePoints(Q, draft) {
    const S = Q.S, config = CONFIGURATIONS[draft.configuration_id];
    const total = seatsOfList(S, config.members), pps = seatsOf(S, 'pps');
    if (!total || config.members.indexOf('pps') < 0) return {points: 0, share: 0, pivotal: false};
    const share = Math.round(100 * pps / total);
    const pivotal = total - pps < majorityRequired(S);
    const shadow = rules.profileActive(S, 'reformism') ? SHADOW_CABINET_POINTS : 0;
    return {points: share + (pivotal ? PIVOT_BONUS : 0) + shadow, share: share, pivotal: pivotal, shadow: shadow};
  }

  function claimCost(claim) {
    return (claim || []).reduce((n, key) => n + (PORTFOLIO_COSTS[key] || 0), 0);
  }

  // PPS chooses its portfolios only as a member of a cabinet whose portfolios are not fixed.
  function portfolioChoiceOpen(draft) {
    const config = CONFIGURATIONS[draft.configuration_id];
    return draft.pps_mode === 'member' && !config.expert && !config.majority_alone && !config.portfolio_map;
  }

  // Z — 1.93 (decision 2B): one of the generals of Piłsudski holds Military Affairs since the settlement of a coup (polish_security.js).
  const campGeneral = S => !!(S.actors && S.actors.pilsudski && S.actors.pilsudski.camp_post);

  // Whether PPS can take one more portfolio: enough points left, and no partner that loses its preferred portfolio by
  // it would fall below 60. `note` names the partners that lose their portfolio and still agree.
  function portfolioStatusFor(Q, draft, key, context) {
    const S = Q.S;
    const claim = draft.portfolio_claim || [];
    if (claim.indexOf(key) >= 0) return {available: true, held: true, reason: '', note: ''};
    // Z — 0.93 (decision 5A of 24 X 2026), 2.27: PPS does not take Foreign Affairs; the premier decides on foreign policy, so its card
    // belongs to our premier and not to the ministry (PolishForeign; P).
    if (key === 'foreign') return {available: false, held: false, note: '', reason: L('The premier decides on foreign policy.', 'O polityce zagranicznej decyduje premier.')};
    // Z — 1.93 (decision 2B of 13 XII 2026): after the settlement of a coup a general of Piłsudski holds Military Affairs.
    if (key === 'reichswehr' && campGeneral(S)) return {available: false, held: false, note: '', reason: L('Military Affairs are held by a general of Piłsudski.', 'Sprawy Wojskowe objął generał Piłsudskiego.')};
    // Z — 2.46: with the office of prime minister PPS gave up to a partner that feared our prime minister, the agreement gives PPS two portfolios.
    if (premierGiven(S, draft) && claim.length >= HESITATION.portfolios) {
      return {available: false, held: false, note: '', reason: L('We have agreed on two portfolios.', 'Umówiliśmy się na dwa resorty.')};
    }
    const left = influencePoints(Q, draft).points - claimCost(claim);
    const cost = PORTFOLIO_COSTS[key];
    if (cost > left) {
      return {available: false, held: false, note: '', reason: L('Not enough influence points: ' + left + ' left, it costs ' + cost + '.',
        'Za mało punktów wpływu: zostało ' + left + ', a ten resort kosztuje ' + cost + '.')};
    }
    const before = buildCabinetOffer(Q, draft, context);
    const after = buildCabinetOffer(Q, Object.assign({}, draft, {portfolio_claim: claim.concat([key])}), context);
    const losers = before.members.filter(m => m !== 'pps' && portfolioFit(m, before) === 100 && portfolioFit(m, after) < 100)
      .map(m => ({id: m, was: evaluateCabinetPartner(S, m, before).score, now: evaluateCabinetPartner(S, m, after).score}));
    const blocking = losers.filter(l => l.now < FORMATION_THRESHOLD)[0];
    if (blocking) {
      return {available: false, held: false, note: '', reason: L('Without it ' + ACTOR_PROFILES[blocking.id].name + ' would refuse to enter the cabinet.',
        'Bez niego ' + actorName(blocking.id) + ' nie wejdzie do rządu.')};
    }
    return {available: true, held: false, reason: '', note: losers.map(l => L(ACTOR_PROFILES[l.id].name + ' loses its portfolio, but still agrees.',
      actorName(l.id) + ' traci swój resort, ale nadal się zgadza.')).join(' ')};
  }

  // The first of Labour and Industry and Trade that PPS can take; none when neither is possible.
  function defaultClaim(Q, draft, context) {
    if (!portfolioChoiceOpen(draft)) return [];
    const empty = Object.assign({}, draft, {portfolio_claim: []});
    if ((CANDIDATES[draft.candidate_id] || {}).party === 'pps') {
      const claim = PREMIER_CLAIMS.reduce((list, key) => (portfolioStatusFor(Q, Object.assign({}, draft, {portfolio_claim: list}), key, context).available ? list.concat([key]) : list), []);
      if (claim.length) return claim;
    }
    return DEFAULT_CLAIMS.filter(key => portfolioStatusFor(Q, empty, key, context).available).slice(0, premierGiven(Q.S, draft) ? HESITATION.portfolios : 1);
  }

  // A score on the screen is cut to a whole number, so 59.9 never reads as an accepted 60.
  function shownScore(score) {
    return Math.floor(score + 1e-9);
  }

  // How a club outside the agreement votes on the budget and on a dismissal (decision 7): its view
  // of the cabinet programme from relation and programme fit, 0–100; below 40 it votes against,
  // otherwise it abstains. KPP and "Inne" abstain; neutral abstentions are never votes for.
  // Z — 1.26 (decision 1A of 22 XI 2026): a club whose view of a programme is below this votes against it instead of abstaining —
  // on a cabinet, on a bill and on a dismissal (until 1.25 below 40; 45 rather than 50 so as not to overdo it, the user's note). PPS itself keeps 40 for its own default vote.
  const VOTE_AGAINST_BELOW = 45;
  // Z — 2.46: for a year after Piłsudski gave way to the Centrolew (1931) BBWR abstains on the budget and on a dismissal (PolishSecurity.campTolerates).
  const campTolerant = S => !!(globalThis.PolishSecurity && globalThis.PolishSecurity.campTolerates && globalThis.PolishSecurity.campTolerates(S));
  function programmeStance(S, clubId, offer) {
    if (!ACTOR_PROFILES[clubId]) return null;
    if (clubId === 'bbwr' && campTolerant(S)) return 50;
    return clip((0.25 * offerRelation(S, clubId, offer) + 0.35 * programFit(clubId, offer.programme, offer.kind === 'bill')) / 0.60, 0, 100);
  }

  // 17.16.8 (P, stage 8): the ten test MPs of Piast who left a cabinet with the right in XII 1923 keep their
  // declaration inside the 70 seats of their club: they vote against an offer or a cabinet with ZLN until a land
  // guarantee is carried out (the episode piast_split_1923 of S.politics).
  function piastDissidents(S) {
    const episode = S.politics && S.politics.episodes ? S.politics.episodes.filter(e => e.id === 'piast_split_1923' && e.status === 'split')[0] : null;
    return episode && episode.restored_at === null ? episode.seats : 0;
  }

  function forecast(Q, offer, supporting, against) {
    const S = Q.S;
    const lines = [];
    let yes = 0, no = 0, abstain = 0;
    const dissidents = offer.members.indexOf('zln') >= 0 ? piastDissidents(S) : 0;
    for (const club of S.parliament.clubs) {
      let vote;
      if (supporting.indexOf(club.id) >= 0) vote = 'yes';
      else if ((against || []).indexOf(club.id) >= 0) vote = 'no';
      else if (club.id === 'kpp' || club.id === 'other' || (club.id === 'bbwr' && campTolerant(S))) vote = 'abstain';
      else if (club.id === 'pps') vote = offer.by === 'pps' ? 'abstain' : 'no';
      // Z — 0.71 (decision 3A): the historical opponents of a non-party premier vote against his cabinet.
      else if (expertOffer(offer) && expertStance(club.id, offer.candidate_id) === 'against') vote = 'no';
      else {
        // A club without a profile (a splinter club of stage 5) abstains (P).
        const stance = programmeStance(S, club.id, offer);
        vote = stance !== null && stance < VOTE_AGAINST_BELOW ? 'no' : 'abstain';
      }
      if (club.id === 'psl_piast' && vote === 'yes' && dissidents > 0) {
        yes += club.seats - dissidents; no += dissidents;
        lines.push({club: club.id, seats: club.seats - dissidents, vote: vote}, {club: 'psl_piast_dissidents', seats: dissidents, vote: 'no'});
        continue;
      }
      if (vote === 'yes') yes += club.seats; else if (vote === 'no') no += club.seats; else abstain += club.seats;
      lines.push({club: club.id, seats: club.seats, vote: vote});
    }
    // Z — 0.67 (decision 1A of 7 X 2026; P on the background of PL-1922-MINORITY-VOTES): a cabinet without PSL Piast that
    // has more votes for than against only thanks to the minority representations is opposed by the Polish clubs of the
    // centre and the right outside it, as after the election of Narutowicz with the votes of the minorities in 1922.
    const minorityYes = lines.filter(l => SEGMENTS.indexOf(l.club) >= 0 && l.vote === 'yes').reduce((n, l) => n + l.seats, 0);
    let minorityReaction = false;
    if (minorityYes > 0 && supporting.indexOf('psl_piast') < 0 && yes - minorityYes <= no) {
      for (const line of lines) {
        if (MINORITY_VOTE_OPPONENTS.indexOf(line.club) >= 0 && line.vote === 'abstain') {
          line.vote = 'no';
          line.minority_reaction = true;
          abstain -= line.seats;
          no += line.seats;
          minorityReaction = true;
        }
      }
    }
    const majority = yes >= majorityRequired(S);
    return {yes: yes, no: no, abstain: abstain, majority: majority, viable: majority || yes > no, lines: lines, minority_reaction: minorityReaction};
  }

  const MINORITY_VOTE_OPPONENTS = Object.freeze(['psl_piast', 'npr', 'pschd', 'zln']);

  // Z — 0.88 (decision 2A of 24 X 2026): the first budget of a cabinet of PPS — the vote on its first revenue package
  // (17.16.4, CABINET_PROFILES of PolishProjects: a progressive tax, +2, for the cabinets of the left; a broader tax base, 0,
  // for the others). The clubs vote as on a law of the cabinet (C4): its members and signed supporters for, unless it crosses
  // their red line; the others by their view of a fiscal programme at that position. Until 0.88 a minority cabinet passed the
  // formation and then fell every three months over its refused budget.
  const LEFT_BUDGETS = Object.freeze(['pps_majority', 'left_minority', 'left_labour', 'centre_left', 'united_left', 'workers_front']);
  const budgetPosition = configId => (LEFT_BUDGETS.indexOf(configId) >= 0 ? 2 : 0);

  function budgetForecast(Q, offer, supporting) {
    const S = Q.S, position = budgetPosition(offer.configuration_id);
    const bill = {by: 'npc', kind: 'bill', programme: {fiscal: position}, flags: [], members: offer.members.slice(), supporters: supporting.slice(),
      lead_party: offer.lead_party || null, minority_terms: [], portfolios: offer.portfolios, configuration_id: offer.configuration_id};
    let yes = 0, no = 0, abstain = 0;
    for (const club of S.parliament.clubs) {
      let vote;
      if (club.id === 'pps') vote = 'yes';
      else if (club.id === 'kpp' || !ACTOR_PROFILES[club.id] || (club.id === 'bbwr' && campTolerant(S))) vote = 'abstain';
      else if (redLineViolations(club.id, bill).length) vote = 'no';
      else if (supporting.indexOf(club.id) >= 0) vote = 'yes';
      else {
        const stance = programmeStance(S, club.id, bill);
        vote = stance >= 60 ? 'yes' : stance < VOTE_AGAINST_BELOW ? 'no' : 'abstain';
      }
      if (vote === 'yes') yes += club.seats; else if (vote === 'no') no += club.seats; else abstain += club.seats;
    }
    return {position: position, yes: yes, no: no, abstain: abstain, passes: yes > no};
  }

  // Z — 1.10 (the user's note of 8 XI 2026): no counts of the first budget; only a warning when it would fail.
  function budgetText(budget) {
    if (!budget || budget.passes) return '';
    return '<br>' + L('Its first budget would fail without the votes of PSL Piast or of the minorities, and the cabinet would resign over it.',
      'Jego pierwszy budżet nie przejdzie bez głosów PSL „Piast” albo mniejszości, a wtedy rząd poda się do dymisji.');
  }
  // Z — 0.67 (decision 3A of 7 X 2026; P): after the election of 1922 a cabinet with PPS needs a good election result — its
  // own clubs, without the minority representations, need 185 MPs (178 historically for PPS, PSL Wyzwolenie, PSL Piast
  // and NPR; 175–181 in the test campaigns, 185–186 with a joint list and a campaign).
  const POST_ELECTION_OWN_SEATS = 185;

  // 9.6: the broader agreement with the KPP, on its three rules (legal vote, no forced merger, agreed end of strikes),
  // unlocked the offers united_left and workers_front until 1.19; they still need the gates, the partners and the votes of 8.6
  // (stage 8, fix 1: until then the two offers were never available).
  // Z — 1.19 (decision 4A of 22 XI 2026) opened them at good relations with the KPP (50 or more).
  // Z — 1.37 (decision D1A of 25 XI 2026): in chapter I no cabinet with the KPP is formed. The KPP has a club of two MPs, and even
  // with very friendly relations of all the partners neither cabinet had realistic support in the Sejm at any of six dates measured
  // from 1922 to 1927 (after the election a cabinet with PPS needs 185 MPs of its own clubs; the whole left with the communists has
  // about 105). The separate threshold of 50 is gone; the gates of the two cabinets (65 and 70) stay for the later chapters.
  // The front with the KPP is prepared only in a later chapter (the name of 9.6 is kept).
  function kppFrontPrepared(S) {
    return !!(S.chapter && S.chapter.number > 1);
  }
  const SEATS_GENITIVE_PL = Object.freeze(['', 'jednego posła', 'dwóch posłów', 'trzech posłów', 'czterech posłów', 'pięciu posłów', 'sześciu posłów',
    'siedmiu posłów', 'ośmiu posłów', 'dziewięciu posłów', 'dziesięciu posłów']);
  const SEATS_EN = Object.freeze(['', 'one MP', 'two MPs', 'three MPs', 'four MPs', 'five MPs', 'six MPs', 'seven MPs', 'eight MPs', 'nine MPs', 'ten MPs']);
  function kppCabinetReason(S) {
    const n = seatsOf(S, 'kpp');
    if (n <= 0) return L('The communists have no MPs in the Sejm; such a cabinet has no chance of a majority.', 'Komuniści nie mają w Sejmie posłów; taki rząd nie ma szans na większość.');
    return L('The communists have only ' + (SEATS_EN[n] || n + ' MPs') + ' in the Sejm; such a cabinet has no chance of a majority.',
      'Komuniści mają w Sejmie tylko ' + (SEATS_GENITIVE_PL[n] || n + ' ' + rules.plural(n, 'posła', 'posłów', 'posłów')) + '; taki rząd nie ma szans na większość.');
  }

  // ---- Z — 1.46 (decisions R1A and R2 "between A and B" of 28 XI 2026): PPS in a cabinet in chapter I -----------------------------
  // In chapter I PPS enters a cabinet only in the broad cabinet of Skrzyński (its window XI 1925 – V 1926; historically PPS sat in it
  // from 20 XI 1925 until it left on 20 IV 1926), or, rarely and against history, in a centre-left cabinet with PSL Wyzwolenie, PSL
  // Piast and NPR — led by one of their leaders or by Śliwiński, the non-party candidate of the left — in a crisis of 1923–1925, when
  // the relations with all three are at least friendly (65). Other cabinets PPS can only support or tolerate. A later chapter
  // (S.chapter.number > 1) or S.chapter.cabinet_rule 'open' (the fixtures of the tests) lifts the rule. Game values.
  const CHAPTER_ONE_CENTRE_LEFT = Object.freeze({from: rules.timeOf(1923, 1), to: rules.timeOf(1925, 12), relation: 65,
    partners: Object.freeze(['psl_wyzwolenie', 'psl_piast', 'npr'])});
  const WITH_PARTY_PL = Object.freeze({psl_wyzwolenie: 'PSL „Wyzwolenie”', psl_piast: 'PSL „Piast”', npr: 'Narodową Partią Robotniczą'});
  function chapterOneMemberStatus(Q, configId) {
    const S = Q.S, config = CONFIGURATIONS[configId], open = {available: true, reason: ''};
    if (!config || config.expert || config.members.indexOf('pps') < 0 || (S.chapter && (S.chapter.number > 1 || S.chapter.cabinet_rule === 'open'))) return open;
    if (configId === 'skrzynski_broad') return skrzynskiStatus(Q);
    const rule = L('In chapter I PPS enters a cabinet only in the broad cabinet of Skrzyński (autumn 1925) or, with friendly relations with PSL Wyzwolenie, PSL Piast and NPR, in a centre-left cabinet in 1923–1925.',
      'W rozdziale I PPS wchodzi do rządu tylko w szerokim gabinecie Skrzyńskiego (jesień 1925) albo, przy przyjaznych stosunkach z PSL „Wyzwolenie”, PSL „Piast” i NPR, do centrolewicy w latach 1923–1925.');
    // Z — 1.69 (decision 9A of 9 XII 2026): the general rule is not shown on step 1 (general: variantReasonText gives no reason).
    if (configId !== 'centre_left' || Q.time < CHAPTER_ONE_CENTRE_LEFT.from || Q.time > CHAPTER_ONE_CENTRE_LEFT.to) return {available: false, reason: rule, general: true};
    const cold = CHAPTER_ONE_CENTRE_LEFT.partners.filter(p => relation(S, p) < CHAPTER_ONE_CENTRE_LEFT.relation);
    if (!cold.length) return open;
    const names = cold.map(p => WITH_PARTY_PL[p]);
    return {available: false, reason: L('A centre-left cabinet needs friendly relations with ' + cold.map(p => ACTOR_PROFILES[p].name).join(', ') + '.',
      'Do centrolewicy potrzebne są przyjazne stosunki z ' + (names.length > 1 ? names.slice(0, -1).join(', ') + ' i ' + names[names.length - 1] : names[0]) + '.')};
  }

  // Z — 1.93 (decision 1A of 13 XII 2026, the user's note „W jaki sposób rząd Skrzyńskiego ma większość z nami i zapobiega Chjeno-Piastowi,
  // skoro alternatywna większość jest ugadana?”): the broad cabinet of Skrzyński needs a reason for the right to take us in — the parties of
  // Chjeno-Piast have no majority of their own, or the country is in a crisis of the currency, of credit or of the budget, whose cuts they do
  // not want to answer for alone — the major crisis of 8.6, which gated this cabinet until 1.92 (a gameplay simplification of the crisis of
  // the autumn of 1925). Otherwise the President appoints their cabinet.
  const CHJENO_PIAST = Object.freeze(['zln', 'pschd', 'psl_piast']);
  function skrzynskiReason(Q) {
    const S = Q.S;
    if (!rightMajority(S)) return 'no_majority';
    if (!S.politics.broad_over && crisisState(Q, S.negotiation ? S.negotiation.context : {}).allowed) return 'crisis';
    return null;
  }
  // Z — 2.42 (decision 1A of 1 I 2027): the spring of 1926. From March 1926, when Chjeno-Piast has a majority of its own, the broad cabinet of
  // Skrzyński holds only as long as the right wants it: it falls for certain when PPS leaves, and by itself with a chance each month, smaller once
  // PPS has voted for the cuts of the budget. Afterwards the right does not come back to a broad coalition, not even in a crisis
  // (S.politics.broad_over). Historically PPS left on 20 IV 1926, the cabinet resigned on 5 V and Witos formed his on 10 V. Game values (P).
  const BROAD_BREAK = Object.freeze({from: rules.timeOf(1926, 3), to: rules.timeOf(1926, 11), chance: 0.35, after_cuts: 0.10});
  const rightMajority = S => seatsOfList(S, CHJENO_PIAST) >= majorityRequired(S);
  function broadBreaks(S, t) {
    const c = S.cabinet;
    return rules.chapterNumber(S) === 1 && t >= BROAD_BREAK.from && t <= BROAD_BREAK.to && !!c && c.status === 'active' && c.pm === 'skrzynski' && rightMajority(S);
  }
  // The open crisis began when the right broke the broad coalition.
  const broadBroken = S => !!S.politics.broad_over && S.politics.broad_over.by === 'right' && !!S.cabinet_crisis && S.cabinet_crisis.fallen_cabinet_id === S.politics.broad_over.cabinet_id;
  function settleBroadCoalition(Q, t) {
    const S = Q.S;
    if (!broadBreaks(S, t) || S.cabinet.partner_ids.indexOf('pps') < 0) return false;
    const cuts = S.politics.cuts_1926, backed = !!cuts && cuts.status === 'stayed';
    if (!(rules.roll(S, 'skrzynski_falls:t' + t) < (backed ? BROAD_BREAK.after_cuts : BROAD_BREAK.chance))) return false;
    const id = S.cabinet.id;
    S.politics.broad_over = {t: t, cabinet_id: id, by: 'right'};
    cabinetFalls(Q, 'lost_majority');
    S.history.reasons.push({t: t, kind: 'broad_coalition_broken', cabinet_id: id, after_cuts: backed});
    writeGovernmentMirrors(Q);
    return true;
  }
  function skrzynskiStatus(Q) {
    if (skrzynskiReason(Q)) return {available: true, reason: ''};
    if (Q.S.politics.broad_over) return {available: false, reason: L('The right and PSL “Piast” no longer want to govern together with PPS.', 'Prawica i PSL „Piast” nie chcą już rządzić razem z PPS.')};
    return {available: false, reason: L('The National Democrats, the Christian Democrats and PSL “Piast” have a majority of their own, and the country is in no crisis, so they do not need us in the cabinet.',
      'Endecja, chadecja i PSL „Piast” mają razem większość, a kraj nie jest w kryzysie, więc nie potrzebują nas w rządzie.')};
  }
  const SKRZYNSKI_WHY = Object.freeze({
    no_majority: ['The National Democrats, the Christian Democrats and PSL “Piast” have no majority of their own, so they offer us a broad coalition under Skrzyński.',
      'Endecja, chadecja i PSL „Piast” nie mają razem większości, więc proponują nam szeroką koalicję pod Skrzyńskim.'],
    crisis: ['The National Democrats, the Christian Democrats and PSL “Piast” have a majority without us, but in the crisis they do not want to answer for it alone, so they offer us a broad coalition under Skrzyński.',
      'Endecja, chadecja i PSL „Piast” mają większość bez nas, ale w kryzysie nie chcą same za niego odpowiadać, więc proponują nam szeroką koalicję pod Skrzyńskim.'],
  });

  function configurationStatus(Q, configId, context) {
    const S = Q.S, config = CONFIGURATIONS[configId];
    if (!config) return {available: false, reason: L('Unknown cabinet.', 'Nieznany gabinet.')};
    if (config.npc) return {available: false, reason: L('Formed by other parties.', 'Tworzą go inne partie.')};
    // Z — 2.09 (L1A): the Stronnictwo Ludowe enters a cabinet only as a whole; the cabinet with it only after the union.
    if (config.requires === 'sl' && !slUnited(S)) return {available: false, reason: L('Only once the peasant parties have united.', 'Dopiero gdy ludowcy się zjednoczą.')};
    if (slSplit(S, config.members)) return {available: false, reason: L('The People’s Party enters a cabinet only as a whole.', 'Stronnictwo Ludowe wchodzi do rządu tylko w całości.')};
    if (spSplit(S, config.members)) return {available: false, reason: SP_CABINET_REASON()};
    if (wyzwolenieInPps(S) && config.members.indexOf('psl_wyzwolenie') >= 0) return {available: false, reason: IN_PPS_REASON()};
    // Z — 2.35 (A): the ludowcy, who left the cabinet when PPS joined the Comintern, enter no cabinet with it while it belongs there.
    // Z — 2.37: PSL Piast and the united Stronnictwo Ludowe; PSL Wyzwolenie as a separate party stayed and enters one.
    if (S.foreign && (S.foreign.comintern === 'joined' || S.foreign.comintern === 'merged') && config.members.indexOf('pps') >= 0 &&
      config.members.some(id => id === 'psl_piast' || (id === 'psl_wyzwolenie' && slUnited(S)))) {
      if (!slUnited(S)) return {available: false, reason: L('PSL Piast will not enter a cabinet with a party that belongs to the Comintern.', 'PSL „Piast” nie wejdzie do rządu z partią, która należy do Kominternu.')};
      return {available: false, reason: L('The ludowcy will not enter a cabinet with a party that belongs to the Comintern.', 'Ludowcy nie wejdą do rządu z partią, która należy do Kominternu.')};
    }
    if (coupDefeated(S) && config.members.indexOf('pps') >= 0 && config.members.indexOf('kpp') >= 0) {
      return {available: false, reason: L('After the failed coup PPS forms no cabinet with the communists.', 'Po nieudanym przewrocie PPS nie utworzy rządu z komunistami.')};
    }
    // Z — 2.06 (6B): during the civil war, and while our leaders are in prison after a defeat, PPS enters no cabinet.
    const security = globalThis.PolishSecurity;
    if (security && security.ppsBarred && security.ppsBarred(S)) return {available: false, reason: security.barredWhy(S)};
    const own = ownCandidateStatus(Q, configId);
    if (!own.available) return own;
    if (config.requires === 'kpp_preparation' && !kppFrontPrepared(S)) return {available: false, reason: kppCabinetReason(S)};
    if (config.requires === 'later_chapter' && !laterChapter(S)) return {available: false, reason: L('Only from chapter II.', 'Dopiero od rozdziału II.')};
    const chapterOne = chapterOneMemberStatus(Q, configId);
    if (!chapterOne.available) return chapterOne;
    if (config.crisis && !broadOpen(S, configId)) {
      const crisis = crisisState(Q, context);
      if (!crisis.allowed) {
        return {available: false, reason: L('Only in a real crisis: two cabinet falls within six months, a currency crisis or a credit crisis.',
          'Tylko w prawdziwym kryzysie: dwa upadki gabinetu w ciągu sześciu miesięcy, kryzys walutowy albo kredytowy.')};
      }
      if (config.crisis === 'severe' && !crisis.severe) {
        return {available: false, reason: L('Only in a severe crisis: three cabinet falls within six months.',
          'Tylko w ciężkim kryzysie: trzy upadki gabinetu w ciągu sześciu miesięcy.')};
      }
    }
    // Z — 2.22 (K1, K2C): no gate of the KPP from VIII 1935; before, its support from outside needs 65.
    const kppSupportOpen = kppSupportAllowed(S, configId) && (kppFrontLine(Q.time) || relation(S, 'kpp') >= KPP_SUPPORT_GATE);
    for (const gate of gatesOf(S, config)) {
      if (gate.actor === 'kpp' && (kppFrontLine(Q.time) || kppSupportOpen)) continue;
      if (relation(S, gate.actor) < gate.min) {
        return {available: false, reason: L('Our ' + relationsWith(S, gate.actor) + ' are too cool.', 'Nasze ' + relationsWith(S, gate.actor) + ' są zbyt chłodne.')};
      }
    }
    for (const member of config.members) {
      if (member !== 'pps' && seatsOf(S, member) <= 0) {
        return {available: false, reason: L(ACTOR_PROFILES[member].name + ' has no MPs.', actorName(member) + ' nie ma posłów.')};
      }
    }
    if (config.majority_alone && seatsOf(S, 'pps') < majorityRequired(S)) {
      return {available: false, reason: L('PPS has no majority of its own.', 'PPS nie ma własnej większości.')};
    }
    // Z — 2.22 (the user's decision of 28 XII 2026, „znieś w rozdziale IV”): in chapter IV the cabinet after an election needs only the vote of
    // the Sejm, more votes for than against, with the minorities asked for their support; the rule of 185 MPs holds in chapters I–III.
    if (context && context.reason === 'post_election' && !config.expert && config.members.indexOf('pps') >= 0 && rules.chapterNumber(S) < 4) {
      // Z — 2.22 (K2C): the KPP counts as one of our clubs also when it backs the cabinet from outside.
      const own = seatsOfList(S, config.members.concat(kppSupportOpen && config.members.indexOf('kpp') < 0 ? ['kpp'] : []));
      if (own < POST_ELECTION_OWN_SEATS) {
        // Z — 1.54: the same rule after the election of chapter II, without the year 1922 in the text.
        return {available: false, reason: L('After the election' + (laterChapter(S) ? '' : ' of 1922') + ' a cabinet with PPS needs ' + POST_ELECTION_OWN_SEATS +
          ' MPs of its own clubs, without the minority representations; this one has ' + own + '.',
          'Po wyborach' + (laterChapter(S) ? '' : ' 1922 r.') + ' rząd z PPS musi mieć dość posłów we własnych klubach, bez przedstawicieli mniejszości; temu brakuje ' + (POST_ELECTION_OWN_SEATS - own) + ' ' + rules.plural(POST_ELECTION_OWN_SEATS - own, 'posła', 'posłów', 'posłów') + '.')};
      }
    }
    if (!config.expert) {
      // A realistic chance of support: the members, with the minority representations where allowed.
      const best = buildCabinetOffer(Q, {configuration_id: configId, candidate_id: 'nowak', pps_mode: 'member',
        seek_minority_support: config.minority_support, portfolio_claim: ['labor'], kpp_support: kppSupportOpen && config.members.indexOf('kpp') < 0}, context);
      if (!forecast(Q, best, best.members.concat(best.supporters)).viable) {
        return {available: false, reason: L('No realistic parliamentary support.', 'Brak realnego poparcia w Sejmie.')};
      }
      // Z — 0.88 (decision 2A): nor without a majority for its first budget, even with the support of the minorities.
      if (!budgetForecast(Q, best, best.members.concat(best.supporters)).passes) {
        return {available: false, reason: L('No majority for its first budget, even with the support of the minorities.',
          'Brak większości dla pierwszego budżetu, nawet z poparciem mniejszości.')};
      }
    }
    return {available: true, reason: ''};
  }

  // The best alternative of one partner (8.3): feasible other offers that include it, without their
  // own need component, bounded to 0–90 and scaled; none gives 0.
  function bestAlternativeScore(Q, actorId, offer, context) {
    const S = Q.S;
    let best = 0;
    const consider = (alternative, feasible) => {
      if (!feasible) return;
      best = Math.max(best, scaledAlternative(baseScore(S, actorId, alternative)));
    };
    for (const configId of PPS_CONFIGURATIONS) {
      if (configId === offer.configuration_id || CONFIGURATIONS[configId].expert) continue;
      if (CONFIGURATIONS[configId].members.indexOf(actorId) < 0) continue;
      if (!configurationStatus(Q, configId, context).available) continue;
      const alt = buildCabinetOffer(Q, {configuration_id: configId, candidate_id: 'nowak', pps_mode: 'member',
        seek_minority_support: false, portfolio_claim: ['labor']}, context);
      consider(alt, forecast(Q, alt, alt.members).viable);
    }
    if (CONFIGURATIONS.chjeno_piast.members.indexOf(actorId) >= 0 && offer.configuration_id !== 'chjeno_piast' && !rightBarred(Q) &&
      !slSplit(S, CONFIGURATIONS.chjeno_piast.members) && !spSplit(S, CONFIGURATIONS.chjeno_piast.members)) {
      const alt = npcOffer(Q, 'chjeno_piast', 'witos');
      consider(alt, forecast(Q, alt, alt.members).viable);
    }
    if (offer.configuration_id !== 'expert' && ACTOR_PROFILES[actorId] && actorId !== 'pps') {
      const expert = npcOffer(Q, 'expert', windowExpert(Q));
      consider(expert, true);
    }
    return best;
  }

  function windowExpert(Q) {
    const S = Q.S;
    if (laterChapter(S)) return CHAPTER_TWO_EXPERT;
    // Z — 0.71: the expert of the period with his conditions (decision 4A).
    return EXPERTS.filter(id => expertPeriodStatus(Q, id).available)[0] ||
      EXPERTS.filter(id => !expertFallen(S, id))[0] || 'nowak';
  }

  // Z — 0.61: the clubs of a cabinet offer answer with the visible score of formationScoreParts, without need.
  function evaluateOffer(Q, offer, context) {
    const S = Q.S;
    const partners = offer.by === 'pps' ? partnersOf(offer) : offer.members.filter(m => m !== offer.lead_party);
    return partners.map(actorId => evaluateCabinetPartner(S, actorId, offer));
  }

  // The ranking of 8.7: the average score of the required partners (external ones too), +8 for the candidate of the
  // historical window; PPS alone with a majority counts 60. Since 0.61 it only orders the cabinets without PPS.
  function rankOf(Q, offer, evaluations) {
    // Z — 0.71 (P): the stances to a non-party premier decide who signs his support and how the clubs vote, not his rank among
    // the cabinets the head of state could appoint — each signature counts with the neutral relation of 50, as before 0.71.
    const neutral = e => expertOffer(offer) && offer.by !== 'pps' ?
      e.score - FORMATION_WEIGHTS.relation * (offerRelation(Q.S, e.actor, offer) - STANCE_VALUES.neutral) : e.score;
    const scores = evaluations.filter(e => e.accept).map(neutral);
    const average = scores.length ? scores.reduce((n, s) => n + s, 0) / scores.length : (offer.members.length === 1 && offer.members[0] === 'pps' ? 60 : null);
    if (average === null) return null;
    return average + (inWindow(offer.candidate_id, Q.time, Q.S) ? HISTORICAL_WINDOW_BONUS : 0);
  }

  // Z — 1.56 (decision 7A of 3 XII 2026): on the path C, after a settlement of the coup that changed the cabinet, no cabinet of the right is
  // formed for six months.
  function rightBarred(Q) {
    const r = Q.S.chapter_two;
    return !!r && rules.chapterNumber(Q.S) === 2 && r.path === 'C' && !!r.shadow && typeof r.shadow.no_right_until === 'number' && Q.time < r.shadow.no_right_until;
  }

  // Offers without PPS among the clubs not bound to another accepted offer (decision 7).
  function npcEntries(Q, bound, ppsAgainst) {
    const S = Q.S;
    const entries = [];
    const against = bound.concat(ppsAgainst ? ['pps'] : []);
    const chjeno = npcOffer(Q, 'chjeno_piast', 'witos');
    if (!rightBarred(Q) && !slSplit(S, chjeno.members) && !spSplit(S, chjeno.members) && chjeno.members.every(m => seatsOf(S, m) > 0 && bound.indexOf(m) < 0)) {
      const evaluations = evaluateOffer(Q, chjeno, {});
      if (evaluations.every(e => e.accept)) {
        const fc = forecast(Q, chjeno, chjeno.members, against);
        // Z — 1.58: after its competing compromise brought the cabinet down (a later chapter), the head of state appoints it first.
        const first = laterChapter(S) && S.cabinet_crisis && S.cabinet_crisis.competing === 'chjeno_piast' ? COMPETING_FIRST : 0;
        if (fc.viable) entries.push({offer: chjeno, evaluations: evaluations, forecast: fc, rank: rankOf(Q, chjeno, evaluations) + first});
      }
    }
    // Z — 0.71 (decision 4A): the head of state proposes the expert of the period first; only when neither he nor a cabinet of
    // the parties can be formed does he reach for another non-party man whose conditions hold (P: no crisis without end).
    const experts = ids => {
      for (const expertId of ids) {
        const entry = expertEntry(Q, expertId, against, false);
        if (entry.ok) entries.push({offer: entry.offer, evaluations: entry.signed, forecast: entry.forecast, rank: rankOf(Q, entry.offer, entry.signed)});
      }
    };
    const inPeriod = EXPERTS.filter(id => expertPeriodStatus(Q, id).available);
    experts(inPeriod);
    if (!entries.length && !laterChapter(S)) {
      experts(EXPERTS.filter(id => inPeriod.indexOf(id) < 0 && !expertFallen(S, id) && !CANDIDATES[id].config_only && !expertRequirement(Q, id)));
    }
    return entries;
  }

  // An expert cabinet is feasible only with signed support: the clubs whose offerScore as external
  // supporters reaches 60, plus PPS when it proposes the expert (8.7: no average of an empty list).
  function expertEntry(Q, candidateId, bound, withPPS) {
    const S = Q.S;
    const offer = npcOffer(Q, 'expert', candidateId);
    if (withPPS) { offer.by = 'pps_expert'; offer.pps_mode = 'external_support'; }
    const evaluations = [];
    const guarantors = [];
    // Z — 1.58 (decision 1A): on the path L after the election of chapter II the National Democrats and the club of Piłsudski stay in
    // opposition to the non-party premier: they sign no support and vote against his cabinet, which is then a minority cabinet.
    const opposed = legalOppositionClubs(Q).filter(id => seatsOf(S, id) > 0 && bound.indexOf(id) < 0);
    bound = bound.concat(opposed);
    for (const club of S.parliament.clubs) {
      if (!ACTOR_PROFILES[club.id] || club.id === 'pps' || club.id === 'kpp' || bound.indexOf(club.id) >= 0) continue;
      const evaluation = evaluateCabinetPartner(S, club.id, offer);
      evaluations.push(evaluation);
      if (evaluation.accept) guarantors.push(club.id);
    }
    const signed = evaluations.filter(e => e.accept);
    offer.supporters = (withPPS ? ['pps'] : []).concat(guarantors);
    const fc = forecast(Q, offer, offer.supporters, withPPS ? bound : bound);
    const ok = signed.length > 0 && fc.viable;
    return {offer: offer, evaluations: evaluations, signed: signed, forecast: fc, ok: ok,
      forecastSummary: {yes: fc.yes, no: fc.no, abstain: fc.abstain, majority: fc.majority, viable: fc.viable, minority_reaction: fc.minority_reaction},
      reason: !signed.length ? 'no club signs support for the expert' : 'too few votes for the budget and against dismissal'};
  }

  // Z — 1.58 (decision 1A): the clubs that stay in opposition to a non-party cabinet on the path L once the Sejm of chapter II is elected
  // (the National Democrats, and the ZNR when it sits in the Sejm) (P).
  const LEGAL_OPPOSITION = Object.freeze(['zln', 'bbwr']);
  function legalOppositionClubs(Q) {
    const S = Q.S, two = S && S.chapter_two;
    if (!laterChapter(S) || !two || two.path !== 'L') return [];
    const started = typeof two.started_at === 'number' ? two.started_at : Infinity;
    const results = Q.sejm_results || [], r = results[results.length - 1];
    return r && rules.timeOf(Number(r.year), Number(r.month)) >= started ? LEGAL_OPPOSITION.slice() : [];
  }

  function pickBest(entries) {
    return entries.filter(e => e.rank !== null).sort((a, b) => b.rank - a.rank || b.forecast.yes - a.forecast.yes ||
      compareId(a.offer.configuration_id + a.offer.candidate_id, b.offer.configuration_id + b.offer.candidate_id))[0] || null;
  }

  // ---- Forming a cabinet: one offer, one commit, the result (8.3, 8.4, 8.7, 8.8; card 7.1) -----------

  function defaultDraft(Q, context) {
    const draft = {configuration_id: 'expert', candidate_id: windowExpert(Q), pps_mode: 'external_support',
      seek_minority_support: false, portfolio_claim: ['labor']};
    const first = PPS_CONFIGURATIONS.filter(id => !CONFIGURATIONS[id].expert && configurationStatus(Q, id, context).available)[0];
    if (first) Object.assign(draft, {configuration_id: first, pps_mode: 'member'});
    draft.candidate_id = firstCandidate(Q, draft);
    draft.portfolio_claim = defaultClaim(Q, draft, context);
    return draft;
  }

  // The prime minister proposed first: the leader of the largest party that can lead the cabinet (of PPS, Daszyński
  // first), otherwise the expert of the period, otherwise any possible candidate.
  function firstCandidate(Q, draft) {
    const available = CANDIDATE_ORDER.filter(id => candidateStatus(Q, id, draft).available);
    const party = available.filter(id => CANDIDATES[id].party)
      .sort((a, b) => seatsOf(Q.S, CANDIDATES[b].party) - seatsOf(Q.S, CANDIDATES[a].party))[0];
    const window = available.filter(id => inWindow(id, Q.time, Q.S))[0];
    return party || window || available[0] || 'nowak';
  }

  // Opens the formation: mandatory after the 1922 election or a real fall (0 T); the player's own
  // initiative from the Parliament deck costs 1 T in total (8.8).
  function beginFormation(Q, context) {
    const S = Q.S;
    if (S.negotiation && S.negotiation.kind === 'cabinet' && S.negotiation.phase === 'draft') return S.negotiation;
    const serial = S.history.negotiations.length + 1;
    S.negotiation = {id: 'neg-' + serial + '-t' + Q.time, kind: 'cabinet', context: {reason: context.reason, event_id: context.event_id || null},
      mandatory: !!context.mandatory, cost_t: context.mandatory ? 0 : 1, phase: 'draft', opened_at: Q.time,
      draft: defaultDraft(Q, context), result: null};
    return S.negotiation;
  }

  // B1 (opening.cabinet_1922; 17.13): the answer to the fall of 1922 enters the one mandatory formation of 8.8, with
  // its candidate or with PPS in opposition; the card of that formation still shows every setting. 0 T.
  function beginCrisisFormation(Q, preset) {
    const S = Q.S;
    if (!S.cabinet_crisis) throw new Error('beginCrisisFormation: no cabinet crisis is open');
    S.negotiation = null;
    const neg = beginFormation(Q, {reason: 'cabinet_fall', mandatory: true, event_id: S.cabinet_crisis.id});
    if (preset.configuration_id) setDraft(Q, 'configuration_id', preset.configuration_id);
    if (preset.pps_mode) setDraft(Q, 'pps_mode', preset.pps_mode);
    if (preset.candidate_id) setDraft(Q, 'candidate_id', preset.candidate_id);
    return neg;
  }

  function setDraft(Q, field, value) {
    const neg = Q.S.negotiation;
    if (!neg || neg.phase !== 'draft') throw new Error('setDraft: no offer is being prepared');
    const draft = neg.draft;
    if (field === 'configuration_id') {
      draft.configuration_id = value;
      if (CONFIGURATIONS[value].expert && draft.pps_mode === 'member') draft.pps_mode = 'external_support';
      if (!CONFIGURATIONS[value].minority_support) { draft.seek_minority_support = false; delete draft.minority_clubs; }
      // Z — 2.22 (K2C): the support of the KPP from outside is asked again for each cabinet.
      delete draft.kpp_support;
      delete draft.given;
      draft.candidate_id = firstCandidate(Q, draft);
      draft.portfolio_claim = defaultClaim(Q, draft, neg.context);
    } else if (field === 'pps_mode') {
      draft.pps_mode = value;
      if (!candidateStatus(Q, draft.candidate_id, draft).available) draft.candidate_id = firstCandidate(Q, draft);
      if (!stabilisationTermsOpen(draft, Q)) delete draft.stabilisation_terms;
      draft.portfolio_claim = defaultClaim(Q, draft, neg.context);
    } else if (field === 'portfolio_take') {
      // Z — 0.61: one more PPS portfolio, paid with influence points (step 4 of the formation).
      const status = portfolioChoiceOpen(draft) ? portfolioStatusFor(Q, draft, value, neg.context) : {available: false, reason: 'no portfolio choice'};
      if (!status.available || status.held) throw new Error('setDraft: portfolio ' + value + ' cannot be taken: ' + (status.reason || 'already held'));
      draft.portfolio_claim = (draft.portfolio_claim || []).concat([value]);
    } else if (field === 'portfolio_drop') {
      draft.portfolio_claim = (draft.portfolio_claim || []).filter(key => key !== value);
    } else if (field === 'seek_minority_support') {
      draft.seek_minority_support = !!value && CONFIGURATIONS[draft.configuration_id].minority_support;
      delete draft.minority_clubs;
      if (!candidateStatus(Q, draft.candidate_id, draft).available) draft.candidate_id = firstCandidate(Q, draft);
    } else if (field === 'minority_club') {
      // Z — 0.88 (decision 2A): the support of one minority club, asked or withdrawn.
      if (SEGMENTS.indexOf(value) < 0 || !CONFIGURATIONS[draft.configuration_id].minority_support) throw new Error('setDraft: no minority support for ' + value);
      const clubs = minorityClubs(draft);
      draft.minority_clubs = clubs.indexOf(value) >= 0 ? clubs.filter(id => id !== value) : clubs.concat([value]);
      draft.seek_minority_support = draft.minority_clubs.length > 0;
      if (!candidateStatus(Q, draft.candidate_id, draft).available) draft.candidate_id = firstCandidate(Q, draft);
    } else if (field === 'kpp_support') {
      // Z — 2.22 (K2C): the KPP backs the cabinet from outside, or not (in the workers' front: sits in it).
      if (!kppSupportAllowed(Q.S, draft.configuration_id)) throw new Error('setDraft: no support of the KPP for ' + draft.configuration_id);
      draft.kpp_support = !draft.kpp_support;
      if (!candidateStatus(Q, draft.candidate_id, draft).available) draft.candidate_id = firstCandidate(Q, draft);
    } else if (field === 'candidate_id' || field === 'portfolio_claim') {
      // Z — 2.45: the marked ministries follow the premier until PPS changes them.
      const marked = field === 'candidate_id' && JSON.stringify(draft.portfolio_claim || []) === JSON.stringify(defaultClaim(Q, draft, neg.context));
      draft[field] = value;
      if (marked) draft.portfolio_claim = defaultClaim(Q, draft, neg.context);
      if (!stabilisationTermsOpen(draft, Q)) delete draft.stabilisation_terms;
    } else if (field === 'stabilisation_terms') {
      if (!stabilisationTermsOpen(draft, Q)) throw new Error('setDraft: stabilisation terms need Grabski and PPS support from outside, and a Grabski without a working support without PPS');
      if (!stabilisationTermsStatus(value, Q).available) throw new Error('setDraft: ' + stabilisationTermsStatus(value, Q).reason);
      draft.stabilisation_terms = value;
    } else {
      throw new Error('setDraft: unknown field ' + field);
    }
    return draft;
  }

  // Step 1 of the formation (Z — 0.61): choosing a cabinet from the list also brings PPS back from opposition, into the
  // cabinet or, for a cabinet of experts, to support from outside. Z — 0.71 (decision 2A): the role of PPS is part of the
  // variant — in a party cabinet PPS sits in it, a cabinet of experts it supports from outside; choosing the variant that is
  // already chosen keeps the prime minister and the portfolios.
  function chooseCoalition(Q, configId) {
    const neg = Q.S.negotiation;
    const mode = CONFIGURATIONS[configId].expert ? 'external_support' : 'member';
    if (neg && neg.draft.configuration_id === configId && neg.draft.pps_mode === mode) return neg.draft;
    const draft = setDraft(Q, 'configuration_id', configId);
    if (draft.pps_mode !== mode) setDraft(Q, 'pps_mode', mode);
    return draft;
  }

  // The variants of step 1 (decision 2A): every cabinet of PPS with its role, and opposition.
  const VARIANTS = Object.freeze(PPS_CONFIGURATIONS.concat(['opposition']));

  function chooseVariant(Q, variantId) {
    if (variantId === 'opposition') return setDraft(Q, 'pps_mode', 'opposition');
    return chooseCoalition(Q, variantId);
  }

  // A variant can be chosen when its cabinet is possible (8.6) and somebody can lead it (decision 4A).
  function variantStatus(Q, variantId) {
    const neg = Q.S.negotiation;
    if (variantId === 'opposition') return {available: true, reason: ''};
    const status = configurationStatus(Q, variantId, neg ? neg.context : {});
    if (!status.available) return status;
    const config = CONFIGURATIONS[variantId];
    const draft = {configuration_id: variantId, pps_mode: config.expert ? 'external_support' : 'member', seek_minority_support: false,
      portfolio_claim: [], candidate_id: 'nowak'};
    if (!CANDIDATE_ORDER.some(id => candidateStatus(Q, id, draft).available)) {
      return {available: false, reason: config.expert ? L('No non-party prime minister stands in this period.', 'W tym okresie nie kandyduje żaden bezpartyjny premier.') :
        L('Nobody can lead this cabinet now.', 'Nikt nie może teraz stanąć na czele tego gabinetu.')};
    }
    return {available: true, reason: ''};
  }

  // Z — 1.89 (decision 10A of 13 XII 2026): a mandatory formation in which PPS can only stay in opposition has no steps — the card says
  // what happened, PPS answers once and the result follows. After a coalition brought the cabinet down without our votes, the card says
  // so and the one answer is the user's „O cześć wam, panowie sarmaci…!”.
  function onlyOppositionLeft(Q) {
    const neg = Q.S.negotiation;
    if (!neg || neg.kind !== 'cabinet' || neg.phase !== 'draft' || !neg.mandatory) return false;
    return VARIANTS.every(id => id === 'opposition' || !variantStatus(Q, id).available);
  }
  // Z — 1.89 (decision 10A): after a coalition brought the cabinet down without our votes, its majority forms the new cabinet, so the card
  // of the formation has the one answer „O cześć wam, panowie sarmaci…!” whatever other variants PPS might have had. Z — 1.92 (decision 6A
  // of 13 XII 2026): also after it brought the cabinet down against our votes, with our votes, or by leaving it.
  function coalitionCard(Q) {
    const S = Q.S, neg = S.negotiation;
    if (!neg || neg.kind !== 'cabinet' || neg.phase !== 'draft' || !neg.mandatory) return null;
    return S.cabinet_crisis && S.cabinet_crisis.status !== 'closed' && S.cabinet_crisis.coalition || null;
  }
  function onlyOppositionView(Q, why) {
    const S = Q.S, c = coalitionCard(Q), only = !!c || onlyOppositionLeft(Q);
    Q.pl_form_only = only ? 1 : 0;
    Q.pl_form_coalition = c ? 1 : 0;
    Q.pl_form_stay_out_line = L('Cost: 0 resources. PPS stays in opposition to the new cabinet.',
      'Koszt: 0 jednostek środków. PPS zostaje w opozycji wobec nowego rządu.');
    if (!only) return '';
    if (c) {
      const fallen = c.fallen_pm && NAME_GEN_PL[c.fallen_pm] ? 'rząd ' + NAME_GEN_PL[c.fallen_pm] : 'dotychczasowy rząd';
      // The user's order: „PSL „Piast”, chadecja i endecja”.
      const ORDER = ['psl_piast', 'pschd', 'zln'], rank = id => (ORDER.indexOf(id) < 0 ? ORDER.length : ORDER.indexOf(id));
      const movers = (c.movers || []).slice().sort((a, b) => rank(a) - rank(b));
      // Z — 1.92 (the user's note 6, decision 6A of 13 XII 2026): the card comes whenever this coalition brings the cabinet down, and says
      // how: we voted against in vain, our votes would have changed nothing, or the cabinet resigned when the coalition left it.
      if (c.resigned) {
        return L(capitalise(plainParties(movers)) + ' have formed a coalition and agreed on a new cabinet, and withdrawn their support from the cabinet of ' + c.fallen_name +
          ', which has resigned.', capitalise(plainParties(movers)) + ' zawarły koalicję i uzgodniły skład nowego rządu, a dotychczasowemu wycofały poparcie, więc ' + fallen + ' podał się do dymisji.');
      }
      const ours = {no: ['We voted against, but it was not enough.', 'Głosowaliśmy przeciw, ale to nie wystarczyło.'],
        yes: ['We voted with them for the dismissal.', 'Głosowaliśmy razem z nimi za odwołaniem rządu.'],
        abstain: ['We abstained.', 'Wstrzymaliśmy się od głosu.']}[c.pps_vote] || ['Our votes would have changed nothing.', 'Nasze głosy niczego by nie zmieniły.'];
      return L(capitalise(plainParties(movers)) + ' have formed a coalition and agreed on a new cabinet, and the Sejm has dismissed the cabinet of ' + c.fallen_name + '. ' + ours[0],
        capitalise(plainParties(movers)) + ' zawarły koalicję i uzgodniły skład nowego rządu, a Sejm odwołał ' + fallen + '. ' + ours[1]);
    }
    // Z — 1.93 (decision 1A): in the time of Skrzyński, when the parties of Chjeno-Piast have their own majority and no crisis, the card says so.
    const skrzynski = CONFIGURATIONS.skrzynski_broad && CONFIGURATIONS.skrzynski_broad.candidate && inWindow(CONFIGURATIONS.skrzynski_broad.candidate, Q.time, S) &&
      !skrzynskiReason(Q) && fallbackCabinet(Q);
    // Z — 2.42: after the right broke the broad coalition the sentence on it (PolishPolitics.crisisNote) says it all.
    if (skrzynski) return (broadBroken(S) && Q.pl_form_cause ? Q.pl_form_cause : why + ' ' + skrzynskiStatus(Q).reason) + ' ' + oppositionLine(Q);
    return why + ' ' + L('PPS can neither enter nor support any cabinet that could be formed now, so it stays in opposition.',
      'PPS nie może teraz wejść do żadnego rządu ani poprzeć żadnego, więc zostaje w opozycji.');
  }

  function currentVariant(draft) {
    return draft.pps_mode === 'opposition' ? 'opposition' : draft.configuration_id;
  }

  // The steps of the formation that need a choice now (decision 1A): the prime minister when two or more can lead the
  // cabinet, the portfolios when PPS sits in a cabinet whose portfolios are not fixed.
  function formationSteps(Q) {
    const neg = Q.S.negotiation;
    if (!neg) return {premier: false, portfolios: false};
    const draft = neg.draft;
    if (draft.pps_mode === 'opposition') return {premier: false, portfolios: false};
    const possible = candidateOptions(Q, draft).filter(o => o.available).length;
    return {premier: possible > 1, portfolios: portfolioChoiceOpen(draft)};
  }

  // 9.7: the stabilisation profile of Grabski is part of the same formation card, with no separate card:
  // PPS tolerates him for protections and a heavier burden on wealth, or for a loan and limited cuts.
  // Z — 1.73 (decision 4B of 10 XII 2026): our demands on the repair of the currency open only when Grabski has no working support
  // without PPS — otherwise he does not need our votes and the talks mean nothing (as the threats of 1.68). Without Q (an old caller) the
  // gate checks the draft alone.
  function grabskiNeedsPps(Q) {
    return !expertEntry(Q, 'grabski', [], false).ok;
  }
  function stabilisationTermsOpen(draft, Q) {
    if (!draft || draft.candidate_id !== 'grabski' || draft.pps_mode !== 'external_support') return false;
    return !Q || grabskiNeedsPps(Q);
  }

  // P (9.7, stage 6): talks about protections need a real channel and a prepared base — one union branch with reach 40 and a relation of 40 with the addressee, Grabski (neutral 50 in his
  // test profile). They only open the talks; his answer comes with the offer (protectionTermsAnswer).
  const PROTECTION_TALKS = Object.freeze({reach: 40, relation: 40});

  function stabilisationTermsStatus(terms, Q) {
    if (terms === 'loan' || terms === 'none') return {available: true, reason: ''};
    if (terms !== 'protections') return {available: false, reason: L('Unknown terms.', 'Nieznane warunki.')};
    const S = Q && Q.S;
    const reach = S && S.unions ? Math.max.apply(null, Object.keys(S.unions).map(id => S.unions[id].reach || 0)) : 0;
    const rel = S && S.actors ? relation(S, 'grabski') : 0;
    const missing = [];
    // Z — 1.18 (decision A of 22 XI 2026): the party apparatus left the game and with it this condition.
    if (reach < PROTECTION_TALKS.reach) missing.push(L('a union branch with reach 40 (now ' + Math.floor(reach) + ')', 'silniejszego związku w jednej z branż'));
    if (rel < PROTECTION_TALKS.relation) missing.push(L('a relation of 40 with Grabski (now ' + Math.floor(rel) + ')', 'lepszych stosunków z Grabskim'));
    return missing.length ? {available: false, reason: L('Negotiating protections needs ' + missing.join(', ') + '.', 'Rozmowy o zasiłkach dla bezrobotnych wymagają ' + missing.join(' i ') + '.')} :
      {available: true, reason: ''};
  }

  // The protection of the terms is financed when one already operates, or by the new burden on wealth of the
  // terms: the wealth tax of 11.9 (+2 B for six months) against the protection's 2 B, with the forecast budget
  // at −2 B or above (11.3). A wealth tax already in force leaves the terms no new money (P).
  function protectionFinancing(Q) {
    const S = Q.S, E = S.economy, t = Q.time;
    const operating = Object.keys(S.projects).some(id => {
      const p = S.projects[id];
      return !!p && p.type === 'worker_protection' && p.status === 'operating' && p.authorized;
    });
    if (operating) return {ok: true, kind: 'existing', reason: ''};
    const wealth = E.policies.some(p => p.kind === 'wealth_tax' && p.status !== 'cancelled' && (p.ends_at === null || p.ends_at === undefined || t < p.ends_at));
    if (wealth) return {ok: false, kind: null, reason: 'no money for the protection: the wealth tax is already in force, so the terms bring no new burden on wealth'};
    // Z — 1.01: the wealth tax fills the pool and the full protection pays its price; the pool must not fall below zero.
    if (economy.budgetAt(S, t, {charge: 3, policy: 3}).budget < 0) {
      return {ok: false, kind: null, reason: 'no money for the protection: the budget would fall below zero'};
    }
    return {ok: true, kind: 'wealth_tax', reason: ''};
  }

  // 9.7: Grabski answers the protections in the same commit. His score of 8.3 for a burden on wealth (fiscal +2)
  // with his need of PPS; he refuses PPS's demands when the clubs that sign give him a working support without
  // PPS; the protection needs its financing and its executor, the cabinet's minister of Labour (P).
  function protectionTermsAnswer(Q, entry) {
    const S = Q.S;
    const offer = {by: 'pps', kind: 'stabilisation_terms', programme: {fiscal: 2}, members: [], supporters: ['pps'],
      portfolios: entry.offer.portfolios, minority_terms: [], gates: [], lead_party: null};
    const alone = expertEntry(Q, 'grabski', [], false);
    const need = alone.ok ? 0 : 100;
    const evaluation = evaluatePartner(S, 'grabski', offer, need);
    const financing = protectionFinancing(Q);
    const executor = !!entry.offer.portfolios.labor && entry.offer.portfolios.labor !== 'pps';
    let reason = '';
    if (alone.ok) reason = 'Grabski has a working support without PPS and refuses its demands';
    else if (!evaluation.accept) reason = 'Grabski refuses the protections: ' + evaluation.reasons.join(', ');
    else if (!financing.ok) reason = financing.reason;
    else if (!executor) reason = 'no minister of Labour would carry out the protection';
    return {accept: !reason, reason: reason, score: evaluation.score, need: need, financing: financing.kind};
  }

  function draftChoiceStatus(Q, kind, value) {
    const neg = Q.S.negotiation;
    if (!neg) return {available: false, reason: ''};
    const draft = neg.draft;
    if (kind === 'configuration') return configurationStatus(Q, value, neg.context);
    if (kind === 'candidate') return candidateStatus(Q, value, draft);
    if (kind === 'mode') {
      if (value === 'member' && CONFIGURATIONS[draft.configuration_id].expert) {
        return {available: false, reason: L('A cabinet of experts has no party ministers.', 'Gabinet fachowców nie ma ministrów partyjnych.')};
      }
      return {available: true, reason: ''};
    }
    return {available: true, reason: ''};
  }

  const MODE_NAMES = Object.freeze({member: 'in the cabinet', external_support: 'supports it from outside', opposition: 'in opposition'});
  const MODE_NAMES_PL = Object.freeze({member: 'w gabinecie', external_support: 'poparcie z zewnątrz', opposition: 'w opozycji'});
  // Display names of the programme topics and of the positions that 8.1 names (P); other positions
  // are shown only as numbers.
  const TOPIC_NAMES = Object.freeze({land: 'land reform', fiscal: 'fiscal burden', institution: 'institutions', army: 'army',
    church: 'church', autonomy: 'autonomy'});
  const TOPIC_NAMES_PL = Object.freeze({land: 'reforma rolna', fiscal: 'obciążenia fiskalne', institution: 'instytucje', army: 'wojsko',
    church: 'Kościół', autonomy: 'autonomia'});
  const POSITION_NAMES = Object.freeze({
    land: {'-2': 'market sale', '0': 'with compensation', '1': 'accelerated', '2': 'without compensation'},
    fiscal: {'-2': 'cuts', '0': 'burden shared', '2': 'burden on wealth'},
    institution: {'-2': 'strong president', '0': 'cabinet rules', '2': 'democratisation'},
    army: {'-2': 'command autonomy', '0': 'compromise', '2': 'civilian oversight'},
  });
  const POSITION_NAMES_PL = Object.freeze({
    land: {'-2': 'sprzedaż rynkowa', '0': 'z odszkodowaniem', '1': 'przyspieszona', '2': 'bez odszkodowania'},
    fiscal: {'-2': 'cięcia', '0': 'wspólne obciążenie', '2': 'obciążenie majątku'},
    institution: {'-2': 'silny prezydent', '0': 'rządy gabinetu', '2': 'demokratyzacja'},
    army: {'-2': 'autonomia dowództwa', '0': 'kompromis', '2': 'cywilna kontrola'},
  });

  // A programme in words for the screen. Z — 1.08 (the user's note: "Program: obciążenia fiskalne: wspólne obciążenie" said nothing):
  // each position of a topic is one plain phrase, without the scale −2..+2.
  const PROGRAMME_WORDS = Object.freeze({
    land: {'-2': ['land only on the free market', 'ziemia tylko na wolnym rynku'], '-1': ['a slow land reform with compensation', 'powolna reforma rolna z odszkodowaniem'],
      '0': ['a land reform with compensation', 'reforma rolna z odszkodowaniem'], '1': ['an accelerated land reform', 'przyspieszona reforma rolna'],
      '2': ['land taken without compensation', 'wywłaszczenie ziemi bez odszkodowania']},
    fiscal: {'-2': ['the budget saved by cuts in spending', 'budżet ratowany cięciami wydatków'], '-1': ['more cuts than taxes', 'więcej cięć niż podatków'],
      '0': ['the costs shared by everyone', 'koszty dzielone między wszystkich'], '1': ['the well-off pay more', 'zamożni płacą więcej'],
      '2': ['taxes on wealth', 'podatki od majątku']},
    institution: {'-2': ['a strong president', 'silny prezydent'], '-1': ['a somewhat stronger president', 'nieco silniejszy prezydent'],
      '0': ['the cabinet governs as now', 'rząd rządzi jak dotąd'], '1': ['somewhat more democracy', 'nieco więcej demokracji'], '2': ['more democracy', 'więcej demokracji']},
    army: {'-2': ['the army decides about itself', 'wojsko samo o sobie decyduje'], '-1': ['more freedom for the command', 'więcej swobody dla dowództwa'],
      '0': ['a compromise on the army', 'kompromis w sprawach wojska'], '1': ['more civilian control', 'więcej kontroli cywilnej'],
      '2': ['civilian control of the army', 'cywilna kontrola nad wojskiem']},
    church: {'-2': ['the Church above the state', 'Kościół ponad państwem'], '-1': ['more room for the Church', 'więcej miejsca dla Kościoła'],
      '0': ['the Church as now', 'Kościół jak dotąd'], '1': ['less room for the Church', 'mniej miejsca dla Kościoła'],
      '2': ['the separation of the Church and the state', 'rozdział Kościoła od państwa']},
    autonomy: {'-2': ['Polonisation', 'polonizacja'], '-1': ['less room for the minorities', 'mniej swobód dla mniejszości'],
      '0': ['the freedom of the minorities’ culture', 'swoboda kultury mniejszości'], '1': ['self-government of the minorities', 'samorząd mniejszości'],
      '2': ['autonomy of the minorities', 'autonomia mniejszości']},
  });
  const PROGRAMME_TOPICS = Object.freeze({land: ['land', 'ziemia'], fiscal: ['finances', 'finanse'], institution: ['the system', 'ustrój'], army: ['the army', 'wojsko'],
    church: ['the Church', 'Kościół'], autonomy: ['the minorities', 'mniejszości']});
  function describeProgramme(programme) {
    return Object.keys(programme || {}).map(topic => {
      const position = Math.max(-2, Math.min(2, Math.round(programme[topic])));
      const words = (PROGRAMME_WORDS[topic] || {})[String(position)];
      const name = PROGRAMME_TOPICS[topic] ? L(PROGRAMME_TOPICS[topic][0], PROGRAMME_TOPICS[topic][1]) : topic;
      return name + ': ' + (words ? L(words[0], words[1]) : String(position));
    }).join('; ');
  }

  // Reasons and notes stored in the records of S stay in English (decision 5A of the Polish version); these
  // functions translate them for the screen.
  const RED_LINE_NAMES_PL = Object.freeze({discriminatory_land_access: 'dyskryminacyjny dostęp do ziemi',
    end_parliamentary_control: 'koniec kontroli parlamentarnej', land_confiscation: 'konfiskata ziemi',
    smallholder_burden: 'obciążenie drobnych gospodarzy', violent_takeover: 'przejęcie władzy siłą', religious_confrontation: 'konflikt religijny',
    end_union_autonomy: 'koniec autonomii związków', territorial_autonomy: 'autonomia terytorialna', communists_in_cabinet: 'komuniści w gabinecie',
    give_up_own_organisation: 'rezygnacja z własnej organizacji', legal_discrimination: 'dyskryminacja prawna',
    equating_with_bund: 'utożsamianie z Bundem', breaking_signed_land_agreement: 'zerwanie podpisanego porozumienia rolnego'});
  const RED_LINE_BY_ENGLISH = Object.freeze(Object.fromEntries(Object.keys(RED_LINE_NAMES_PL).map(id => [id.replace(/_/g, ' '), RED_LINE_NAMES_PL[id]])));
  const redLineText = text => L(text, text.split(', ').map(part => RED_LINE_BY_ENGLISH[part] || part).join(', '));
  const STORED_REASONS_PL = Object.freeze({
    'a cabinet partner refused': 'odmówił partner gabinetu',
    'fewer than two partners accept Daszyński': 'mniej niż dwóch partnerów akceptuje Daszyńskiego',
    'too few votes for the budget and against dismissal': 'za mało głosów za budżetem i przeciw odwołaniu',
    'no majority for its first budget': 'brak większości dla pierwszego budżetu',
    'no signed support': 'brak podpisanego poparcia',
    'no club signs support for the expert': 'żaden klub nie podpisuje poparcia dla fachowca',
    'Grabski has a working support without PPS and refuses its demands': 'Grabski ma działające poparcie bez PPS i odrzuca jej żądania',
    'no minister of Labour would carry out the protection': 'żaden minister Pracy nie wprowadziłby zasiłków',
    'no money for the protection: the wealth tax is already in force, so the terms bring no new burden on wealth':
      'brak pieniędzy na zasiłki: podatek majątkowy już obowiązuje, więc warunki nie dają nowych wpływów',
    'no money for the protection: the budget would fall below zero': 'brak pieniędzy na zasiłki: budżet spadłby poniżej zera',
    'Land reform without compensation needs a prior change of the property guarantees, which this chapter does not offer.':
      'Reforma rolna bez odszkodowania wymaga wcześniejszej zmiany gwarancji własności, której ten rozdział nie przewiduje.',
    'Army and autonomy points are not part of cabinet programmes in this chapter.':
      'Punkty o wojsku i autonomii nie wchodzą w tym rozdziale do programów gabinetów.',
  });
  function reasonText(text) {
    if (rules.getLanguage() !== 'pl' || !text) return text;
    if (STORED_REASONS_PL[text]) return STORED_REASONS_PL[text];
    let m = text.match(/^red line: (.+)$/);
    if (m) return 'nie do przyjęcia: ' + redLineText(m[1]);
    m = text.match(/^relation below (\d+)$/);
    if (m) return 'zbyt chłodne stosunki z nami';
    m = text.match(/^score ([\d.]+) is below 60$/);
    if (m) return 'program zbyt odległy od jego poglądów';
    if (text === 'an opponent of the prime minister') return 'przeciwnik premiera';
    if (text === 'no prime minister of PPS') return 'sprzeciw wobec premiera z PPS';
    m = text.match(/^Grabski refuses the protections: (.+)$/);
    if (m) return 'Grabski odrzuca zasiłki: ' + m[1].split(', ').map(reasonText).join(', ');
    return text;
  }

  const ACTOR_NAMES_PL = Object.freeze({jewish_rep: 'Reprezentacja żydowska', other_minorities_rep: 'Pozostałe mniejszości narodowe'});
  const actorName = id => L(ACTOR_PROFILES[id].name, ACTOR_NAMES_PL[id] || ACTOR_PROFILES[id].name);

  function describeParty(id) {
    if (id === 'expert') return L('non-party expert', 'bezpartyjny fachowiec');
    if (ACTOR_PROFILES[id]) return actorName(id);
    return CANDIDATES[id] ? CANDIDATES[id].name : id;
  }

  // ---- The formation screen (Z — 0.61; the wizard of 0.71): every number visible ---------------------------------------

  // Z — 0.71 (decision 3A and the user's note of 7 X 2026): the parts of a score say what they measure. In an offer of PPS
  // the relation is the club's relation with PPS; in a cabinet of experts it is the club's stance to the premier; the
  // programme is the fit of the cabinet's programme with the club's own views, not with PPS.
  const SCORE_PART_NAMES = Object.freeze({relation: ['relation with PPS', 'stosunki z PPS'], programme: ['programme of the cabinet and the club’s views',
    'program gabinetu a poglądy klubu'], premierProgramme: ['programme of the premier and the club’s views', 'program premiera a poglądy klubu'],
    portfolio: ['its portfolio', 'jego resort'], minority: ['minority rights', 'prawa mniejszości'], none: ['no demands', 'bez żądań'],
    credibility: ['credibility of PPS', 'wiarygodność PPS'], fixed: ['fixed part', 'część stała'], penalty: ['broken promises', 'złamane obietnice'],
    bonus: ['broker', 'pośrednik'], premier: ['the premier of PPS', 'premier z PPS']});
  const partName = key => L(SCORE_PART_NAMES[key][0], SCORE_PART_NAMES[key][1]);
  const STANCE_NAMES = Object.freeze({for: ['a supporter of the premier', 'zwolennik premiera'], neutral: ['no view of the premier', 'bez zdania o premierze'],
    against: ['an opponent of the premier', 'przeciwnik premiera']});
  const signedPart = n => (n < 0 ? '−' + Math.abs(n) : '+' + n);

  // Whole-number parts whose sum is the shown score: each part cut down, then the missing points go to the parts with
  // the largest remainders (a score clipped at 0 or 100 keeps its cut parts).
  function shownParts(parts) {
    const keys = ['relation', 'programme', 'portfolio', 'credibility', 'penalty', 'bonus', 'premier'];
    const out = {};
    let sum = 0;
    for (const key of keys) {
      out[key] = Math.floor((parts[key] || 0) + 1e-9);
      sum += out[key];
    }
    const missing = shownScore(parts.total) - sum;
    if (missing > 0 && missing < keys.length) {
      keys.slice().sort((a, b) => ((parts[b] || 0) - out[b]) - ((parts[a] || 0) - out[a]) || keys.indexOf(a) - keys.indexOf(b))
        .slice(0, missing).forEach(key => { out[key] += 1; });
    }
    return out;
  }

  // The parts of one score in words, for the details of a partner.
  function scorePartsText(S, offer, evaluation) {
    const id = evaluation.actor, expert = expertOffer(offer);
    const parts = shownParts(evaluation.parts);
    const profile = profileOf(id) || {};
    const demand = offer.members.indexOf(id) >= 0 && id !== 'kpp' ? 'portfolio' : (profile.minority ? 'minority' : 'none');
    const bits = [];
    bits.push(expert ? L(STANCE_NAMES[expertStance(id, offer.candidate_id)][0], STANCE_NAMES[expertStance(id, offer.candidate_id)][1]) + ' ' + signedPart(parts.relation) :
      partName('relation') + ' ' + signedPart(parts.relation));
    bits.push(partName(expert ? 'premierProgramme' : 'programme') + ' ' + signedPart(parts.programme));
    bits.push(partName(demand) + ' ' + signedPart(parts.portfolio));
    bits.push(partName(offer.by === 'pps' ? 'credibility' : 'fixed') + ' ' + signedPart(parts.credibility));
    if (parts.premier) bits.push(partName('premier') + ' ' + signedPart(parts.premier));
    if (parts.penalty) bits.push(partName('penalty') + ' ' + signedPart(parts.penalty));
    if (parts.bonus) bits.push(partName('bonus') + ' ' + signedPart(parts.bonus));
    return bits.join(' · ');
  }

  // Z — 0.71 (the user's note of 7 X 2026): one partner in one line — its answer and overall score — with the parts in
  // a block that opens on a click (an HTML details element of the page; game.css styles details.pl-score).
  function partnerLine(S, offer, evaluation) {
    const id = evaluation.actor, expert = expertOffer(offer);
    const name = describeParty(id);
    const yes = expert ? L('supports it', 'popiera') : L('agrees', 'zgadza się');
    const no = expert ? L('does not support it', 'nie popiera') : L('refuses', 'odmawia');
    let head, body;
    if (evaluation.red_lines.length) {
      head = name + ' — ' + no;
      body = L('Red line: ', 'Nie do przyjęcia: ') + redLineText(evaluation.red_lines.join(', ').replace(/_/g, ' ')) + '.';
    } else {
      const gate = (offer.gates || []).filter(g => g.actor === id && relation(S, id) < g.min)[0];
      const score = shownScore(evaluation.score);
      if (gate) {
        head = name + ' — ' + no;
        body = L('It needs a relation of ' + gate.min + ' with PPS; now ' + Math.floor(relation(S, id)) + '.',
          'Nasze stosunki są zbyt chłodne.');
      } else if (evaluation.front) {
        head = name + ' — ' + no;
        body = (offer.members || []).indexOf('kpp') >= 0 ?
          L('While our united front with the communists lasts, the ludowcy will not sit in a cabinet with ministers of the KPP.', 'Dopóki trwa nasz jednolity front z komunistami, ludowcy nie zasiądą w rządzie z ministrami KPP.') :
          L('While our united front with the communists lasts, the ludowcy enter our cabinet only at friendly relations.', 'Dopóki trwa nasz jednolity front z komunistami, ludowcy wejdą do naszego rządu tylko przy przyjaznych stosunkach z nami.');
      } else if (evaluation.opponent) {
        head = name + ' — ' + no;
        body = L('An opponent of this prime minister: it votes against his cabinet whatever the score (' + score + ': ',
          'Przeciwnik tego premiera: głosuje przeciw jego gabinetowi bez względu na ocenę (' + score + ': ') + scorePartsText(S, offer, evaluation) + ').';
      } else {
        head = name + ' — ' + (evaluation.accept ? yes : no) + ' · ' + score + '/' + FORMATION_THRESHOLD;
        body = scorePartsText(S, offer, evaluation) + (evaluation.accept ? '.' :
          L('; ' + (FORMATION_THRESHOLD - score) + ' short of 60.', '; brakuje ' + (FORMATION_THRESHOLD - score) + ' do 60.'));
      }
    }
    return '<details class="pl-score"><summary>' + head + '</summary>' + body + '</details>';
  }

  // Z — 1.22 (the user's note of 22 XI 2026): who agrees and who refuses, with the reason in words, instead of the scores of the clubs.
  function partnersText(S, offer, evaluations) {
    const expert = expertOffer(offer);
    const asked = (offer.supporters || []).concat(offer.members || []);
    const name = id => plainParties([id]);
    const why = e => {
      if (SEGMENTS.indexOf(e.actor) >= 0 && asked.indexOf(e.actor) < 0) return L('we did not ask for its votes', 'nie zabiegamy o ich głosy');
      if (e.red_lines.length) return L('a red line: ', 'czerwona linia: ') + redLineText(e.red_lines.join(', ').replace(/_/g, ' '));
      if ((offer.gates || []).some(g => g.actor === e.actor && relation(S, e.actor) < g.min)) return L('our relations are too cool', 'nasze stosunki są zbyt chłodne');
      if (e.opponent) return L('it opposes this prime minister', 'sprzeciw wobec tego premiera');
      if (e.no_premier) return L('it will not have a prime minister of PPS', 'sprzeciw wobec premiera z PPS');
      // Z — 2.22 (K4A): in a cabinet with ministers of the KPP, or at relations below friendly.
      if (e.front) return (offer.members || []).indexOf('kpp') >= 0 ?
        L('our united front with the communists lasts, and they will not sit with ministers of the KPP', 'trwa nasz jednolity front z komunistami, a z ministrami KPP nie zasiądą w rządzie') :
        L('our united front with the communists lasts, and our relations are not friendly enough', 'trwa nasz jednolity front z komunistami, a nasze stosunki nie są dość przyjazne');
      return L('the offer gives too little', 'oferta daje za mało');
    };
    const yes = evaluations.filter(e => e.accept), no = evaluations.filter(e => !e.accept);
    const lines = [];
    const many = list => pluralParties(list.map(e => e.actor));
    if (yes.length) lines.push((expert ? (many(yes) ? L('The cabinet has the support of ', 'Rząd popierają: ') : L('The cabinet has the support of ', 'Rząd popiera: ')) :
      (many(yes) ? L('Agree: ', 'Zgadzają się: ') : L('Agrees: ', 'Zgadza się: '))) + plainParties(yes.map(e => e.actor)) + '.');
    if (no.length) lines.push((expert ? (many(no) ? L('Do not support the cabinet: ', 'Rządu nie popierają: ') : L('Does not support the cabinet: ', 'Rządu nie popiera: ')) :
      (many(no) ? L('Refuse: ', 'Odmawiają: ') : L('Refuses: ', 'Odmawia: '))) +
      no.map(e => name(e.actor) + ' (' + why(e) + ')').join('; ') + '.');
    return lines.join(LINE_BREAK);
  }

  function clubsText(S, members) {
    const list = members.filter(m => m === 'pps' || seatsOf(S, m) > 0);
    return list.map(m => describeParty(m) + ' ' + seatsOf(S, m)).join(' + ') + ' = ' +
      seatsOfList(S, list) + L(' MPs', ' posłów');
  }

  // Z — 1.22 (the user's note of 22 XI 2026): the counter of the vote in its own lines — for, against, abstaining and the majority —
  // then what it means.
  function votesText(S, fc) {
    const count = L('<strong>for ' + fc.yes + '</strong> · against ' + fc.no + ' · abstaining ' + fc.abstain + ' · a majority is ' + majorityRequired(S) + '.',
      '<strong>za ' + fc.yes + '</strong> · przeciw ' + fc.no + ' · wstrzymuje się ' + fc.abstain + ' · większość to ' + majorityRequired(S) + '.');
    const reaction = fc.minority_reaction ? L('The right votes against a cabinet that rests on the votes of the minorities.',
      'Prawica głosuje przeciw rządowi opartemu na głosach mniejszości.') : '';
    const meaning = fc.majority ? L('A majority cabinet.', 'Rząd większościowy.') : fc.viable ?
      L('A minority cabinet: it governs until the Sejm dismisses it.', 'Rząd mniejszościowy: rządzi, dopóki Sejm go nie odwoła.') :
      L('Too few votes: more against than for.', 'Za mało głosów: więcej przeciw niż za.');
    return [count, reaction, meaning].filter(Boolean).join(LINE_BREAK);
  }

  function cabinetName(entry) {
    return CANDIDATES[entry.offer.candidate_id].name + ' — ' + configName(entry.offer.configuration_id);
  }

  // The cabinet the head of state would appoint without PPS (8.7), or none.
  function fallbackCabinet(Q) {
    return pickBest(npcEntries(Q, [], true));
  }

  function fallbackText(Q) {
    const entry = fallbackCabinet(Q);
    return entry ? L('the head of state appoints a cabinet without PPS: ' + cabinetName(entry),
      'głowa państwa powoła gabinet bez PPS: ' + cabinetName(entry)) :
      L('no cabinet can be formed and the crisis continues', 'nie powstanie żaden gabinet i kryzys potrwa');
  }

  // A sample offer of one cabinet for the list of step 1: PPS in it (or supporting an expert), the first possible
  // prime minister and the default portfolios.
  function sampleDraft(Q, configId) {
    const config = CONFIGURATIONS[configId];
    const draft = {configuration_id: configId, pps_mode: config.expert ? 'external_support' : 'member', seek_minority_support: false,
      portfolio_claim: [], candidate_id: 'nowak'};
    draft.candidate_id = firstCandidate(Q, draft);
    draft.portfolio_claim = defaultClaim(Q, draft, Q.S.negotiation.context);
    return draft;
  }

  // Z — 0.80 (the user's text of 20 X 2026): the variants of step 1 in plain sentences — what the cabinet is, how many MPs it
  // has and what that means, who agrees, the votes in the Sejm and the programme in words; a variant that cannot be formed now
  // says why. Party names in full or as the period called them, not as abbreviations.
  const PLAIN_PARTY = Object.freeze({
    pps: ['PPS', 'PPS'], psl_wyzwolenie: ['PSL Wyzwolenie', 'PSL „Wyzwolenie”'], psl_piast: ['PSL Piast', 'PSL „Piast”'],
    npr: ['the National Workers’ Party', 'Narodowa Partia Robotnicza'], pschd: ['the Christian Democrats', 'chadecja'],
    zln: ['the National Democrats', 'endecja'], kpp: ['the communists', 'komuniści'],
    jewish_rep: ['the Jewish deputies', 'posłowie żydowscy'], other_minorities_rep: ['the deputies of the other minorities', 'posłowie innych mniejszości'],
    bbwr: ['BBWR', 'BBWR'], pps_dfr: ['PPS – the former Revolutionary Faction', 'PPS – dawna Frakcja Rewolucyjna'],
    zpd: ['the Union of Labour and Democracy', 'Zjednoczenie Pracy i Demokracji'],
    // Z — 2.15 (S1A): NPR and the Christian Democrats after their union of X 1937 (the codes npr and pschd stay).
    sp: ['the Labour Party', 'Stronnictwo Pracy'],
  });
  // Z — 1.56: the party of the camp is called ZNR when it was founded on the path C (PolishSecurity.foundBBWR); the tables of names have no
  // access to the state, so the name follows Q.party_names at each write of the mirrors of the cabinet.
  let campLabel = 'BBWR';
  // Z — 2.15: whether NPR and the Christian Democrats are one Stronnictwo Pracy, kept in step with the state like the name of the camp.
  let labourOne = false;
  // Z — 2.10: also „Sanacja” and OZN of chapter IV (PolishSecurity.campNameMonth).
  const CAMP_LABELS = Object.freeze(['ZNR', 'Sanacja', 'OZN']);
  const syncCampLabel = Q => {
    campLabel = Q && Q.party_names && CAMP_LABELS.indexOf(Q.party_names.bbwr) >= 0 ? Q.party_names.bbwr : 'BBWR';
    labourOne = !!(Q && spUnited(Q.S));
  };
  const campName = () => campLabel;
  function plainParties(ids) {
    let list = ids.slice();
    const both = list.indexOf('jewish_rep') >= 0 && list.indexOf('other_minorities_rep') >= 0;
    if (both) list = list.filter(id => id !== 'jewish_rep' && id !== 'other_minorities_rep');
    // Z — 2.15 (S1A): the two parties of the Stronnictwo Pracy are named once.
    if (labourOne && list.some(id => SP_PAIR[id])) {
      const at = list.findIndex(id => SP_PAIR[id]);
      list = list.filter(id => !SP_PAIR[id]);
      list.splice(at, 0, 'sp');
    }
    // Z — 2.41 (R1 W1.9): „sanacja” with a small letter inside a sentence.
    const names = list.map(id => id === 'bbwr' ? (campLabel === 'Sanacja' ? L('the sanacja', 'sanacja') : campLabel) : PLAIN_PARTY[id] ? L(PLAIN_PARTY[id][0], PLAIN_PARTY[id][1]) : describeParty(id));
    if (both) names.push(L('the deputies of the national minorities', 'posłowie mniejszości narodowych'));
    return names.length < 2 ? (names[0] || '') : names.slice(0, -1).join(', ') + L(' and ', ' i ') + names[names.length - 1];
  }
  const capitalise = text => text.charAt(0).toUpperCase() + text.slice(1);
  const pluralParties = ids => ids.length > 1 || ['kpp', 'jewish_rep', 'other_minorities_rep'].indexOf(ids[0]) >= 0;
  // What each cabinet is, after "This is a cabinet of …" (genitive in Polish).
  // Z — 2.41 (R1 3.11): „stosunki z …” by the ordinary names of the parties, after their unions by the name of the united party.
  const RELATIONS_WITH_PL = Object.freeze({psl_wyzwolenie: 'PSL „Wyzwolenie”', psl_piast: 'PSL „Piast”', npr: 'Narodową Partią Robotniczą', pschd: 'chadecją', zln: 'endecją',
    kpp: 'KPP', jewish_rep: 'posłami żydowskimi', other_minorities_rep: 'posłami innych mniejszości', pps_dfr: 'PPS – dawną Frakcją Rewolucyjną', pilsudski: 'Piłsudskim'});
  function relationsWith(S, id) {
    if (S && slUnited(S) && (id === 'psl_wyzwolenie' || id === 'psl_piast')) return L('relations with the People’s Party', 'stosunki ze Stronnictwem Ludowym');
    if (S && spUnited(S) && SP_PAIR[id]) return L('relations with the Labour Party', 'stosunki ze Stronnictwem Pracy');
    if (id === 'bbwr') return campLabel === 'Sanacja' ? L('relations with the sanacja', 'stosunki z sanacją') : L('relations with ' + campLabel, 'stosunki z ' + campLabel);
    return L('relations with ' + (id === 'pilsudski' ? 'Piłsudski' : PLAIN_PARTY[id] ? PLAIN_PARTY[id][0] : describeParty(id)), 'stosunki z ' + (RELATIONS_WITH_PL[id] || describeParty(id)));
  }
  const CABINET_OF = Object.freeze({
    pps_majority: ['PPS alone', 'samej PPS'],
    left_minority: ['PPS and PSL Wyzwolenie', 'PPS i PSL „Wyzwolenie”'],
    left_labour: ['PPS, PSL Wyzwolenie and the National Workers’ Party', 'PPS, PSL „Wyzwolenie” i Narodowej Partii Robotniczej'],
    centre_left: ['the centre-left: PPS, both peasant parties and the National Workers’ Party', 'centrum i lewicy: PPS, obu stronnictw ludowych i Narodowej Partii Robotniczej'],
    centre: ['the centre: PPS, PSL Piast, the Christian Democrats and the National Workers’ Party',
      'centrum: PPS, PSL „Piast”, chadecji i Narodowej Partii Robotniczej'],
    broad_centre: ['the broad centre: PPS, the peasant parties, the National Workers’ Party and the Christian Democrats',
      'szerokiego centrum: PPS, ludowców, Narodowej Partii Robotniczej i chadecji'],
    skrzynski_broad: ['a broad coalition from PPS to the National Democrats under Aleksander Skrzyński',
      'szerokiej koalicji od PPS po endecję z premierem Aleksandrem Skrzyńskim'],
    national_unity: ['all the large parties', 'wszystkich dużych partii'],
    united_left: ['the united left: PPS, PSL Wyzwolenie, the National Workers’ Party and the communists',
      'zjednoczonej lewicy: PPS, PSL „Wyzwolenie”, Narodowej Partii Robotniczej i komunistów'],
    workers_front: ['a workers’ front of PPS and the communists', 'frontu robotniczego PPS i komunistów'],
    sl_left: ['PPS and the People’s Party', 'PPS i Stronnictwa Ludowego'],
  });
  // A programme in plain words (Z — 0.80); a position without words of its own falls back to describeProgramme.
  const PLAIN_POSITIONS = Object.freeze({
    land: {'-2': ['land sold on the free market', 'sprzedaż ziemi na wolnym rynku'], '0': ['a land reform with compensation for the owners', 'reforma rolna z odszkodowaniem dla właścicieli'],
      '1': ['a faster land reform with compensation', 'szybsza reforma rolna z odszkodowaniem'], '2': ['a land reform without compensation', 'reforma rolna bez odszkodowania']},
    fiscal: {'-2': ['spending cuts', 'cięcia wydatków'], '-1': ['budget savings', 'oszczędności budżetowe'], '0': ['new taxes for everyone, also for the workers and the peasants', 'nowe podatki dla wszystkich, także dla robotników i chłopów'],
      '1': ['higher taxes for the well-off', 'wyższe podatki dla zamożnych'], '2': ['taxes mainly on the wealthy and on property', 'podatki głównie dla zamożnych i od majątku']},
    institution: {'-2': ['a stronger president', 'silniejszy prezydent'], '0': ['no change of the constitution', 'bez zmian w ustroju'],
      '1': ['more democracy', 'więcej demokracji'], '2': ['a full democratisation of the state', 'pełna demokratyzacja państwa']},
    army: {'-2': ['an army command free of the cabinet', 'dowództwo wojska niezależne od rządu'], '0': ['a compromise on the army', 'kompromis w sprawie wojska'],
      '2': ['civilian control of the army', 'cywilna kontrola nad wojskiem']},
  });
  function plainProgramme(programme) {
    const parts = Object.keys(programme || {}).map(topic => {
      const words = (PLAIN_POSITIONS[topic] || {})[String(programme[topic])];
      return words ? L(words[0], words[1]) : describeProgramme({[topic]: programme[topic]});
    });
    return parts.join('; ');
  }
  // Why a variant cannot be formed now, in a sentence (the reasons of configurationStatus and variantStatus).
  function variantReasonText(Q, configId, reason) {
    const S = Q.S, config = CONFIGURATIONS[configId], context = S.negotiation ? S.negotiation.context : {};
    if (config.requires === 'kpp_preparation' && !kppFrontPrepared(S)) return kppCabinetReason(S);
    // Z — 1.46: the rule of chapter I comes before the crisis and the gates of a cabinet.
    const chapterOne = chapterOneMemberStatus(Q, configId);
    if (!chapterOne.available) return chapterOne.general ? '' : chapterOne.reason;
    if (config.crisis && !broadOpen(S, configId)) {
      const crisis = crisisState(Q, context);
      if (!crisis.allowed) return L('The parties agree to such a cabinet only in a serious crisis of the state: when two cabinets fall within half a year, or a currency or credit crisis breaks out. There is no such crisis now, so it cannot be formed.',
        'Partie zgodzą się na taki rząd tylko w poważnym kryzysie państwa: gdy w ciągu pół roku upadną dwa rządy albo wybuchnie kryzys walutowy lub kredytowy. Teraz takiego kryzysu nie ma, więc nie można go utworzyć.');
      if (config.crisis === 'severe' && !crisis.severe) return L('The parties agree to such a cabinet only in a very severe crisis of the state, after three falls of a cabinet within half a year. The crisis is not that deep yet.',
        'Partie zgodzą się na taki rząd tylko w bardzo ciężkim kryzysie państwa: gdy w ciągu pół roku upadną trzy rządy. Kryzys nie jest jeszcze tak głęboki.');
    }
    for (const gate of gatesOf(S, config)) {
      if (relation(S, gate.actor) < gate.min) {
        const name = PLAIN_PARTY[gate.actor] ? L(PLAIN_PARTY[gate.actor][0], PLAIN_PARTY[gate.actor][1]) : describeParty(gate.actor);
        return L(capitalise(name) + ' will not join while our relations are too cool: it needs a relation of ' + gate.min + ' (now ' + Math.floor(relation(S, gate.actor)) + ').',
          capitalise(name) + ' nie wejdzie do takiego rządu, dopóki nasze stosunki są zbyt chłodne.');
      }
    }
    if (config.majority_alone) return L('PPS would need a majority of the Sejm on its own.', 'PPS potrzebowałaby do tego własnej większości w Sejmie.');
    if (context && context.reason === 'post_election' && config.members.indexOf('pps') >= 0 && rules.chapterNumber(S) < 4 && seatsOfList(S, config.members) < POST_ELECTION_OWN_SEATS) {
      return L('After the election' + (laterChapter(Q.S) ? '' : ' of 1922') + ' a cabinet with PPS must have at least ' + POST_ELECTION_OWN_SEATS + ' MPs of its own parties, without the minorities.',
        'Po wyborach' + (laterChapter(Q.S) ? '' : ' 1922 r.') + ' rząd z PPS musi mieć co najmniej ' + POST_ELECTION_OWN_SEATS + ' posłów własnych partii, bez mniejszości.');
    }
    if (/realistic|realnego/.test(reason)) return L('It would not have enough support in the Sejm: its opponents would outnumber it.',
      'Nie miałby w Sejmie wystarczającego poparcia: przeciwników byłoby więcej niż zwolenników.');
    return reason;
  }

  // Step 1: the description of each variant (Z — 0.80; earlier 2A, 3A of 0.61). Z — 1.22 (the user's note of 22 XI 2026): short lines —
  // who forms it and how many MPs they have, who agrees, the vote in the Sejm, the first budget, the minorities and the programme.
  const LINE_BREAK = '<br>';
  // Z — 1.69 (the user's note 7, decision 7A of 9 XII 2026): every variant in the same lines — Status, Linia, Premier and Popierają go
  // with the votes in the Sejm — and under them the other facts in the same style: who votes against, the verdict of the Sejm, a
  // partner who refuses, the first budget, the minorities and the programme. A variant that cannot be formed now shows its line, the
  // seats of its parties and the reason, if there is one to show (9A).
  const EXPERT_LINE = Object.freeze(['a non-party cabinet of experts, non-party ministers', 'bezpartyjny rząd fachowców, bezpartyjni ministrowie']);
  const votesWords = n => L(n + (n === 1 ? ' vote' : ' votes'), n + ' ' + rules.plural(n, 'głos', 'głosy', 'głosów'));
  function variantLine(configId) {
    if (CONFIGURATIONS[configId].expert) return L('Line: ' + EXPERT_LINE[0], 'Linia: ' + EXPERT_LINE[1]);
    // Z — 2.41 (R3 1.10): the premier has a line of his own.
    const words = (CABINET_OF[configId] || [configName(configId), configName(configId)]).map(w => w.replace(/ (?:with|under) (?:Aleksander )?Skrzyński.*$| z premierem Aleksandrem Skrzyńskim/, ''));
    return L('Line: a cabinet of ' + words[0].replace(': ', ' — '), 'Linia: rząd ' + words[1].replace(': ', ' — '));
  }
  function variantStatusLine(Q, configId, candidateId, chosen) {
    const cab = Q.S.cabinet;
    const incumbent = !!cab && cab.configuration_id === configId && cab.pm === candidateId;
    return L('Status: ' + (incumbent ? 'in office' : 'a new cabinet') + (chosen ? ', our present choice' : ''),
      'Status: ' + (incumbent ? 'urzędujący' : 'nowy rząd') + (chosen ? ', nasz obecny wybór' : ''));
  }
  function variantPremierLine(Q, sample) {
    const config = CONFIGURATIONS[sample.configuration_id], id = sample.candidate_id, candidate = CANDIDATES[id];
    if (!config.expert && candidateOptions(Q, sample).filter(o => o.available).length > 1) {
      return L('Prime minister: we choose on the next page', 'Premier: wybieramy na następnej stronie');
    }
    const who = candidate.party ? candidate.name + ' (' + plainParties([candidate.party]) + ')' : pmLabel(id) + ' ' + candidate.name;
    return L('Prime minister: ' + (candidate.party ? '' : 'the ') + who, 'Premier: ' + who);
  }
  function variantVoteLines(Q, lines, fc) {
    const S = Q.S, known = l => l.seats > 0 && (PLAIN_PARTY[l.club] || l.club === 'bbwr');
    const yes = (lines || []).filter(l => l.vote === 'yes' && known(l)).map(l => l.club);
    const no = (lines || []).filter(l => l.vote === 'no' && known(l)).map(l => l.club);
    const out = [];
    if (yes.length) out.push(L('Backed by: ', pluralParties(yes) ? 'Popierają go: ' : 'Popiera go: ') + plainParties(yes) + ' — ' + votesWords(fc.yes) +
      L(' in the Sejm (a majority is ' + majorityRequired(S) + ')', ' w Sejmie (większość to ' + majorityRequired(S) + ')'));
    if (no.length) out.push(L('Against: ', 'Przeciw: ') + plainParties(no) + ' — ' + votesWords(fc.no));
    out.push(fc.majority ? L('In the Sejm: a majority cabinet', 'W Sejmie: rząd większościowy') :
      fc.viable ? L('In the Sejm: a minority cabinet — it governs until the Sejm dismisses it', 'W Sejmie: rząd mniejszościowy — rządzi, dopóki Sejm go nie odwoła') :
        L('In the Sejm: more against than for, so the Sejm would not accept it', 'W Sejmie: więcej przeciw niż za, więc Sejm go nie przyjmie'));
    return out;
  }
  const ROLE_LINES = Object.freeze({
    member: ['PPS: we have ministers, but the voters will blame us too for a crisis in the country', 'PPS: mamy ministrów, ale za kryzys w kraju wyborcy obwinią także nas'],
    external_support: ['PPS: we have no ministers; in a crisis we lose half as many voters as we would in the cabinet',
      'PPS: nie mamy ministrów; w czasie kryzysu tracimy o połowę mniej wyborców niż jako partia rządu'],
    opposition: [' We have no ministers, but in a crisis the voters leave the parties of the cabinet, not us.',
      ' Nie mamy ministrów, ale w czasie kryzysu wyborcy odwracają się od partii rządu, a nie od nas.'],
  });
  const roleLine = mode => L(ROLE_LINES[mode][0], ROLE_LINES[mode][1]);
  function coalitionLine(Q, configId) {
    const S = Q.S, neg = S.negotiation, config = CONFIGURATIONS[configId];
    const status = variantStatus(Q, configId);
    const total = seatsOfList(S, S.parliament.clubs.map(c => c.id));
    const chosen = status.available && currentVariant(neg.draft) === configId;
    // Z — 2.41 (R3 3.5): what PPS gains and pays in each role (settleGovernmentClimate: a party of the cabinet answers for a crisis whole, a
    // supporter by half).
    if (config.expert) {
      if (!status.available) return {available: false, line: [variantLine(configId), status.reason].filter(Boolean).join(LINE_BREAK)};
      const sample = sampleDraft(Q, configId);
      const assessed = assessDraft(Q, sample), record = assessed.pps_offer;
      return {available: true, line: [variantStatusLine(Q, configId, sample.candidate_id, chosen), variantLine(configId), variantPremierLine(Q, sample)]
        .concat(variantVoteLines(Q, assessed.lines, record.forecast), roleLine('external_support')).join(LINE_BREAK)};
    }
    const own = seatsOfList(S, config.members);
    const seats = L('Parties of the cabinet: ' + own + ' of ' + total + ' MPs', 'Partie rządu: ' + own + ' z ' + total + ' posłów') +
      (own >= majorityRequired(S) ? L(' — a safe majority', ' — pewna większość') : '');
    if (!status.available) return {available: false, line: [variantLine(configId), seats, variantReasonText(Q, configId, status.reason)].filter(Boolean).join(LINE_BREAK)};
    const sample = sampleDraft(Q, configId);
    const assessed = assessDraft(Q, sample), record = assessed.pps_offer;
    const partners = record.evaluations.filter(e => config.members.indexOf(e.actor) >= 0);
    const no = partners.filter(e => !e.accept).map(e => e.actor);
    const lines = [variantStatusLine(Q, configId, sample.candidate_id, chosen), variantLine(configId), variantPremierLine(Q, sample)]
      .concat(variantVoteLines(Q, assessed.lines, record.forecast));
    // Z — 1.93 (decision 1A): why the right takes us into the broad cabinet, first.
    const why = configId === 'skrzynski_broad' ? skrzynskiReason(Q) : null;
    if (why) lines.unshift(L(SKRZYNSKI_WHY[why][0], SKRZYNSKI_WHY[why][1]));
    // Z — 2.41 (R3 2.32): a party may vote for the cabinet and still refuse to enter it.
    const votesFor = (assessed.lines || []).filter(l => l.vote === 'yes').map(l => l.club), only = no.filter(id => votesFor.indexOf(id) >= 0), never = no.filter(id => only.indexOf(id) < 0);
    if (only.length) lines.push(L(capitalise(plainParties(only)) + ' will vote for the cabinet, but will not enter it on these terms',
      capitalise(plainParties(only)) + (pluralParties(only) ? ' zagłosują za rządem, ale nie chcą' : ' zagłosuje za rządem, ale nie chce') + ' do niego wejść na tych warunkach'));
    if (never.length) lines.push(L((pluralParties(never) ? 'Refuse to enter the cabinet: ' : 'Refuses to enter the cabinet: ') + plainParties(never),
      (pluralParties(never) ? 'Nie chcą wejść do rządu: ' : 'Nie chce wejść do rządu: ') + plainParties(never)));
    // Z — 0.88 (decision 2A): a cabinet that would not carry its first budget alone says so on the list of variants.
    if (record.budget && !record.budget.passes) lines.push(L('First budget: passes only with the votes of PSL Piast or of the minorities',
      'Pierwszy budżet: przejdzie tylko z głosami PSL „Piast” albo mniejszości'));
    if (config.minority_support && seatsOfList(S, SEGMENTS) > 0) {
      const withMinorities = assessDraft(Q, Object.assign(sampleDraft(Q, configId), {seek_minority_support: true})).pps_offer;
      lines.push(L('Minorities: their deputies can add ' + votesWords(seatsOfList(S, SEGMENTS)), 'Mniejszości: ich posłowie mogą dodać ' + votesWords(seatsOfList(S, SEGMENTS))) +
        (withMinorities.forecast.minority_reaction ? L(', but then the right votes against', ', ale wtedy prawica głosuje przeciw') : ''));
    }
    const programme = plainProgramme(config.programme);
    if (programme) lines.push(L('Programme: ' + programme, 'Program: ' + programme));
    lines.push(roleLine('member'));
    return {available: true, line: lines.join(LINE_BREAK)};
  }

  // Polish genitive of the prime ministers, for "the cabinet of experts of Julian Nowak" (Z — 0.80).
  const NAME_GEN_PL = Object.freeze({nowak: 'Juliana Nowaka', sliwinski: 'Artura Śliwińskiego', sikorski: 'Władysława Sikorskiego',
    grabski: 'Władysława Grabskiego', witos: 'Wincentego Witosa', ponikowski: 'Antoniego Ponikowskiego', skrzynski: 'Aleksandra Skrzyńskiego',
    thugutt: 'Stanisława Thugutta', daszynski: 'Ignacego Daszyńskiego', moraczewski: 'Jędrzeja Moraczewskiego', czapinski: 'Kazimierza Czapińskiego', niedzialkowski: 'Mieczysława Niedziałkowskiego',
    pilsudski: 'Józefa Piłsudskiego',
    // Z — 1.99: the prime ministers of the camp in chapter III (PolishSecurity.campPremier).
    slawek: 'Walerego Sławka', prystor: 'Aleksandra Prystora', jedrzejewicz: 'Janusza Jędrzejewicza', kozlowski: 'Leona Kozłowskiego',
    // Z — 2.40: the other premiers of the sanacja, whose cabinets a Polish sentence names too.
    bartel: 'Kazimierza Bartla', switalski: 'Kazimierza Świtalskiego', koscialkowski: 'Mariana Zyndrama-Kościałkowskiego',
    skladkowski: 'Felicjana Sławoja Składkowskiego',
    // Z — 2.46: the transitional cabinet of 1937 (PolishSecurity.MEMORIAL).
    kwiatkowski: 'Eugeniusza Kwiatkowskiego'});
  // Z — 2.40 (found by the whole games of tests/helpers/player.js): a cabinet imposed by a coup has no premier, and its English name
  // („the National Government”) stood in Polish sentences. A Polish sentence names a cabinet through cabinetPl in the case it needs:
  // „rząd Walerego Sławka”, „rząd narodowców”, „rząd wojskowy”, or „rząd, na którego czele stoi …” for a premier without a recorded genitive.
  const IMPOSED_PL = Object.freeze({
    national_coup: Object.freeze({nom: 'rząd narodowców', gen: 'rządu narodowców', dat: 'rządowi narodowców', acc: 'rząd narodowców', ins: 'rządem narodowców'}),
    army_coup: Object.freeze({nom: 'rząd wojskowy', gen: 'rządu wojskowego', dat: 'rządowi wojskowemu', acc: 'rząd wojskowy', ins: 'rządem wojskowym'})});
  const RZAD_PL = Object.freeze({nom: 'rząd', gen: 'rządu', dat: 'rządowi', acc: 'rząd', ins: 'rządem'});
  // By the premier's id too (`national_coup`, `army_coup`): a cabinet that resigns is no longer marked as imposed (cabinetResigns).
  const imposedPl = (cabinet, kase) => {
    const words = cabinet && cabinet.pm_name_pl ? IMPOSED_PL[cabinet.imposed] || IMPOSED_PL[cabinet.pm] : null;
    return words ? words[kase || 'nom'] : '';
  };
  function cabinetPl(cabinet, kase) {
    const k = RZAD_PL[kase] ? kase : 'nom';
    if (!cabinet) return RZAD_PL[k];
    if (imposedPl(cabinet, k)) return imposedPl(cabinet, k);
    if (NAME_GEN_PL[cabinet.pm]) return RZAD_PL[k] + ' ' + NAME_GEN_PL[cabinet.pm];
    const name = cabinet.pm_name_pl || cabinet.pm_name;
    return name ? RZAD_PL[k] + ', na którego czele stoi ' + name : RZAD_PL[k];
  }
  // The English words of the same: „the cabinet of Walery Sławek”, „the National Government”.
  const cabinetEn = cabinet => (!cabinet ? 'the cabinet' : imposedPl(cabinet) ? cabinet.pm_name : 'the cabinet of ' + cabinet.pm_name);
  const upperFirst = text => text.charAt(0).toUpperCase() + text.slice(1);
  const FALLBACK_KIND = Object.freeze({expert: ['cabinet of experts', 'rząd fachowców'], chjeno_piast: ['Chjeno-Piast cabinet', 'rząd Chjeno-Piasta']});
  // Z — 0.80: the cabinet in words ("a cabinet of PPS, PSL Wyzwolenie and the National Workers' Party"), not the list of abbreviations.
  const cabinetWords = configId => CABINET_OF[configId] ? L('a cabinet of ' + CABINET_OF[configId][0], 'rząd ' + CABINET_OF[configId][1]) :
    FALLBACK_KIND[configId] ? L('a ' + FALLBACK_KIND[configId][0], FALLBACK_KIND[configId][1]) : configName(configId);

  function oppositionLine(Q) {
    const entry = fallbackCabinet(Q);
    const president = Q.polish_presidency && Q.polish_presidency.current && Q.polish_presidency.current.office_id === 'prezydent_rp';
    const head = president ? L('The President', 'Prezydent') : L('The Naczelnik Państwa', 'Naczelnik Państwa');
    if (!entry) return L('No cabinet can be formed then, and the crisis goes on.', 'Nie powstanie wtedy żaden rząd i kryzys potrwa.');
    const id = entry.offer.candidate_id, configId = entry.offer.configuration_id;
    const kind = FALLBACK_KIND[configId] || [configName(configId), configName(configId)];
    return L(head + ' will then appoint a ' + kind[0] + ' of ' + CANDIDATES[id].name + ' without us.',
      head + ' powoła wtedy bez nas ' + kind[1] + ' ' + (NAME_GEN_PL[id] || CANDIDATES[id].name) + '.');
  }

  const listNames = ids => ids.map(describeParty).join(', ');

  // Z — 0.88 (decision 5A of 24 X 2026 with the user's corrections): a candidate is shown by his function at this moment; his
  // name comes second.
  function candidateRole(Q, candidateId) {
    const president = Q.polish_presidency && Q.polish_presidency.current && Q.polish_presidency.current.office_id === 'prezydent_rp';
    const naczelnik = L('The candidate of Naczelnik Piłsudski', 'Kandydat Naczelnika Piłsudskiego');
    const head = president ? L('The candidate of the President', 'Kandydat Prezydenta') : naczelnik;
    switch (candidateId) {
      case 'daszynski': return L('The candidate of PPS (the Centre)', 'Kandydat PPS (Centrum)');
      case 'niedzialkowski': return L('The candidate of PPS (the Centre)', 'Kandydat PPS (Centrum)');
      case 'moraczewski': return L('The candidate of the Piłsudczycy of PPS', 'Kandydat piłsudczyków z PPS');
      case 'czapinski': return L('The candidate of the Left of PPS', 'Kandydat lewicy PPS');
      case 'thugutt': return L('The candidate of PSL Wyzwolenie', 'Kandydat PSL Wyzwolenie');
      case 'witos': return L('The candidate of PSL Piast', 'Kandydat PSL Piast');
      case 'ponikowski': return naczelnik;
      case 'sliwinski': return Q.time >= rules.timeOf(1923, 1) ? L('The non-party candidate of the left', 'Bezpartyjny kandydat lewicy') : naczelnik;
      case 'nowak': return headCandidate(Q) === 'nowak' ? head : L('The candidate of a compromise in the Sejm', 'Kandydat sejmowego kompromisu');
      case 'sikorski': return L('A general, the candidate for stabilising the state', 'Generał, kandydat stabilizacji sytuacji w państwie');
      case 'grabski': return L('The non-party candidate of the centre and the right', 'Bezpartyjny kandydat centrum i prawicy');
      case 'skrzynski': return L('The candidate of the broad coalition from the National Democrats to PPS', 'Kandydat szerokiej koalicji od endecji do PPS');
      case 'pilsudski': return L('Piłsudski at the head of a legal cabinet', 'Piłsudski na czele legalnego rządu');
      default: return (CANDIDATES[candidateId] || {}).name || '—';
    }
  }

  // The function and the name in one phrase: "kandydat PSL Piast, Wincenty Witos".
  function roleAndName(Q, candidateId) {
    const candidate = CANDIDATES[candidateId];
    if (!candidate) return '—';
    const role = candidateRole(Q, candidateId);
    if (candidateId === 'pilsudski') return role;
    return role.charAt(0).toLowerCase() + role.slice(1) + ', ' + candidate.name;
  }

  // Z — 0.88 (decision 2A): what each concession obliges the cabinet to, in words.
  const CONCESSION_PROMISES = Object.freeze({
    equality: ['The cabinet may not discriminate against the minorities; if it does, the club will in time withdraw its support.', 'Rządowi nie wolno dyskryminować mniejszości; jeśli to zrobi, klub z czasem wycofa poparcie.'],
    schools: ['The cabinet must open the minority schools within six months; if it does not, the club will in time withdraw its support.', 'Rząd musi w ciągu sześciu miesięcy uruchomić szkoły mniejszości; jeśli tego nie zrobi, klub z czasem wycofa poparcie.'],
    autonomy: ['The cabinet must introduce self-government in the east within six months; if it does not, the club will in time withdraw its support.', 'Rząd musi w ciągu sześciu miesięcy wprowadzić samorząd na wschodzie; jeśli tego nie zrobi, klub z czasem wycofa poparcie.'],
    bloc: ['No promise is needed. Available thanks to the worker-peasant alliance and multinationality.', 'Nie trzeba żadnej obietnicy. Pozwalają nam na to sojusz robotniczo-włościański i wielonarodowość.'],
  });
  const concessionName = concession => (concession ? L(concession.name[0], concession.name[1]) : '');

  // The switch of one minority club on the summary: asked or not, the cheapest concession that secures its support and its
  // price, or why it refuses even the largest one.
  function minorityClubView(Q, club) {
    const S = Q.S, neg = S.negotiation;
    if (!neg) return null;
    const draft = neg.draft, config = CONFIGURATIONS[draft.configuration_id];
    const clubs = minorityClubs(draft), on = clubs.indexOf(club) >= 0;
    const allowed = !!config.minority_support && draft.pps_mode !== 'opposition';
    if (!allowed) return {club: club, on: false, allowed: false, available: false, accepts: false, concession: null, line: '', reason: ''};
    const probe = buildCabinetOffer(Q, Object.assign({}, draft, {minority_clubs: on ? clubs : clubs.concat([club]), seek_minority_support: true}), neg.context);
    const id = probe.minority_concessions[club], concession = MINORITY_CONCESSIONS[id];
    const evaluation = evaluateCabinetPartner(S, club, probe);
    const seats = seatsOf(S, club);
    const promise = L(CONCESSION_PROMISES[id][0], CONCESSION_PROMISES[id][1]);
    const reason = evaluation.accept ? '' : L('This club (' + seats + ' MPs) refuses even for ' + concessionName(concession) + ': ' + evaluation.reasons.join(', ') + '.',
      'Ten klub (' + seats + ' posłów) odmówi nawet za ' + concessionName(concession) + ': ' + evaluation.reasons.map(reasonText).join(', ') + '.');
    // Z — 1.22 (the user's note of 22 XI 2026): what the club adds and what it wants, without the numbers of the reactions.
    // Z — 2.41 (R3 2.31): what the promise costs with the right, by name (MINORITY_CONCESSIONS.costs).
    const costs = concession && concession.costs ? concession.costs : {}, anger = v => ' (−' + Math.abs(v) + ')';
    const right = !costs.zln ? '' : L('Our relations with the National Democrats' + anger(costs.zln) + ', PSL Piast' + anger(costs.psl_piast) + ' and the Christian Democrats' + anger(costs.pschd) + ' worsen.',
      'Stosunki z endecją' + anger(costs.zln) + ', PSL „Piast”' + anger(costs.psl_piast) + ' i chadecją' + anger(costs.pschd) + ' się pogarszają.');
    const line = !evaluation.accept ? reason : id === 'bloc' ?
      L('+' + seats + ' MPs for the cabinet in the people’s bloc, without a separate concession. ' + promise, '+' + seats + ' posłów za rządem w bloku ludowym, bez osobnych ustępstw. ' + promise) :
      L('+' + seats + ' MPs for the cabinet, for ' + concessionName(concession) + '. ' + right + ' ' + promise,
        '+' + seats + ' posłów za rządem, w zamian za ' + concessionName(concession) + '. ' + right + ' ' + promise);
    return {club: club, on: on, allowed: true, available: on || evaluation.accept, accepts: evaluation.accept, concession: id, line: line, reason: reason};
  }

  // Z — 2.22 (K2C): the switch of the KPP on the summary — its support from outside in a cabinet of the left, or, in the workers' front,
  // the KPP without ministers. The line says what it adds or why the KPP refuses.
  function kppSupportView(Q) {
    const S = Q.S, neg = S.negotiation, none = {shown: false, on: false, available: false, title: '', line: ''};
    if (!neg || !neg.draft) return none;
    const draft = neg.draft, configId = draft.configuration_id;
    if (draft.pps_mode !== 'member' || !kppSupportAllowed(S, configId)) return none;
    const on = !!draft.kpp_support, front = configId === 'workers_front', seats = seatsOf(S, 'kpp');
    const title = front ? L('The communists without ministers, backing the cabinet from outside', 'Komuniści bez ministrów, z poparciem rządu z zewnątrz') :
      L('The support of the communists from outside', 'Poparcie komunistów z zewnątrz');
    const probe = buildCabinetOffer(Q, Object.assign({}, draft, {kpp_support: true}), neg.context);
    const evaluation = evaluateCabinetPartner(S, 'kpp', probe);
    const gate = (probe.gates || []).filter(g => g.actor === 'kpp' && relation(S, 'kpp') < g.min)[0];
    const refusal = gate ? L('The communists refuse: our relations with them are too cool.', 'Komuniści odmówią: nasze stosunki z nimi są zbyt chłodne.') :
      L('The communists refuse: the offer gives them too little.', 'Komuniści odmówią: oferta daje im za mało.');
    // The army (the hidden relation of 2.14) counts only in chapter IV: −10 for the support from outside, −20 for ministers (K8A).
    const army = rules.chapterNumber(S) >= 4;
    const line = !evaluation.accept ? refusal : front ?
      L('The KPP gets no portfolio, but its ' + seats + ' MPs vote for the cabinet.' + (army ? ' The army dislikes it less than ministers of the KPP.' : ''),
        'KPP nie dostaje teki, ale jej ' + seats + ' ' + rules.plural(seats, 'poseł głosuje', 'posłowie głosują', 'posłów głosuje') + ' za rządem.' +
        (army ? ' Wojsku przeszkadza to mniej niż ministrowie z KPP.' : '')) :
      L('+' + seats + ' MPs for the cabinet, without ministers of the KPP.' + (army ? ' The army dislikes it.' : ''),
        '+' + seats + ' ' + rules.plural(seats, 'poseł', 'posłów', 'posłów') + ' za rządem, bez ministrów z KPP.' + (army ? ' Nie podoba się to wojsku.' : ''));
    return {shown: true, on: on, available: on || evaluation.accept, title: title, line: line};
  }

  // Step 2: what the player should know about each prime minister (Z — 0.79, decision 3 of 14 X 2026): who he is, who stands
  // behind him and who against him (with their MPs), his programme, what choosing him gains and what it costs — short lines, no
  // history lesson. Earlier (0.61, 0.71, 0.72, 0.76) one sentence. A greyed candidate shows the same lines after the reason.
  function candidateNote(Q, candidateId, unavailableReason) {
    const S = Q.S, candidate = CANDIDATES[candidateId];
    const clubsIn = ids => ids.filter(id => seatsOf(S, id) > 0);
    const withSeats = ids => {
      const present = clubsIn(ids);
      return present.length ? listNames(present) + L(' (' + seatsOfList(S, present) + ' MPs).', ' (' + seatsOfList(S, present) + ' posłów).') : '';
    };
    const line = (label, text) => text ? '<strong>' + label + '</strong> ' + text : '';
    let who = '', behind = '', against = '', programme = '', gain = '', cost = L('none.', 'brak.');
    // Z — 2.41 (R3 3.6): every prime minister of PPS costs the peace of the other factions (PREMIER_FACTION).
    const ownGain = name => L(name[0] + ' grows stronger and its discontent falls (−' + PREMIER_FACTION.dissent + ').', name[1] + ' a niezadowolenie w tej frakcji spada (−' + PREMIER_FACTION.dissent + ').');
    const ownCost = L('the discontent of the other factions of PPS rises (+' + PREMIER_FACTION.others + ').', 'niezadowolenie pozostałych frakcji PPS wzrasta (+' + PREMIER_FACTION.others + ').');
    if (candidateId === 'pilsudski') {
      who = L('by an agreement with us he stands at the head of a legal cabinet, which answers to the Sejm like any other.',
        'na mocy porozumienia z nami staje na czele legalnego rządu, który odpowiada przed Sejmem jak każdy inny.');
      gain = L('once he takes office, the pressure of his supporters on the cabinet eases.', 'gdy obejmie urząd, nacisk jego zwolenników na rząd słabnie.');
      cost = L('none.', 'brak.');
    } else if (candidateId === 'daszynski' || candidateId === 'niedzialkowski') {
      who = candidateId === 'daszynski' ? L('the leader of PPS, tied to the Centrum of the party.', 'przywódca PPS, związany z Centrum partii.') :
        L('the chairman of the club of PPS in the Sejm, tied to the Centrum of the party.', 'przewodniczący klubu PPS w Sejmie, związany z Centrum partii.');
      behind = L('the parties that want to govern with PPS.', 'partie, które chcą rządzić z PPS.');
      gain = ownGain(['Centrum PPS', 'Centrum PPS się wzmacnia,']);
      cost = ownCost;
    } else if (candidateId === 'moraczewski') {
      who = L('he belongs to the Piłsudczycy of PPS.', 'należy do piłsudczyków w PPS.');
      behind = L('the clubs friendly to Piłsudski.', 'kluby życzliwe Piłsudskiemu.');
      against = withSeats(['zln', 'pschd']);
      gain = ownGain(['the faction of the Piłsudczycy', 'piłsudczycy w PPS się wzmacniają,']);
      cost = ownCost;
    } else if (candidateId === 'czapinski') {
      who = L('he belongs to the Left of PPS.', 'należy do Lewicy PPS.');
      behind = withSeats(['psl_wyzwolenie']);
      against = withSeats(['psl_piast', 'npr', 'pschd', 'zln']);
      gain = ownGain(['the Left of PPS', 'Lewica PPS się wzmacnia,']);
      cost = ownCost;
    } else if (candidate.party) {
      who = L('the leader of ' + ACTOR_PROFILES[candidate.party].name + '.', 'przywódca ' + actorName(candidate.party) + '.');
      behind = withSeats([candidate.party]);
      gain = L('after the appointment +' + PREMIER_RELATION + ' relation with his party.', 'po powołaniu stosunki z jego partią się poprawią (+' + PREMIER_RELATION + ').');
    } else {
      // Z — 0.72 (8 X 2026): only the one non-party man the head of state proposes is marked as his candidate; another man of
      // the period is described as what he is (decision 2B: Nowak may stand in VI–VII 1922 beside Śliwiński).
      const head = headCandidate(Q);
      const neg = S.negotiation;
      const goesAgainst = !!neg && againstNaczelnik(Q, Object.assign({}, neg.draft, {candidate_id: candidateId}));
      const president = Q.polish_presidency && Q.polish_presidency.current && Q.polish_presidency.current.office_id === 'prezydent_rp';
      const profile = EXPERT_STANCES[candidateId];
      let role;
      if (candidateId === head) {
        role = president ? L('the candidate of the President for this period', 'kandydat Prezydenta na ten okres') :
          L('the candidate of the Naczelnik Państwa (Piłsudski) for this period', 'kandydat Naczelnika Państwa (Piłsudskiego) na ten okres');
      } else if (candidateId === 'nowak' && head === 'sliwinski') {
        role = L('the candidate of a compromise in the Sejm', 'kandydat sejmowego kompromisu');
        gain = L('the right does not fight him, so he has a better chance of a majority in the Sejm.',
          'prawica go nie zwalcza, więc łatwiej mu o większość w Sejmie.');
      } else if (partyWindow(candidateId, Q.time)) {
        // Z — 0.88 (decision 4A): Śliwiński as the non-party candidate of the left.
        role = L('close to PPS and Piłsudski, the left may make him prime minister of its cabinet', 'bliski PPS i Piłsudskiemu; lewica może uczynić go premierem swojego gabinetu');
      } else {
        role = L('he stands in this period, but is not the candidate of the head of state', 'kandyduje w tym okresie, ale nie jest kandydatem głowy państwa');
      }
      who = L('a non-party expert; ', 'bezpartyjny fachowiec; ') + role + '.';
      if (profile) {
        behind = withSeats(profile.for);
        against = profile.against.length ? withSeats(profile.against) : L('nobody.', 'nikt.');
      }
      programme = describeProgramme(candidate.programme) + '.';
      if (candidateId === head && !president) cost = L('none — supporting him costs nothing with Piłsudski.', 'brak — poparcie go nie zrazi Piłsudskiego.');
      // Z — 1.08 (the user's note): the cost in plain words — the resources of the party for the talks, and the relation with Piłsudski.
      else if (goesAgainst) cost = L(rules.units(AGAINST_NACZELNIK.cash) + ' for the talks, and the relation with Piłsudski worsens (−' + AGAINST_NACZELNIK.relation +
        '), because we go against the choice of the Naczelnik.', rules.units(AGAINST_NACZELNIK.cash, 'resources', 'nom') + ' na rozmowy, a stosunki z Piłsudskim się pogarszają (−' +
        AGAINST_NACZELNIK.relation + '), bo idziemy wbrew wyborowi Naczelnika.');
    }
    const lines = [
      '<strong>' + candidate.name + '</strong>',
      unavailableReason ? line(L('Not available now:', 'Teraz niedostępny:'), unavailableReason) : '',
      line(L('Who he is:', 'Kim jest:'), who),
      line(L('Behind him:', 'Za nim stoją:'), behind),
      line(L('Against him:', 'Przeciw niemu:'), against),
      line(L('Programme:', 'Program:'), programme),
      line(L('Gain:', 'Zysk:'), gain),
      line(L('Cost of choosing him:', 'Koszt wyboru:'), cost),
    ].filter(Boolean);
    return '<span class="pl-cand-note">' + lines.join('<br>') + '</span>';
  }

  // Step 2 shows the possible prime ministers and, greyed, the leaders of the cabinet's own parties and the experts of
  // the period who cannot lead it (candidateOptions).
  function candidateShown(Q, candidateId) {
    const neg = Q.S.negotiation;
    if (!neg || !CANDIDATES[candidateId]) return false;
    return candidateOptions(Q, neg.draft).some(o => o.id === candidateId);
  }

  // Z — 0.71 (decision 0 of 7 X 2026): the introduction of every formation — why a cabinet is formed now, who appoints it,
  // the Sejm and what PPS decides.
  function formationIntro(Q) {
    const S = Q.S, neg = S.negotiation;
    const reason = neg ? neg.context.reason : 'initiative';
    const fallen = S.cabinet ? S.cabinet.pm_name : '';
    let why;
    if (reason === 'post_election') {
      // Z — 1.67 (decision 1A of 5 XII 2026): plain sentences, the cabinet named by its prime minister.
      const pmId = S.cabinet && S.cabinet.pm;
      const gen = imposedPl(S.cabinet) || (pmId && NAME_GEN_PL[pmId] ? 'gabinet ' + NAME_GEN_PL[pmId] : 'gabinet, na którego czele stoi ' + fallen);
      why = L('After the election the Sejm has a new composition, so a new cabinet is needed. Until it is formed, ' + (imposedPl(S.cabinet) ? fallen : 'the present cabinet of ' + fallen) + ' stays in office.',
        'Po wyborach Sejm ma nowy skład, więc potrzebny jest nowy rząd. Dopóki nie powstanie, urzęduje dotychczasowy ' + gen + '.');
    } else if (reason === 'initiative') {
      why = L('A cabinet crisis is open. PPS can make its own offer.',
        'Trwa kryzys gabinetowy. PPS może złożyć własną ofertę.');
    } else {
      // Z — 1.71 (decision 5A of 10 XII 2026): two plain sentences, the cabinet named by its prime minister.
      const pmId = S.cabinet && S.cabinet.pm;
      const fell = imposedPl(S.cabinet) ? upperFirst(imposedPl(S.cabinet)) + ' upadł.' :
        pmId && NAME_GEN_PL[pmId] ? 'Rząd ' + NAME_GEN_PL[pmId] + ' upadł.' : 'Rząd, na którego czele stał ' + fallen + ', upadł.';
      why = L((imposedPl(S.cabinet) ? upperFirst(fallen) : 'The cabinet of ' + fallen) + ' has fallen. Until a new cabinet is appointed, it carries on as a caretaker cabinet.',
        fell + ' Do czasu powołania nowego rządu pełni obowiązki jako rząd tymczasowy.');
    }
    const head = Q.polish_presidency && Q.polish_presidency.current;
    const president = head && head.office_id === 'prezydent_rp';
    const headName = head && head.holder_id ? head.holder_name : (president ? '' : 'Józef Piłsudski');
    const expert = headCandidate(Q);
    // Z — 2.25: in a people's republic without a President the constituent assembly appoints the cabinet.
    const appoints = head && head.status === 'trl' ? L('There is no President, so the constituent assembly appoints the cabinet.', 'Prezydenta nie ma, więc rząd powołuje zgromadzenie ustawodawcze.') :
      president ? L('The President' + (headName ? ', ' + headName + ',' : '') + ' appoints the cabinet.',
      'Rząd powołuje Prezydent' + (headName ? ' ' + headName : '') + '.') :
      L('The Naczelnik Państwa, ' + headName + ', appoints the cabinet.', 'Rząd powołuje Naczelnik Państwa ' + headName + '.');
    // Z — 1.67 (decision 1A): what the candidate of the head of state means — the prime minister he wants for a cabinet of experts
    // (another expert goes against the Naczelnik, AGAINST_NACZELNIK).
    const who = president ? L('the President', 'Prezydent') : L('the Naczelnik', 'Naczelnik');
    // Z — 1.71 (the user's note 6 of 10 XII 2026): nothing is said when the head of state has no candidate.
    const candidate = expert ? L(' If a cabinet of experts is formed, ' + who + ' wants ' + CANDIDATES[expert].name + ' to lead it.',
      ' Jeśli powstanie rząd fachowców, ' + who + ' chce, by stanął na jego czele ' + CANDIDATES[expert].name + '.') : '';
    const clubs = S.parliament.clubs.filter(c => c.id !== 'other' && c.seats > 0).slice().sort((a, b) => b.seats - a.seats)
      .slice(0, 6).map(c => describeParty(c.id) + ' ' + c.seats).join(', ');
    const sejm = L('The Sejm has ' + seatsOfList(S, S.parliament.clubs.map(c => c.id)) + ' MPs; a majority is ' + majorityRequired(S) +
      '. The largest clubs: ' + clubs + '. PPS has ' + seatsOf(S, 'pps') + '.',
      'Sejm liczy ' + seatsOfList(S, S.parliament.clubs.map(c => c.id)) + ' posłów; większość to ' + majorityRequired(S) +
      '. Największe kluby: ' + clubs + '. PPS ma ' + seatsOf(S, 'pps') + '.');
    // Z — 1.69 (the user's note 6 of 9 XII 2026): the last sentence in the user's words.
    const plan = L('First we choose the kind of cabinet and the role of PPS, then the prime minister and, if we enter the cabinet, our ministries. On the last page we will see whether our offer has won the support of other clubs; if it has, it becomes binding then.',
      'Najpierw wybieramy rodzaj rządu i rolę PPS, potem premiera, a jeśli wchodzimy do rządu — także nasze ministerstwa. Na ostatniej stronie zobaczymy, czy nasza oferta zdobyła poparcie innych klubów; jeśli tak, wtedy będzie wiążąca.');
    return {why: why, appoints: appoints + candidate, sejm: sejm, plan: plan};
  }

  // Z — 0.71: the offer in words, for the summary — what we chose, apart from what follows from it.
  // Z — 1.70 (the user's note 1 of 10 XII 2026): one fact per line, without the label "Our offer" (the page is the summary of our
  // offer) and without the programme — the kind of cabinet, the role of PPS and the prime minister by name, then only what applies.
  const RECAP_CLUBS = Object.freeze({jewish_rep: ['the Jewish representation', 'reprezentacja żydowska'],
    other_minorities_rep: ['the other national minorities', 'pozostałe mniejszości narodowe']});
  function offerRecap(Q) {
    const neg = Q.S.negotiation, draft = neg.draft, config = CONFIGURATIONS[draft.configuration_id];
    if (draft.pps_mode === 'opposition') return L('PPS stays in opposition.', 'PPS zostaje w opozycji.');
    const offer = buildCabinetOffer(Q, draft, neg.context);
    const own = PORTFOLIOS.filter(key => offer.portfolios[key] === 'pps');
    const lines = [capitalise(cabinetWords(draft.configuration_id)),
      draft.pps_mode === 'member' ? L('PPS in the cabinet', 'PPS w rządzie') : L('PPS supports it from outside', 'PPS popiera z zewnątrz'),
      L('Prime minister: ', 'Premier: ') + ((CANDIDATES[draft.candidate_id] || {}).name || '—')];
    if (draft.pps_mode === 'member' && !config.expert) lines.push(L('PPS portfolios: ', 'Resorty PPS: ') + (own.length ? own.map(portfolioShort).join(', ') : L('none', 'brak')));
    const clubs = offer.supporters.filter(id => SEGMENTS.indexOf(id) >= 0);
    if (clubs.length) {
      lines.push(L('Support of the minorities: ', 'Poparcie mniejszości: ') +
        clubs.map(id => L(RECAP_CLUBS[id][0], RECAP_CLUBS[id][1]) + ' (' + concessionName(concessionOf(offer, id)) + ')').join(L(' and ', ' i ')));
    }
    if (againstNaczelnik(Q, draft)) {
      lines.push(L('Against the Naczelnik’s candidate: relations with Piłsudski worsen (−' + AGAINST_NACZELNIK.relation + ') and the talks cost ' + AGAINST_NACZELNIK.cash + ' unit of party money',
        'Wbrew kandydatowi Naczelnika: stosunki z Piłsudskim się pogorszą (−' + AGAINST_NACZELNIK.relation + '), a rokowania kosztują ' + AGAINST_NACZELNIK.cash + ' jednostkę środków'));
    }
    if (stabilisationTermsOpen(draft, Q) && offer.stabilisation_terms !== 'none') {
      // Z — 1.73 (decision 4B of 10 XII 2026): our demands on the repair of the currency, in plain words.
      lines.push(L({loan: 'Our demands: the repair of the currency spread over time, with a loan instead of cuts', protections: 'Our demands: benefits for the unemployed, paid for by a wealth tax'}[offer.stabilisation_terms],
        {loan: 'Nasze żądania: naprawa waluty rozłożona w czasie, z pożyczką zamiast cięć', protections: 'Nasze żądania: zasiłki dla bezrobotnych opłacone podatkiem majątkowym'}[offer.stabilisation_terms]));
    }
    return lines.join(LINE_BREAK);
  }

  // Z — Koalicja (the user's decisions of 7 XI 2026): what PPS promises in the offer — only the concessions that win the support
  // of the minority clubs, with their dates; the programme itself is the plan of the cabinet and promises nothing.
  const CLUB_TO = Object.freeze({jewish_rep: ['To the Jewish representation', 'Reprezentacji żydowskiej'],
    other_minorities_rep: ['To the other national minorities', 'Pozostałym mniejszościom']});
  function promisesText(Q, offer) {
    const due = rules.monthYear(Q.time + 6, 'gen');
    const lines = [];
    for (const club of (offer.supporters || []).filter(id => SEGMENTS.indexOf(id) >= 0)) {
      const concession = concessionOf(offer, club);
      if (!concession) continue;
      const id = (offer.minority_concessions || {})[club];
      const what = id === 'equality' ? L('equality before the law, so we may give Poles no priority for land and impose no Polish school',
        'równość wobec prawa, więc nie wolno nam dawać Polakom pierwszeństwa przy ziemi ani narzucać szkoły polskiej') :
        id === 'autonomy' ? L('self-government in the east by the start of ' + rules.monthYear(Q.time + 6) + ' (Interior)',
          'samorząd na wschodzie do początku ' + due + ' (Sprawy Wewnętrzne)') :
        L('schools in their own language or bilingual ones by the start of ' + rules.monthYear(Q.time + 6) + ' (Education)',
          'szkoły w ich języku albo dwujęzyczne do początku ' + due + ' (Oświata)');
      lines.push(L(CLUB_TO[club][0], CLUB_TO[club][1]) + ': ' + what + '.');
    }
    return lines.join(' ');
  }

  // Step 4: the influence points of PPS in words.
  function pointsText(Q, draft) {
    const config = CONFIGURATIONS[draft.configuration_id];
    if (draft.pps_mode !== 'member' || config.expert) return L('PPS is outside the cabinet and takes no portfolios.', 'PPS jest poza gabinetem i nie obejmuje resortów.');
    if (config.majority_alone) return L('PPS governs alone and takes every portfolio.', 'PPS rządzi sama i obejmuje wszystkie resorty.');
    if (config.portfolio_map) return L('The portfolios of this cabinet are fixed.', 'Resorty tego gabinetu są ustalone.');
    // Z — 1.22 (decision 5A of 22 XI 2026): a plain counter of what is left.
    const ip = influencePoints(Q, draft), cost = claimCost(draft.portfolio_claim);
    return L('Influence points: ' + (ip.points - cost) + ' of ' + ip.points + ' left.', 'Punkty wpływu: zostało ' + (ip.points - cost) + ' z ' + ip.points + '.') +
      // Z — 2.41 (R3 2.31): the points serve only this page.
      (ip.points - cost > 0 ? ' ' + L('Points we do not use are lost.', 'Niewydane punkty przepadają.') : '') +
      (ip.shadow ? ' ' + L('Our shadow cabinet adds ' + ip.shadow + ' of them, thanks to reformism.', 'Dzięki reformizmowi mamy gabinet cieni, który dodaje ich ' + ip.shadow + '.') : '');
  }

  // The cards that each portfolio opens (PolishProjects.CARDS).
  const PORTFOLIO_GIVES = Object.freeze({
    labor: ['We decide on the rights of labour, the benefits and the public works.', 'Decydujemy o prawach pracowniczych, zasiłkach i robotach publicznych.'],
    interior: ['We decide on the police, the civil liberties and the eastern borderlands.', 'Decydujemy o policji, wolnościach obywatelskich i Kresach.'],
    finance: ['We decide on the taxes, the loans and the credit.', 'Decydujemy o podatkach, pożyczkach i kredycie.'],
    economic: ['We decide on the state orders and on the fate of the plants.', 'Decydujemy o zamówieniach państwa i losie zakładów.'],
    justice: ['We decide on the courts and the family law.', 'Decydujemy o sądach i prawie rodzinnym.'],
    agriculture: ['We decide on the land reform and the help for the countryside.', 'Decydujemy o reformie rolnej i pomocy dla wsi.'],
    reichswehr: ['We decide on the control over the army.', 'Decydujemy o kontroli nad wojskiem.'],
    education: ['We decide on the schools, those of the minorities too, and on culture.', 'Decydujemy o szkołach, także mniejszości, i o kulturze.'],
  });
  // Step 4: one line for one portfolio — its cost and who takes it now.
  function portfolioLine(Q, key) {
    const neg = Q.S.negotiation;
    const offer = buildCabinetOffer(Q, neg.draft, neg.context);
    const status = portfolioStatus(Q, key);
    const owner = offer.portfolios[key];
    // Z — 1.22: the cost in influence points and who takes the portfolio without us, in words.
    const who = owner === 'expert' ? (key === 'reichswehr' ? (campGeneral(Q.S) ? L('a general of Piłsudski', 'generał Piłsudskiego') : L('a non-party general', 'bezpartyjny generał')) :
      L('a non-party expert', 'bezpartyjny fachowiec')) :
      plainParties([owner]);
    // Z — 2.41 (R3 2.31): and what the portfolio is for.
    const cost = PORTFOLIO_COSTS[key], gives = PORTFOLIO_GIVES[key] ? L(PORTFOLIO_GIVES[key][0], PORTFOLIO_GIVES[key][1]) + ' ' : '';
    return gives + (owner === 'pps' ? L('Costs ' + cost + ' influence points; PPS takes it.', 'Kosztuje ' + cost + ' punktów wpływu; obejmuje go PPS.') :
      L('Costs ' + cost + ' influence points; without us ' + who + ' takes it.', 'Kosztuje ' + cost + ' punktów wpływu; bez nas obejmie go ' + who + '.')) +
      (status.note ? ' ' + status.note : '');
  }

  // The hub of the formation card: the four steps, the partners' scores, the votes and what the commit would do.
  function formationView(Q) {
    const S = Q.S, neg = S.negotiation;
    if (!neg) return null;
    const draft = neg.draft;
    const config = CONFIGURATIONS[draft.configuration_id];
    const offer = buildCabinetOffer(Q, draft, neg.context);
    const assessed = assessDraft(Q);
    const record = assessed.pps_offer;
    const own = PORTFOLIOS.filter(key => offer.portfolios[key] === 'pps');
    const partnerLines = record ? record.evaluations.map(e => partnerLine(S, assessed.offer, e)) : [];
    let verdict;
    if (!record) {
      // Z — 0.81: the same words as the variant „We stay in opposition”.
      // Z — 1.70 (decision 2B of 10 XII 2026): without "PPS stays in opposition", which the summary already says above.
      verdict = oppositionLine(Q);
    } else if (record.accepted) {
      // Z — 1.70 (decision 2B): an offer that passes needs no verdict — the partners and the votes above already show it.
      verdict = '';
    } else {
      verdict = L('This offer fails (' + record.reason + '). Then ', 'Ta oferta nie przejdzie (' + reasonText(record.reason) + '). Wtedy ') + fallbackText(Q) + '.';
    }
    const intro = formationIntro(Q);
    const steps = formationSteps(Q);
    return {
      intro: intro, recap: offerRecap(Q), steps: steps, variant: currentVariant(draft),
      mandatory: neg.mandatory, cost_t: formationCost(Q, neg), reason: neg.context.reason,
      cost_line: formationCost(Q, neg) ? L('Cost: the month\'s decision.', 'Koszt: decyzja miesiąca.') : L('Cost: 0 resources.', 'Koszt: 0 jednostek środków.'),
      configuration: configName(draft.configuration_id), candidate: (CANDIDATES[draft.candidate_id] || {}).name || '—',
      candidate_note: draft.pps_mode === 'opposition' ? '' : candidateNote(Q, draft.candidate_id),
      mode: L(MODE_NAMES[offer.pps_mode], MODE_NAMES_PL[offer.pps_mode]),
      minorities: offer.minority_terms.length ? L('requested', 'zabiegamy o nie') : L('not requested', 'nie zabiegamy'),
      minority_seats: seatsOfList(S, SEGMENTS),
      stabilisation_open: stabilisationTermsOpen(draft, Q),
      stabilisation: L({none: 'no terms', loan: 'a loan and limited cuts', protections: 'protections and a heavier burden on wealth'}[offer.stabilisation_terms] || 'no terms',
        {none: 'bez warunków', loan: 'pożyczka i ograniczone cięcia', protections: 'zasiłki dla bezrobotnych i większe obciążenie majątku'}[offer.stabilisation_terms] || 'bez warunków'),
      minority_allowed: !!config.minority_support,
      portfolios: offer.pps_mode === 'member' ? (own.length ? own.map(portfolioShort).join(', ') : L('none', 'brak')) : L('none (outside the cabinet)', 'brak (poza gabinetem)'),
      points: pointsText(Q, draft),
      allocation: PORTFOLIOS.map(key => portfolioShort(key) + ': ' + describeParty(offer.portfolios[key])).join('; '),
      partner_lines: partnerLines,
      partners_text: record ? partnersText(S, assessed.offer, record.evaluations) : '',
      clubs: config.expert ? L('a non-party cabinet', 'gabinet bezpartyjny') : clubsText(S, offer.members),
      members_seats: seatsOfList(S, offer.members), requested_seats: forecast(Q, offer, offer.members.concat(offer.supporters)).yes, majority: majorityRequired(S),
      votes: record ? votesText(S, record.forecast) + budgetText(record.budget) : '',
      minority_clubs: SEGMENTS.map(id => minorityClubView(Q, id)),
      kpp_support: kppSupportView(Q),
      verdict: verdict,
      programme: config.expert ? describeProgramme((CANDIDATES[draft.candidate_id] || {}).programme) : describeProgramme(offer.programme),
      promises: offer.pps_mode === 'opposition' ? '' : promisesText(Q, offer),
    };
  }

  // The premiership agreed on the card of 16.7 already cost its action: its formation takes no second T.
  function formationCost(Q, neg) {
    if (!neg.cost_t) return 0;
    return neg.draft && neg.draft.candidate_id === 'pilsudski' && pilsudskiPremierAgreed(Q.S) ? 0 : neg.cost_t;
  }

  function closeNegotiation(S, result) {
    const neg = S.negotiation;
    neg.phase = 'result';
    neg.result = result;
    S.history.negotiations.push(copy(neg));
    S.negotiation = null;
  }

  // The answers to the offer being prepared (8.3, 8.6), without changing anything: the record of the PPS offer and,
  // when it is accepted, the cabinet to appoint. The screen shows it live; the commit applies it (Z — 0.61).
  function assessDraft(Q, draftOverride) {
    const S = Q.S, neg = S.negotiation;
    const draft = draftOverride || neg.draft;
    const context = neg.context;
    if (draft.pps_mode === 'opposition') return {pps_offer: null, offer: null, entry: null};
    if (CONFIGURATIONS[draft.configuration_id].expert) {
      const entry = expertEntry(Q, draft.candidate_id, [], true);
      entry.offer.stabilisation_terms = stabilisationTermsOpen(draft, Q) ? draft.stabilisation_terms || 'none' : 'none';
      // Without an agreement on the terms there is no support (test "Tolerowanie B14").
      const terms = entry.offer.stabilisation_terms === 'protections' ? protectionTermsAnswer(Q, entry) : null;
      if (terms && !terms.accept && entry.ok) {
        entry.ok = false;
        entry.reason = terms.reason;
      }
      return {pps_offer: {configuration_id: 'expert', candidate_id: draft.candidate_id, evaluations: entry.evaluations,
        forecast: entry.forecastSummary, accepted: entry.ok, reason: entry.ok ? '' : entry.reason, terms_answer: terms}, offer: entry.offer,
        entry: entry.ok ? {offer: entry.offer, evaluations: entry.signed, forecast: entry.forecast} : null, lines: entry.forecast.lines};
    }
    const offer = buildCabinetOffer(Q, draft, context);
    if (neg.advisor_bonus && neg.advisor_bonus_until >= Q.time && BROAD_CONFIGURATIONS.indexOf(offer.configuration_id) >= 0) {
      offer.advisor_bonus = neg.advisor_bonus;
    }
    const evaluations = evaluateOffer(Q, offer, context);
    const members = offer.members.filter(m => m !== 'pps');
    const membersAccept = members.every(m => evaluations.filter(e => e.actor === m)[0].accept);
    const acceptedSupporters = offer.supporters.filter(s => s === 'pps' || (evaluations.filter(e => e.actor === s)[0] || {}).accept);
    const supporting = offer.members.concat(acceptedSupporters);
    const fc = forecast(Q, offer, supporting);
    const budget = budgetForecast(Q, offer, supporting);
    const acceptedPartners = evaluations.filter(e => e.accept).length;
    const candidateOk = draft.candidate_id !== 'daszynski' || CONFIGURATIONS[draft.configuration_id].majority_alone || acceptedPartners >= 2 || rules.chapterNumber(S) >= 3;
    const ok = membersAccept && candidateOk && fc.viable && budget.passes && (offer.members.length > 0 || acceptedSupporters.length > 1);
    const record = {configuration_id: offer.configuration_id, candidate_id: offer.candidate_id, evaluations: evaluations,
      forecast: {yes: fc.yes, no: fc.no, abstain: fc.abstain, majority: fc.majority, viable: fc.viable, minority_reaction: fc.minority_reaction}, accepted: ok,
      budget: budget,
      reason: ok ? '' : (!membersAccept ? 'a cabinet partner refused' : !candidateOk ? 'fewer than two partners accept Daszyński' :
        !fc.viable ? 'too few votes for the budget and against dismissal' : !budget.passes ? 'no majority for its first budget' : 'no signed support')};
    // Z — 1.69: the lines of the vote by club (lines) let step 1 name who backs the cabinet and who votes against it.
    if (!ok) return {pps_offer: record, offer: offer, entry: null, lines: fc.lines};
    offer.supporters = acceptedSupporters;
    return {pps_offer: record, offer: offer, entry: {offer: offer, evaluations: evaluations.filter(e => e.accept), forecast: fc}, lines: fc.lines};
  }

  // ---- Z — 2.46 (the card „Partner nie chce premiera z PPS”, approved 1 I 2027) --------------------------------------------------------------
  // From chapter II, when PPS offers a cabinet under a prime minister of its own and its partners accept the programme, the largest of the parties of
  // the centre and the countryside among them may still fear such a premier. It happens once in a term of the Sejm: the better our relations and the more
  // MPs we have than the partner, the rarer. PPS gives the partner the Interior and Agriculture, gives it the office of prime minister, or does not give
  // way; the partner answers after the choice. A partner that broke off the talks, or got the office, accepts no prime minister of PPS until the next
  // election. Game values (P); alternate history, without a source.
  const HESITATION = Object.freeze({parties: Object.freeze(['psl_wyzwolenie', 'psl_piast', 'npr', 'pschd']), portfolios: 2, given: Object.freeze(['interior', 'agriculture']),
    base: 0, per_relation: 0.01, relation: 60, per_seat: 0.002, min: 0.05, max: 0.95,
    each_portfolio: 0.15, ministries: Object.freeze({lewica: 3}), premier: Object.freeze({lewica: 5}), hold: Object.freeze({lewica: -4})});
  const termOf = S => (S.parliament && S.parliament.term ? S.parliament.term.result_id || null : null);
  function hesitationRecord(S) {
    const h = S.politics && S.politics.premier_hesitation;
    return h && h.term === termOf(S) ? h : null;
  }
  const samePeasants = (S, a, b) => a === b || (slUnited(S) && ['psl_wyzwolenie', 'psl_piast'].indexOf(a) >= 0 && ['psl_wyzwolenie', 'psl_piast'].indexOf(b) >= 0);
  function premierRefused(S, partyId) {
    const h = S && S.politics ? hesitationRecord(S) : null;
    return !!h && (h.outcome === 'refused' || h.choice === 'premier') && samePeasants(S, h.partner, partyId);
  }
  const premierGiven = (S, draft) => {
    const h = hesitationRecord(S);
    return !!h && h.choice === 'premier' && samePeasants(S, (CANDIDATES[draft.candidate_id] || {}).party, h.partner);
  };
  const HESITANT = Object.freeze({psl_wyzwolenie: ['PSL Wyzwolenie', 'PSL „Wyzwolenie”', 'na wsi', 'in the countryside', 'jego'], psl_piast: ['PSL Piast', 'PSL „Piast”', 'na wsi', 'in the countryside', 'jego'],
    sl: ['The People’s Party', 'Stronnictwo Ludowe', 'na wsi', 'in the countryside', 'jego'], npr: ['The National Workers’ Party', 'Narodowa Partia Robotnicza', '', '', 'jej'],
    pschd: ['The Christian Democratic Party', 'Chadecja', '', '', 'jej'], sp: ['The Labour Party', 'Stronnictwo Pracy', '', '', 'jego']});
  const hesitantWords = (S, id) => HESITANT[slUnited(S) && ['psl_wyzwolenie', 'psl_piast'].indexOf(id) >= 0 ? 'sl' : spUnited(S) && SP_PAIR[id] ? 'sp' : id];
  function premierRefusedWhy(S, id) {
    const w = hesitantWords(S, id);
    return L(w[0] + ' accepts no prime minister of PPS until the next election.', w[1] + ' do następnych wyborów nie zgodzi się na premiera z PPS.');
  }
  // The chance that the partner accepts our prime minister.
  function premierChance(S, partnerId, extra) {
    const X = HESITATION;
    return clip(X.base + X.per_relation * (relation(S, partnerId) - X.relation) + X.per_seat * (seatsOf(S, 'pps') - seatsOf(S, partnerId)) + (extra || 0), X.min, X.max);
  }
  // The partner that hesitates over the offer being prepared, or null.
  function premierHesitates(Q) {
    const S = Q.S, neg = S.negotiation;
    if (!neg || neg.kind !== 'cabinet' || neg.phase !== 'draft' || rules.chapterNumber(S) < 2 || hesitationRecord(S)) return null;
    const draft = neg.draft;
    if (draft.pps_mode !== 'member' || (CANDIDATES[draft.candidate_id] || {}).party !== 'pps' || CONFIGURATIONS[draft.configuration_id].majority_alone) return null;
    const record = assessDraft(Q).pps_offer;
    if (!record || !record.accepted) return null;
    const members = CONFIGURATIONS[draft.configuration_id].members.filter(id => HESITATION.parties.indexOf(id) >= 0);
    const partner = members.sort((a, b) => seatsOf(S, b) - seatsOf(S, a) || compareId(a, b))[0];
    if (!partner) return null;
    return rules.roll(S, 'premier:hesitates:' + termOf(S)) < premierChance(S, partner) ? null : partner;
  }
  // The politician of the partner who can stand at the head of the cabinet.
  function partnerLeader(Q, partnerId) {
    const S = Q.S, abroad = globalThis.PolishSecurity && globalThis.PolishSecurity.witosAbroad && globalThis.PolishSecurity.witosAbroad(Q);
    return CANDIDATE_ORDER.filter(id => CANDIDATES[id].party && CANDIDATES[id].party !== 'pps' && samePeasants(S, CANDIDATES[id].party, partnerId) && !(id === 'witos' && abroad) &&
      seatsOf(S, CANDIDATES[id].party) > 0 && Q.S.negotiation && CONFIGURATIONS[Q.S.negotiation.draft.configuration_id].members.indexOf(CANDIDATES[id].party) >= 0)[0] || null;
  }
  const givenHere = draft => HESITATION.given.filter(key => (draft.portfolio_claim || []).indexOf(key) >= 0);
  function hesitationStatus(Q, choice) {
    const partner = premierHesitates(Q);
    if (!partner) return {available: false, reason: ''};
    if (choice === 'ministries' && !givenHere(Q.S.negotiation.draft).length) {
      return {available: false, reason: L('We have asked for neither of these portfolios, so we have nothing to give up.', 'Nie prosiliśmy o żaden z tych resortów, więc nie mamy czego oddać.')};
    }
    if (choice === 'premier' && !partnerLeader(Q, partner)) {
      return {available: false, reason: L('This party has nobody today who could stand at the head of the cabinet.', 'Ta partia nie ma dziś polityka, który mógłby stanąć na czele rządu.')};
    }
    return ['ministries', 'premier', 'hold'].indexOf(choice) >= 0 ? {available: true, reason: ''} : {available: false, reason: ''};
  }
  function hesitationView(Q) {
    const S = Q.S, partner = premierHesitates(Q);
    if (!partner) return null;
    const w = hesitantWords(S, partner), X = HESITATION, given = givenHere(S.negotiation.draft), signed = v => (v > 0 ? '+' : '−') + Math.abs(v);
    Q.pl_hes_intro = L(w[0] + ' backs the common programme, but it fears that under a prime minister of PPS it will lose voters' + (w[3] ? ' ' + w[3] : '') + '. Without its MPs the right may form the cabinet.',
      w[1] + ' popiera wspólny program, ale boi się, że pod premierem z PPS straci wyborców' + (w[2] ? ' ' + w[2] : '') + '. Bez ' + w[4] + ' posłów rząd może utworzyć prawica.');
    const one = given.length === 1 ? given[0] : null;
    Q.pl_hes_ministries_title = one === 'interior' ? L('Give the partner the Interior', 'Oddaj partnerowi Sprawy Wewnętrzne') : one === 'agriculture' ? L('Give the partner Agriculture', 'Oddaj partnerowi Rolnictwo') :
      L('Give the partner the Interior and Agriculture', 'Oddaj partnerowi Sprawy Wewnętrzne i Rolnictwo');
    Q.pl_hes_ministries_line = L('Cost: 0 resources. We lose ' + (one ? 'an important portfolio' : 'two important portfolios') + ' to persuade the partner to accept our prime minister. The discontent of the Left of PPS rises (' + signed(X.ministries.lewica) + ').',
      'Koszt: 0 jednostek środków. Tracimy ' + (one ? 'ważny resort' : 'dwa ważne resorty') + ', żeby przekonać partnera do naszego premiera. Niezadowolenie Lewicy PPS wzrasta (' + signed(X.ministries.lewica) + ').');
    Q.pl_hes_ministries_why = hesitationStatus(Q, 'ministries').reason;
    Q.pl_hes_premier_line = L('Cost: 0 resources. A politician of the partner will stand at the head of the cabinet, and we choose two portfolios. Our relations with the partner improve (' + signed(PREMIER_RELATION) + '), and the discontent of the Left of PPS rises (' + signed(X.premier.lewica) + ').',
      'Koszt: 0 jednostek środków. Na czele rządu stanie polityk partnera, a my wybieramy dwa resorty. Stosunki z partnerem się poprawiają (' + signed(PREMIER_RELATION) + '), a niezadowolenie Lewicy PPS wzrasta (' + signed(X.premier.lewica) + ').');
    Q.pl_hes_premier_why = hesitationStatus(Q, 'premier').reason;
    Q.pl_hes_hold_line = L('Cost: 0 resources. We risk that the partner breaks off the talks and the right forms the cabinet. The discontent of the Left of PPS falls (' + signed(X.hold.lewica) + ').',
      'Koszt: 0 jednostek środków. Ryzykujemy, że partner zerwie rozmowy i rząd utworzy prawica. Niezadowolenie Lewicy PPS spada (' + signed(X.hold.lewica) + ').');
    return partner;
  }
  // Our two portfolios under the premier of the partner: the first pair in the usual order with which every partner still accepts the offer (a third party
  // of the coalition may want one of the usual two for itself).
  function claimUnderPartner(Q, draft) {
    const context = Q.S.negotiation.context, usual = defaultClaim(Q, draft, context), free = claim => key => portfolioStatusFor(Q, Object.assign({}, draft, {portfolio_claim: claim}), key, context).available;
    const order = DEFAULT_CLAIMS.concat(PORTFOLIOS.filter(key => DEFAULT_CLAIMS.indexOf(key) < 0)).filter(free([])), held = draft.portfolio_claim;
    let found = null;
    for (const first of order) for (const second of order.slice(order.indexOf(first) + 1)) {
      if (found || !free([first])(second)) continue;
      draft.portfolio_claim = [first, second];
      if ((assessDraft(Q).pps_offer || {}).accepted) found = [first, second];
    }
    draft.portfolio_claim = held;
    return found || usual;
  }
  // The choice and the answer of the partner. 'premier' leaves the offer open: the politician of the partner leads, and PPS chooses its two portfolios.
  function hesitationChoose(Q, choice) {
    const status = hesitationStatus(Q, choice);
    if (!status.available) throw new Error('hesitationChoose: ' + choice + (status.reason ? ': ' + status.reason : ''));
    const S = Q.S, draft = S.negotiation.draft, partner = premierHesitates(Q), term = termOf(S), given = givenHere(draft), X = HESITATION;
    const leader = choice === 'premier' ? partnerLeader(Q, partner) : null;
    const extra = choice === 'ministries' ? X.each_portfolio * given.length : 0;
    const agreed = choice === 'premier' || rules.roll(S, 'premier:answer:' + term) < premierChance(S, partner, extra);
    S.politics.premier_hesitation = {term: term, partner: partner, choice: choice, outcome: agreed ? 'agreed' : 'refused', t: Q.time, told: false};
    if (S.actors.pps && S.actors.pps.factions && S.actors.pps.factions.lewica) {
      factionReaction(Q, 'lewica', {dissent: X[choice].lewica}, {id: 'premier_hesitation:' + choice + ':' + term, kind: 'premier_hesitation', reverse: null});
    }
    if (choice === 'premier') {
      setDraft(Q, 'candidate_id', leader);
      draft.portfolio_claim = claimUnderPartner(Q, draft);
    } else if (choice === 'ministries' && agreed) {
      draft.given = {};
      for (const key of given) draft.given[key] = partner;
      draft.portfolio_claim = (draft.portfolio_claim || []).filter(key => given.indexOf(key) < 0);
    }
    S.history.reasons.push({t: Q.time, kind: 'premier_hesitation', partner: partner, choice: choice, outcome: agreed ? 'agreed' : 'refused'});
    return S.politics.premier_hesitation;
  }
  // The answer of the partner, for the page with the result; once.
  function hesitationLine(Q) {
    const S = Q.S, h = hesitationRecord(S);
    if (!h || h.told || h.choice === 'premier') return '';
    h.told = true;
    const w = hesitantWords(S, h.partner);
    return h.outcome === 'agreed' ? L(w[0] + ' accepts a prime minister of PPS.', w[1] + ' zgadza się na premiera z PPS.') :
      L(w[0] + ' breaks off the talks and will not enter a cabinet headed by a politician of PPS.', w[1] + ' zrywa rozmowy i nie wejdzie do rządu, na którego czele stoi polityk PPS.');
  }

  // One commit: the partners answer; an accepted PPS offer is appointed at once (Z — 0.61, decision 6A). Only without
  // one does the head of state choose among the cabinets of the other parties, as before (8.7: the average score, +8 for
  // the candidate of the period).
  function submitFormation(Q) {
    const S = Q.S, neg = S.negotiation;
    if (!neg || neg.kind !== 'cabinet' || neg.phase !== 'draft') throw new Error('submitFormation: no offer is being prepared');
    syncRelations(Q);
    if (formationCost(Q, neg)) rules.commitMainAction(Q, 'parliament.cabinet_formation', {negotiation_id: neg.id});
    const draft = neg.draft;
    const context = neg.context;
    const againstPaid = payAgainstNaczelnik(Q, draft, neg.id);
    const assessment = assessDraft(Q);
    const result = {negotiation_id: neg.id, t: Q.time, reason: context.reason, pps_mode: draft.pps_mode, pps_offer: assessment.pps_offer,
      appointed: null, lines: [], against_naczelnik: againstPaid};
    const best = assessment.entry || pickBest(npcEntries(Q, [], true));
    if (best) {
      appointCabinet(Q, best, context);
      result.appointed = {cabinet_id: S.cabinet.id, configuration_id: best.offer.configuration_id, candidate_id: best.offer.candidate_id,
        pm_name: S.cabinet.pm_name, pps_mode: S.cabinet.pps_mode, support_seats: best.forecast.yes, majority: best.forecast.majority,
        by: best.offer.by};
    } else {
      recordFailedFormation(Q, context);
      if (draft.pps_mode !== 'opposition') S.cabinet_crisis.last_pps_draft = copy(draft);
    }
    closeNegotiation(S, result);
    writeGovernmentMirrors(Q);
    return result;
  }

  function openCrisis(Q, reason, fallenId) {
    const S = Q.S;
    if (S.cabinet_crisis) return S.cabinet_crisis;
    S.cabinet_crisis = {id: 'crisis-t' + Q.time + '-' + (S.history.cabinets.length + 1), fallen_cabinet_id: fallenId || null,
      reason: reason, status: 'open', resolved_by: null, failed_proposals: 0, opened_at: Q.time, last_attempt_at: null, snapshot: null};
    return S.cabinet_crisis;
  }

  // A formation round that ends without an appointment is one failed proposal; the caretaker stays
  // in office. After three the crisis becomes an impasse, a state and not a card (8.7, Z — 0.36).
  function recordFailedFormation(Q, context) {
    const S = Q.S;
    const crisis = openCrisis(Q, context.reason, S.cabinet ? S.cabinet.id : null);
    crisis.failed_proposals += 1;
    crisis.last_attempt_at = Q.time;
    // Z — 2.46: after a partner broke off the talks over our prime minister the situation has changed (its own politician can lead), so the talks return.
    const h = hesitationRecord(S);
    crisis.snapshot = h && h.t === Q.time && h.outcome === 'refused' ? null : situationSnapshot(Q);
    if (crisis.failed_proposals >= IMPASSE_AFTER) crisis.status = 'impasse';
    if (S.cabinet && S.cabinet.status === 'active') S.cabinet.status = 'caretaker';
  }

  // What must change before a mandatory formation returns: a new candidate of the window or a real
  // change of support — a new agreement or a change of the clubs (8.7).
  function situationSnapshot(Q) {
    const S = Q.S;
    return {window_candidate: windowExpert(Q), agreements: Object.keys(S.agreements).filter(id => S.agreements[id].status === 'active').length,
      clubs: S.parliament.clubs.map(c => c.id + ':' + c.seats).join(',')};
  }

  function situationChanged(Q) {
    const crisis = Q.S.cabinet_crisis;
    if (!crisis || !crisis.snapshot) return true;
    const now = situationSnapshot(Q);
    return now.window_candidate !== crisis.snapshot.window_candidate || now.agreements !== crisis.snapshot.agreements || now.clubs !== crisis.snapshot.clubs;
  }

  function endCabinet(Q, endReason) {
    const S = Q.S;
    if (!S.cabinet) return;
    const fell = S.cabinet.fell_at !== undefined && S.cabinet.fell_at !== null;
    S.history.cabinets.push(Object.assign(copy(S.cabinet), {ended_at: fell ? S.cabinet.fell_at : Q.time, end_reason: fell ? 'fall' : endReason}));
    for (const id of S.cabinet.agreement_ids || []) {
      const agreement = S.agreements[id];
      if (agreement && (agreement.status === 'active' || agreement.status === 'breached')) {
        agreement.status = 'expired';
        agreement.history.push({t: Q.time, kind: 'cabinet_ended', reason: endReason});
      }
    }
  }

  // Z — 1.48 (decisions H1A, P3A of 28–29 XI 2026): the cabinet of Kazimierz Bartel after the coup of May 1926 for a game started from
  // chapter II — appointed on 15 V 1926 by the Marshal of the Sejm acting as President, non-party, with Piłsudski as Minister of
  // Military Affairs (PL-MAY-COUP-1926-COURSE); PPS backs it from outside, as the left backed the camp of Piłsudski in May–June 1926
  // (PL-POST-COUP-1926-PPS). The portfolios are the non-party experts of the game.
  function historicalCabinet(Q, spec) {
    const S = Q.S, t = Q.time, previous = S.cabinet;
    if (previous) endCabinet(Q, spec.end_reason || 'coup');
    const portfolios = {};
    for (const key of PORTFOLIOS) portfolios[key] = 'expert';
    S.cabinet = {id: spec.id + '_t' + t, pm: spec.pm, pm_name: spec.pm_name, party: null, configuration_id: 'expert', status: 'active',
      pps_mode: spec.pps_mode, portfolios: portfolios, partner_ids: [], supporter_ids: (spec.supporters || []).slice(), appointment_basis: spec.basis,
      pps_threat_discounted: false, programme: {fiscal: 0}, formed_at: t, agreement_ids: [], support_seats: null, majority: null,
      previous_cabinet_id: previous ? previous.id : null, accepted_postulates: [], dismissal_motion: null, pending_threat: null,
      stabilisation_terms: 'none', plan: [], historical: true};
    S.history.reasons.push({t: t, kind: 'historical_cabinet', cabinet_id: S.cabinet.id, pm: spec.pm});
    writeGovernmentMirrors(Q);
    return S.cabinet;
  }

  // ---- Programme points as projects, dates and rules (decision 3 of stage 4; 9.1, 17.16.4) -------------

  // Each point of an agreed programme names a project or a rule (P): land 0 or +1 the first tranche of
  // the parcelation by t+6 (17.16.4); fiscal +1 or +2 in a party cabinet the financed worker protection
  // operating in full by t+4 (9.1), and every fiscal point a rule against contrary packages; church a
  // rule for the school programme; institutions the matching constitutional project, without a date
  // because it needs two thirds of both chambers. No offer of this chapter has army or autonomy points (stage 8, decision of
  // 8c); the last branch only keeps such a point inert if a programme ever carried one.
  // Z — Koalicja (the user's decisions 1A–3A of 7 XI 2026): the points of an agreed programme are no longer promises of the
  // agreements. They are the plan of the cabinet: the ministers of the other parties carry them out in their portfolios with the
  // same projects and dates as before, but a late or missing point raises no tension and costs PPS nothing, and no point is a
  // rule against contrary decisions any more. Only the concession that wins a minority club's support stays a promise.
  function programmeObligations() {
    return [];
  }

  function planItem(cabinetId, topic, spec) {
    return Object.assign({id: cabinetId + ':plan:' + topic, topic: topic, position: null, owner: 'cabinet', kind: 'plan', beneficiaries: [],
      required_project: null, required_variants: null, required_stage: null, portfolio: null, weight: 1, due_at: null, status: 'active',
      fulfillment: 0, last_checked: null}, spec);
  }

  // The plan of a new cabinet from its programme: land 0 or +1 the first tranche of the parcelation by t+6 (17.16.4); fiscal +1
  // or +2 in a party cabinet the financed worker protection in full by t+4 (9.1); institutions the matching constitutional
  // project, without a date. Army and autonomy points never enter a plan in this chapter.
  function programmePlan(offer, cabinetId, t) {
    const config = CONFIGURATIONS[offer.configuration_id];
    const programme = (config && config.expert ? (CANDIDATES[offer.candidate_id] || {}).programme : offer.programme) || offer.programme || {};
    const plan = [];
    if (programme.land === 0 || programme.land === 1) {
      plan.push(planItem(cabinetId, 'land', {position: programme.land, required_project: 'land_program',
        required_variants: programme.land === 1 ? ['accelerated'] : ['compensated', 'accelerated', 'bank_credit', 'german_estates'], required_stage: 'completed',
        portfolio: 'agriculture', due_at: t + 6}));
    }
    if (programme.fiscal >= 1 && (!config || !config.expert)) {
      plan.push(planItem(cabinetId, 'worker_protection', {required_project: 'worker_protection', required_variants: ['full'],
        required_stage: 'operating', portfolio: 'labor', weight: 2, due_at: t + 4}));
    }
    if (programme.institution !== undefined && programme.institution !== null) {
      const reform = programme.institution >= 1 ? 'democratic_guarantees' : programme.institution <= -1 ? 'presidential_arbitration' : 'constructive_vonc';
      plan.push(planItem(cabinetId, 'institution', {position: programme.institution, required_project: 'constitution', required_variants: [reform],
        required_stage: 'enacted', status: 'open'}));
    }
    return plan;
  }


  // The terms of a minority representation that supports the cabinet (8.6): schools and language rights
  // by the school project in its own language or agreed bilingualism, operating by t+6 (P); legal
  // equality as a rule against discriminating land access and imposed Polish dominance.
  function minorityObligation(agreementId, term, segment, t) {
    const common = {id: agreementId + ':' + term, topic: term, position: null, owner: 'cabinet', beneficiaries: [segment], weight: 2,
      required_project: null, required_variants: null, required_stage: null, portfolio: null, due_at: null, status: 'active',
      fulfillment: 0, last_checked: null};
    if (term === 'legal_equality') return Object.assign(common, {kind: 'constraint', fulfillment: 1});
    // Z — 0.88 (decision 2A): self-government in the east — the limited autonomy of 17.12.6, completed by t+6 (P).
    if (term === 'territorial_autonomy') {
      return Object.assign(common, {kind: 'programme', required_project: 'limited_autonomy', required_variants: ['autonomy', 'regional_sejm'],
        required_stage: 'completed', portfolio: 'interior', due_at: t + 6});
    }
    return Object.assign(common, {kind: 'programme', required_project: 'minority_schools', required_variants: ['own_language', 'agreed_bilingual'],
      required_stage: 'operating', portfolio: 'education', due_at: t + 6});
  }

  // A package or programme adopted against a rule of an agreement: one red-line breach (+15 tension
  // once, 9.2) and, when PPS answers for it, reputation −5 once (17.4).
  function breachConstraint(Q, agreementId, obligationId, reason) {
    const S = Q.S, agreement = S.agreements[agreementId];
    const o = agreement && findObligation(agreement, obligationId);
    if (!o || o.status === 'breached') return false;
    o.status = 'breached';
    o.breached_at = Q.time;
    o.fulfillment = 0;
    agreement.history.push({t: Q.time, kind: 'red_line_breach', obligation_id: o.id, reason: reason || ''});
    if (ppsResponsible(S, agreement, o)) changeCredibility(Q, 'breach:' + o.id, -5, 'rule_breach');
    return true;
  }

  // Appointment by the head of state: the Naczelnik before the constitutional transfer, then the
  // President. Agreements record the programme; since stage 4 its points name projects, dates and
  // rules (programmeObligations).
  // Z — 1.07 (decision 5A of the characteristics): a decision against the line of the party angers the faction that holds it.
  const LINE_CONTRARY_DISSENT = 3;
  function appointCabinet(Q, entry, context) {
    const S = Q.S, offer = entry.offer, t = Q.time;
    const previous = S.cabinet;
    endCabinet(Q, context.reason === 'post_election' ? 'post_election' : 'replaced');
    const candidate = CANDIDATES[offer.candidate_id];
    const cabinetId = offer.configuration_id + '_t' + t;
    const agreementIds = [];
    const parties = offer.by === 'pps' ? partnersOf(offer).filter(id => offer.members.indexOf(id) >= 0 || offer.supporters.indexOf(id) >= 0) : [];
    // The programme is owed by the cabinet to the parties that asked for it (9.1).
    const sign = (id, kind, partiesOf, scope, beneficiaries) => {
      const agreementId = 'agr-' + cabinetId + '-' + id;
      const obligations = programmeObligations(offer, agreementId, beneficiaries, t);
      if (kind === 'support' && SEGMENTS.indexOf(id) >= 0) {
        const concession = concessionOf(offer, id);
        for (const term of concession ? concession.terms : offer.minority_terms) obligations.push(minorityObligation(agreementId, term, id, t));
      }
      S.agreements[agreementId] = {id: agreementId, kind: kind, parties: partiesOf, cabinet_id: cabinetId, signed_at: t, status: 'active',
        obligations: obligations, support_scope: scope, tension: 0, warning_issued: false, ultimatum: null, extensions_used: 0,
        responsibility: {pps: offer.pps_mode === 'member' ? 1 : (offer.pps_mode === 'external_support' ? 0.5 : 0)}, response: null,
        history: [{t: t, kind: 'signed'}]};
      agreementIds.push(agreementId);
    };
    if (offer.by === 'pps') {
      for (const id of parties) sign(id, offer.members.indexOf(id) >= 0 ? 'cabinet' : 'support', ['pps', id],
        offer.members.indexOf(id) >= 0 ? ['membership', 'budget', 'no_dismissal'] : ['budget', 'no_dismissal'], ['pps', id]);
      if (offer.pps_mode === 'external_support') sign('pps_support', 'support', ['pps', offer.lead_party || offer.candidate_id], ['budget', 'no_dismissal'], ['pps']);
    } else {
      for (const id of offer.members.filter(m => m !== offer.lead_party)) sign(id, 'cabinet', [offer.lead_party, id], ['membership', 'budget', 'no_dismissal'], [id]);
      for (const id of offer.supporters) sign(id, 'support', [offer.candidate_id, id], ['budget', 'no_dismissal'], [id]);
    }
    const authority = Q.polish_presidency && Q.polish_presidency.current && Q.polish_presidency.current.office_id === 'prezydent_rp' ? 'president' : 'naczelnik_panstwa';
    S.cabinet = {id: cabinetId, pm: offer.candidate_id, pm_name: candidate.name, party: candidate.party, configuration_id: offer.configuration_id,
      status: 'active', pps_mode: offer.pps_mode, portfolios: copy(offer.portfolios), partner_ids: offer.members.slice(),
      supporter_ids: offer.supporters.slice(), appointment_basis: authority, pps_threat_discounted: false, programme: copy(offer.programme),
      formed_at: t, agreement_ids: agreementIds, support_seats: entry.forecast.yes, majority: entry.forecast.majority,
      previous_cabinet_id: previous ? previous.id : null, accepted_postulates: [], dismissal_motion: null, pending_threat: null,
      stabilisation_terms: offer.stabilisation_terms || 'none', plan: programmePlan(offer, cabinetId, t)};
    // Z — 2.22 (K7A): the relation with the KPP when it comes into the cabinet or behind it.
    if (offer.by === 'pps' && (offer.members.indexOf('kpp') >= 0 || offer.supporters.indexOf('kpp') >= 0)) {
      S.cabinet.kpp_entry = relation(S, 'kpp');
      S.cabinet.kpp_since = t;
    }
    // Z — 1.07 (the characteristics of the party): a concession to a minority club builds federalism; entering a cabinet against
    // the line of independent class politics angers the Left (decision 5A).
    if (offer.by === 'pps') {
      const clubs = Object.keys(offer.minority_concessions || {}).filter(c => offer.minority_concessions[c]);
      if (clubs.length) rules.seedProfile(Q, 'federalism', 2 * Math.min(2, clubs.length), 'minority_concession:' + cabinetId);
      if (offer.pps_mode === 'member' && S.actors.pps.strategy && S.actors.pps.strategy.direction === 'class_independence') {
        factionReaction(Q, 'lewica', {dissent: LINE_CONTRARY_DISSENT}, {id: 'line_contrary:cabinet:' + cabinetId, kind: 'line_contrary', reverse: null});
      }
    }
    // The PPS toleration agreement: a PPS offer signs it as `pps_support`, a tolerated expert as `pps` (stage 6 fix).
    const support = agreementIds.map(id => S.agreements[id]).filter(a => a.kind === 'support' && a.parties.indexOf('pps') >= 0 &&
      (a.id === 'agr-' + cabinetId + '-pps_support' || a.id === 'agr-' + cabinetId + '-pps'))[0] || null;
    // The terms of 9.7 are rules of the toleration (P): the loan means no rapid stabilisation with cuts; the
    // protections add the full protection for the unemployed, operating by t+4, and the burden on wealth.
    // Z — Koalicja (1A): the terms of the toleration are the plan of Grabski's cabinet, not promises — the loan is kept by its
    // choice of the stabilisation (cabinet.stabilisation_terms), the protections add the full protection for the unemployed by t+4.
    if (support && offer.stabilisation_terms === 'protections' && !S.cabinet.plan.some(o => o.topic === 'worker_protection')) {
      S.cabinet.plan.push(planItem(cabinetId, 'worker_protection', {required_project: 'worker_protection', required_variants: ['full'],
        required_stage: 'operating', portfolio: 'labor', weight: 2, due_at: t + 4, beneficiaries: ['pps']}));
    }
    // P (9.7): the toleration of Grabski is an agreement for six months. Z — 1.90 (decision 2A of 13 XII 2026, the user's note „Nie
    // potrzebujemy tej karty tak cyklicznie”): no review after three months; the end of the term comes once, and support kept then has
    // no term (maintainSupport), so PPS ends it with the card „Poparcie dla rządu”, which stays in the Parliament deck while it tolerates.
    if (support && offer.candidate_id === 'grabski' && offer.pps_mode === 'external_support') {
      support.term = {months: TOLERATION_MONTHS, review_at: null, expires_at: t + TOLERATION_MONTHS,
        review_opened: true, renewal_opened: false, renewals: 0, open_ended: false};
    }
    if (S.cabinet_crisis) {
      S.history.reasons.push({t: t, kind: 'cabinet_crisis_resolved', crisis_id: S.cabinet_crisis.id, cabinet_id: cabinetId});
      S.cabinet_crisis = null;
    }
    S.history.reasons.push({t: t, kind: 'cabinet_appointed', cabinet_id: cabinetId, by: authority});
    // Z — 0.61 (decision 5A; P): a PPS offer with the leader of a partner party as prime minister wins that party +5.
    const premierParty = premierPartner(offer);
    if (premierParty) changeRelation(Q, premierParty, PREMIER_RELATION, 'premier:' + cabinetId);
    // Z — 0.88 (decision 2A): the price of each minority club's concession with PSL Piast and the right, once, when it signs.
    if (offer.by === 'pps') {
      for (const club of offer.supporters.filter(id => SEGMENTS.indexOf(id) >= 0)) {
        const concession = concessionOf(offer, club);
        if (!concession) continue;
        for (const id of Object.keys(concession.costs)) changeRelation(Q, id, concession.costs[id], 'minority_concession:' + cabinetId + ':' + club);
      }
    }
    // Z — 0.71 (decision 5A with the factions; P): a prime minister of PPS strengthens his faction (+5 strength, −5 dissent);
    // the other factions grumble (+3 dissent).
    const premier = CANDIDATES[offer.candidate_id];
    if (offer.by === 'pps' && premier && premier.party === 'pps' && S.actors.pps && S.actors.pps.factions) {
      const changes = FACTION_IDS.map(id => id === premier.faction ? {faction: id, strength: PREMIER_FACTION.strength, dissent: -PREMIER_FACTION.dissent} :
        {faction: id, dissent: PREMIER_FACTION.others});
      factionReactions(Q, changes, {id: 'premier_faction:' + cabinetId, kind: 'premier_faction', reverse: null});
    }
  }

  const PREMIER_FACTION = Object.freeze({strength: 5, dissent: 5, others: 3});

  const PREMIER_RELATION = 5;

  function premierPartner(offer) {
    const party = CANDIDATES[offer.candidate_id] ? CANDIDATES[offer.candidate_id].party : null;
    return offer.by === 'pps' && party && party !== 'pps' && offer.members.indexOf(party) >= 0 ? party : null;
  }

  // After the certified 1922 result the previous cabinet stays as caretaker until a new one is
  // appointed in the same sequence (8.8: the election result opens the mandatory formation).
  function beginPostElectionFormation(Q) {
    const S = Q.S;
    // Z — 1.51 (decision D6A): on the path of Sanacja the cabinet of the camp stays after the election; the Sejm forms no government.
    // Z — 2.20 (2A): the Tymczasowy Rząd Ludowy of Soviet Poland stays after the election with a single list.
    // Z — 2.46: the free election of 1937 ends the rule of the sanacja, unless it has won a majority (PolishSecurity.freeElectionEnds).
    if (sanacjaCabinet(S) && globalThis.PolishSecurity && globalThis.PolishSecurity.freeElectionEnds) globalThis.PolishSecurity.freeElectionEnds(Q);
    if (sanacjaCabinet(S) || imposedCabinet(S) || sovietCabinet(S)) {
      S.history.reasons.push({t: Q.time, kind: sanacjaCabinet(S) ? 'sanacja_cabinet_after_election' : sovietCabinet(S) ? 'soviet_cabinet_after_election' : 'imposed_cabinet_after_election', cabinet_id: S.cabinet.id});
      if (Q.sejm_pending && Q.sejm_pending.phase === 'results') {
        Q.sejm_pending.phase = 'complete';
        Q.in_election = 0;
      }
      return null;
    }
    if (S.cabinet && S.cabinet.status === 'active') S.cabinet.status = 'caretaker';
    S.negotiation = null;
    return beginFormation(Q, {reason: 'post_election', mandatory: true, event_id: Q.sejm_pending ? Q.sejm_pending.id : null});
  }

  // The player's own initiative (1 T) during an open crisis or impasse (8.7); it needs a changed
  // offer or situation, never a free copy of the same offer.
  function initiativeAvailable(Q) {
    const S = Q.S;
    if (!S || !S.cabinet_crisis || S.chapter.status === 'ended') return false;
    if (S.negotiation && S.negotiation.phase === 'draft' && S.negotiation.mandatory) return false;
    if (formationDue(Q)) return false; // the mandatory formation comes first, free of charge
    // An expert tolerated by PPS is always a possible offer, so a candidate and a partner exist.
    return true;
  }

  // Z — 1.89 (decision 18A of 13 XII 2026): the summary is a page only when something is set on it — the support of the minority clubs
  // or our demands on the repair of the currency — or when the offer cannot be submitted as it is; otherwise the offer goes at once
  // after the last choice, and the result page says who supported it and how the Sejm votes.
  function summarySkipped(Q) {
    const neg = Q.S && Q.S.negotiation;
    if (!neg || neg.kind !== 'cabinet' || neg.phase !== 'draft') return false;
    const view = formationView(Q);
    const minority = !!view.minority_allowed && neg.draft.pps_mode !== 'opposition';
    return !minority && !view.kpp_support.shown && !view.stabilisation_open && submitStatus(Q).available;
  }

  // A refused offer is not submitted again unchanged: the next attempt needs a changed offer or a
  // changed situation (8.3, C2).
  function submitStatus(Q) {
    const S = Q.S, neg = S.negotiation, crisis = S.cabinet_crisis;
    if (!neg || neg.phase !== 'draft') return {available: false, reason: L('No offer is being prepared.', 'Nie przygotowujemy żadnej oferty.')};
    if (formationCost(Q, neg) && (Q.month_actions || 0) >= 1) {
      return {available: false, reason: L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.')};
    }
    const draft = neg.draft;
    if (draft.pps_mode !== 'opposition') {
      const config = configurationStatus(Q, draft.configuration_id, neg.context);
      if (!config.available) return {available: false, reason: config.reason};
      const candidate = candidateStatus(Q, draft.candidate_id, draft);
      if (!candidate.available) return {available: false, reason: candidate.reason};
      const points = influencePoints(Q, draft).points, cost = claimCost(draft.portfolio_claim);
      if (portfolioChoiceOpen(draft) && cost > points) {
        return {available: false, reason: L('The chosen portfolios cost ' + cost + ' influence points; PPS has ' + points + '.',
          'Wybrane resorty kosztują ' + cost + ' punktów wpływu, a PPS ma ' + points + '.')};
      }
    }
    if (crisis && crisis.last_pps_draft && JSON.stringify(crisis.last_pps_draft) === JSON.stringify(draft) && !situationChanged(Q)) {
      return {available: false, reason: L('The same offer was refused and nothing has changed since.', 'Ta sama oferta została odrzucona i od tego czasu nic się nie zmieniło.')};
    }
    return {available: true, reason: ''};
  }

  // The mandatory formation after a fall returns when nothing is being negotiated and either no
  // attempt was made yet or the situation has changed since the last one (8.7).
  function formationDue(Q) {
    const S = Q.S, crisis = S && S.cabinet_crisis;
    if (!crisis || S.chapter.status === 'ended') return false;
    if (S.negotiation && S.negotiation.phase === 'draft' && S.negotiation.mandatory) return false;
    if (crisis.last_attempt_at === null) return true;
    return crisis.last_attempt_at < Q.time && situationChanged(Q);
  }

  // Entering the formation card. An offer being prepared is kept while its settings change (free);
  // a due mandatory formation replaces a draft of the player's own initiative, and a draft left
  // unsent in an earlier month starts again.
  function enterFormation(Q) {
    const S = Q.S, neg = S.negotiation;
    const due = formationDue(Q);
    if (neg && neg.kind === 'cabinet' && neg.phase === 'draft' && (neg.mandatory || (!due && neg.opened_at === Q.time))) return neg;
    S.negotiation = null;
    if (due) return beginFormation(Q, {reason: 'crisis', mandatory: true, event_id: S.cabinet_crisis.id});
    return beginFormation(Q, {reason: 'initiative', mandatory: false, event_id: S.cabinet_crisis ? S.cabinet_crisis.id : null});
  }

  // The route of main and post_event: a due formation, or a mandatory one already being prepared.
  function formationPending(Q) {
    const S = Q.S;
    if (!S || S.chapter.status === 'ended') return false;
    const neg = S.negotiation;
    return formationDue(Q) || !!(neg && neg.kind === 'cabinet' && neg.phase === 'draft' && neg.mandatory);
  }

  // The formation card is visible during a mandatory formation, when one is due, and as the
  // player's own initiative during an open crisis.
  function formationVisible(Q) {
    const S = Q.S;
    if (!S || S.chapter.status === 'ended') return false;
    const neg = S.negotiation;
    if (neg && neg.kind === 'cabinet' && neg.phase === 'draft' && neg.mandatory) return true;
    return formationDue(Q) || initiativeAvailable(Q);
  }

  // The stabilisation event (9.11, B14) leads to this same formation card: the toleration offer to Grabski, when PPS
  // can make an offer now — a mandatory formation or its own initiative in an open crisis (stage 6).
  function tolerationOfferStatus(Q) {
    if (!formationVisible(Q)) {
      return {available: false, reason: L('A toleration offer needs an open cabinet crisis in which PPS can make an offer.',
        'Oferta tolerowania wymaga otwartego kryzysu gabinetowego, w którym PPS może złożyć ofertę.')};
    }
    return candidateStatus(Q, 'grabski', {configuration_id: 'expert', pps_mode: 'external_support'});
  }

  // Opens the formation with Grabski tolerated by PPS and, when the talks are open, the protections as its terms;
  // everything stays editable on the one screen and the usual cost applies at the commit (9.7, 8.8).
  function openTolerationOffer(Q) {
    const status = tolerationOfferStatus(Q);
    if (!status.available) throw new Error('openTolerationOffer: ' + status.reason);
    const neg = enterFormation(Q);
    setDraft(Q, 'configuration_id', 'expert');
    setDraft(Q, 'candidate_id', 'grabski');
    setDraft(Q, 'pps_mode', 'external_support');
    if (stabilisationTermsOpen(neg.draft, Q) && stabilisationTermsStatus('protections', Q).available) setDraft(Q, 'stabilisation_terms', 'protections');
    return neg;
  }

  // PPS chooses its portfolios only as a member of a cabinet whose portfolios are not fixed.
  function draftPortfolioChoice(Q) {
    const neg = Q.S.negotiation;
    if (!neg || neg.phase !== 'draft') return false;
    return portfolioChoiceOpen(neg.draft);
  }

  // Step 4 of the formation (Z — 0.61): the status of one portfolio for the PPS menu.
  function portfolioStatus(Q, key) {
    const neg = Q.S.negotiation;
    if (!neg || neg.phase !== 'draft' || !portfolioChoiceOpen(neg.draft)) {
      return {available: false, held: false, note: '', reason: L('PPS chooses no portfolios in this offer.', 'W tej ofercie PPS nie wybiera resortów.')};
    }
    return portfolioStatusFor(Q, neg.draft, key, neg.context);
  }

  // The result screen: what happened to our offer and who was appointed.
  // Z — 1.70 (the user's note 3, decision 3A of 10 XII 2026): no repetition of the summary — the offer, the forecast of the vote and
  // the answers of the clubs are on the summary page. The page says in the user's words that the Sejm supports the new cabinet; before
  // it, only when our offer did not pass or we stayed in opposition, one short sentence on that; a minority cabinet is still explained.
  function formationResultView(Q) {
    const S = Q.S;
    const neg = S.history.negotiations.filter(n => n.kind === 'cabinet').slice(-1)[0];
    if (!neg || !neg.result) return null;
    const r = neg.result;
    const crisis = S.cabinet_crisis;
    const lead = !r.pps_offer ? L('PPS stays in opposition.', 'PPS zostaje w opozycji.') : r.pps_offer.accepted ? '' :
      L('Our offer did not win the support of the Sejm (' + r.pps_offer.reason + ').',
        'Nasza oferta nie zdobyła poparcia Sejmu (' + reasonText(r.pps_offer.reason) + ').');
    const appointedText = a => {
      const pmId = a.candidate_id || Object.keys(CANDIDATES).find(id => CANDIDATES[id].name === a.pm_name);
      return L('The Sejm expresses its support for the cabinet of ' + a.pm_name + ', and the new Council of Ministers is appointed.',
        'Sejm wyraża poparcie rządowi ' + (NAME_GEN_PL[pmId] || a.pm_name) + ', nowa rada ministrów zostaje powołana.');
    };
    return {
      lead: lead,
      appointed: r.appointed ? appointedText(r.appointed) : '',
      // Z — 0.56: a minority cabinet is explained on the screen. Every appointment needs more MPs for than against (8.6); the
      // Sejm resolves by an ordinary majority, abstentions not counted (March Constitution art. 32 and 58; HISTORICAL_SOURCES).
      minority_note: r.appointed && !r.appointed.majority ? L('This is a minority cabinet: it has less than half of the Sejm, but more supporters than opponents, ' +
        'so it can govern until the Sejm dismisses it.', 'To rząd mniejszościowy: ma mniej niż połowę Sejmu, ale więcej zwolenników niż przeciwników, ' +
        'więc może rządzić, dopóki Sejm go nie odwoła.') : '',
      failed: r.appointed ? '' : (crisis && crisis.status === 'impasse' ?
        L('No new cabinet could be appointed. After three failed proposals the crisis is an impasse, so the caretaker cabinet goes on governing.',
          'Nie udało się powołać nowego rządu. Po trzech nieudanych próbach kryzys przeszedł w impas, więc dalej rządzi gabinet tymczasowy.') :
        L('No new cabinet could be appointed, so the caretaker cabinet goes on governing.',
          'Nie udało się powołać nowego rządu, więc dalej rządzi gabinet tymczasowy.')),
    };
  }

  // Fields that inherited scenes read, written only from the cabinet record.
  function writeGovernmentMirrors(Q) {
    const S = Q.S, cabinet = S.cabinet;
    syncCampLabel(Q);
    if (!cabinet) return;
    const live = cabinet.status === 'active' || cabinet.status === 'caretaker';
    const member = live && cabinet.pps_mode === 'member';
    // Z — 1.75: what our withdrawal would do, for the options that end our support or leave the cabinet.
    Q.pl_sup_withdraw_outcome = withdrawOutcomeText(Q);
    Q.spd_in_government = member ? 1 : 0;
    Q.pps_in_government = member ? 1 : 0;
    for (const party of ['kpp', 'npr', 'psl_wyzwolenie', 'psl_piast', 'pschd', 'zln', 'minorities_bloc', 'other'].concat((Q.parties || []).indexOf('bbwr') >= 0 ? ['bbwr'] : [])) {
      Q[party + '_in_government'] = live && cabinet.partner_ids.indexOf(party) >= 0 ? 1 : 0;
    }
    Q.pps_external_toleration = live && cabinet.pps_mode === 'external_support' ? 1 : 0;
    Q.minorities_toleration = live && cabinet.supporter_ids.some(id => SEGMENTS.indexOf(id) >= 0) ? 1 : 0;
    // A minority government in the classical sense: its member parties have no majority of their own,
    // whatever external support it has.
    Q.in_minority_government = live && cabinet.id !== 'ponikowski_1' && cabinet.partner_ids.length > 0 &&
      seatsOfList(S, cabinet.partner_ids) < majorityRequired(S) ? 1 : 0;
    Q.in_spd_majority = member && cabinet.configuration_id === 'pps_majority' ? 1 : 0;
    Q.in_polish_left_coalition = member && (cabinet.configuration_id === 'left_minority' || cabinet.configuration_id === 'left_labour') ? 1 : 0;
    Q.in_polish_center_left_coalition = member && cabinet.configuration_id === 'centre_left' ? 1 : 0;
    Q.in_chjeno_piast = live && cabinet.configuration_id === 'chjeno_piast' ? 1 : 0;
    Q.chancellor = pmName(cabinet);
    Q.chancellor_party = cabinet.party || 'expert_cabinet';
    Q.polish_cabinet_id = cabinet.id;
    Q.polish_opening_government_active = cabinet.id === 'ponikowski_1' && cabinet.status === 'active' ? 1 : 0;
    for (const key of PORTFOLIOS) {
      const owner = cabinet.portfolios[key];
      Q[key + '_minister_party'] = owner === 'expert' ? (cabinet.id === 'ponikowski_1' ? 'opening_expert_cabinet' : 'expert') : owner;
      Q[key + '_minister'] = '';
    }
    Q.public_works_minister_party = '';
    Q.public_works_minister = '';
    // Leak 2 of 20.2: the German coalition-dissent counter no longer has an effect.
    Q.coalition_dissent = 0;
    Q.kpd_coalition_dissent = 0;
  }

  // Z — 2.48: a cabinet of the sanacja names no partners, so the club of the sanacja itself was left out („0 posłów popiera gabinet”).
  const backingSeats = (S, cabinet) => seatsOfList(S, Array.from(new Set(cabinet.partner_ids.concat(cabinet.supporter_ids, cabinet.sanacja ? ['bbwr'] : []))));
  function governmentDisplay(Q) {
    const S = Q.S, cabinet = S.cabinet, crisis = S.cabinet_crisis;
    if (!cabinet) return null;
    const opening = cabinet.id === 'ponikowski_1';
    const pm = pmName(cabinet) + (opening ? '' : cabinet.party ? ' (' + actorName(cabinet.party) + ')' : ' (' + pmLabel(cabinet.pm) + ')');
    const status = cabinet.status === 'caretaker' ? L(' — caretaker cabinet', ' — gabinet tymczasowy') : '';
    const own = PORTFOLIOS.filter(key => cabinet.portfolios[key] === 'pps').map(portfolioShort);
    // The opening keeps its careful wording (2.4): a predominantly expert cabinet, toleration TBD.
    const positionText = () => cabinet.pps_mode === 'member' ? L('In the cabinet', 'w rządzie') +
      (own.length ? L(': ', ' (') + PORTFOLIOS.filter(key => cabinet.portfolios[key] === 'pps').map(portfolioShort).join(', ') + L('', ')') : '') :
      cabinet.pps_mode === 'external_support' ? (opening ? L('External toleration of Ponikowski; outside the cabinet; no PPS ministries',
        'tolerowanie Ponikowskiego z zewnątrz; poza gabinetem; bez ministerstw PPS') :
        L('Supports the cabinet from outside; no PPS ministries', 'poparcie gabinetu z zewnątrz; bez ministerstw PPS')) : L('Opposition', 'opozycja');
    const position = positionText();
    return {
      // Z — 1.68 (decision 5A of 5 XII 2026): the cabinet appointed after a failed coup is the crisis cabinet, not a cabinet of experts.
      prime_minister: pm + ' — ' + (opening ? L('predominantly expert cabinet', 'gabinet złożony głównie z fachowców') :
        cabinet.crisis ? L('Crisis cabinet', 'Rząd kryzysowy') : configName(cabinet.configuration_id)) + status,
      pps_position: position,
      // The chapter report keeps the English text (decision 5A); the Polish report translates it with storedText.
      pps_position_en: rules.inLanguage('en', positionText),
      // The opening cabinet records no declared support until a withdrawal recounts it (9.4).
      // Z — 1.63: the opening cabinet of Nowak is not tied to January 1922.
      // Z — 1.68 (decision 9A of 5 XII 2026, the user's note „null posłów”): a cabinet the game appoints itself (after a coup, the
      // cabinet of the camp) had no vote, so its support is the seats of the parties that back it now.
      support: cabinet.support_seats === undefined ? (opening ? L('Opening cabinet; support not recorded', 'gabinet z początku 1922 roku; jego poparcie nie było liczone') :
        L('In office at the start of the game; its support was not counted', 'urzędował już na początku gry; jego poparcia nie liczono')) :
        cabinet.support_seats === null ? backingSeats(S, cabinet) + L(' MPs back the cabinet', ' posłów popiera gabinet') +
          (backingSeats(S, cabinet) >= majorityRequired(S) ? L(' (majority)', ' (większość)') : L(' (minority)', ' (mniejszość)')) :
        cabinet.support_seats + L(' MPs declared for the cabinet', ' posłów zadeklarowało poparcie dla gabinetu') +
        (cabinet.majority ? L(' (majority)', ' (większość)') : L(' (minority)', ' (mniejszość)')),
      crisis: crisis ? (crisis.status === 'impasse' ? L('Impasse: the caretaker cabinet governs; a new formation needs a new candidate or a real change of support.',
        'Impas: rządzi gabinet tymczasowy; nowe formowanie wymaga nowego kandydata albo rzeczywistej zmiany poparcia.') :
        L('Cabinet crisis: the caretaker cabinet governs until a new cabinet is appointed.',
          'Kryzys gabinetowy: gabinet tymczasowy rządzi do powołania nowego gabinetu.')) : '',
      portfolios: PORTFOLIOS.map(key => ({key: key, name: portfolioName(key),
        owner: cabinet.id === 'ponikowski_1' ? L('Cabinet-administered; outside PPS control', 'W gestii gabinetu; poza kontrolą PPS') :
          describeParty(cabinet.portfolios[key])})),
    };
  }

  // The strike-talk fragility of 17.4: 50 − (support − 222) + 0.5 × the highest agreement tension,
  // bounded 0–100; a caretaker cabinet is 100.
  function governmentFragility(S) {
    const cabinet = S.cabinet;
    if (!cabinet || cabinet.status !== 'active') return 100;
    const tension = (cabinet.agreement_ids || []).map(id => (S.agreements[id] || {}).tension || 0);
    return clip(50 - ((cabinet.support_seats || 222) - 222) + 0.5 * (tension.length ? Math.max(...tension) : 0), 0, 100);
  }

  // ---- Agreements: obligations, tension, warnings and ultimatums (9.1–9.4) --------------------------

  const TENSION_WARNING = 40;
  const TENSION_ULTIMATUM = 60;
  const ULTIMATUM_MONTHS = 2;
  const EXTENSION_MONTHS = 3;
  // Z — 0.56 (item 7 of 5 X 2026): the ordinary review of card 7.6 comes back every six months (it was three); an act of the
  // cabinet against PPS opens it at once for two months.
  const SUPPORT_COOLDOWN_MONTHS = 6;
  const PROVOCATION_MONTHS = 2;
  // The instruments of a cabinet package that act against PPS (their position in 11.9 is below 0).
  const PROVOKING_INSTRUMENTS = Object.freeze({
    indirect: ['indirect taxes', 'podatki pośrednie'],
    customs: ['fiscal customs duties', 'cła fiskalne'],
    admin_cuts: ['cuts in administrative spending', 'cięcia wydatków administracji'],
    benefit_cut: ['a cut of the unemployment benefit', 'cięcie zasiłku dla bezrobotnych'],
  });
  const FORCED_CONCESSION_RELATION = -3;
  const THREAT_BACKDOWN_CREDIBILITY = -5;

  // Demands PPS can make of a cabinet (9.8). Worker protection is the P example of 9.1 and of M02:
  // financed protection (fiscal +2), the protection project operating in full within 4 months, weight 2,
  // executed by Labour. Since stage 4 the accepted promise has its date (decision 3 of stage 4).
  const POSTULATES = Object.freeze({
    worker_protection: Object.freeze({id: 'worker_protection', name: 'Financed worker protection',
      programme: Object.freeze({fiscal: 2}), required_project: 'worker_protection', required_variants: Object.freeze(['full']),
      required_stage: 'operating', portfolio: 'labor', weight: 2, months: 4}),
    // Stage 8 (P; 16.7 "an accepted cabinet executor", the B run of M02): a compromise with Piłsudski under civilian
    // control that the cabinet carries out as its own initiative; the full card of concessions stays with PPS holding
    // Military Affairs (21.1 "Pula ustępstw wojskowych").
    military_compromise: Object.freeze({id: 'military_compromise', name: 'A compromise with Piłsudski under civilian control',
      programme: Object.freeze({army: 0}), required_military: 'military_function', weight: 1, months: 2}),
    // Z — 1.33 (reformism; the user's decision d of 25 XI 2026): a PPS that tolerates the cabinet may demand one of its reforms,
    // the next of three in order; the cabinet's own minister of Labour starts it, and once it comes into force it counts as a reform
    // of PPS in its record and wins the voters as one.
    reform_labor_inspection: Object.freeze({id: 'reform_labor_inspection', name: 'Labour inspection', name_pl: 'inspekcja pracy', reform: true,
      programme: Object.freeze({fiscal: 1}), required_project: 'labor_inspection', required_variants: Object.freeze(['inspection']),
      required_stage: 'launched', portfolio: 'labor', weight: 1, months: 3}),
    reform_housing: Object.freeze({id: 'reform_housing', name: 'Workers’ housing', name_pl: 'mieszkania robotnicze', reform: true,
      programme: Object.freeze({fiscal: 1}), required_project: 'public_works', required_variants: Object.freeze(['housing']),
      required_stage: 'launched', portfolio: 'labor', weight: 1, months: 3}),
    reform_old_age: Object.freeze({id: 'reform_old_age', name: 'Old-age insurance of workers', name_pl: 'ubezpieczenie robotników na starość', reform: true,
      programme: Object.freeze({fiscal: 2}), required_project: 'old_age_insurance', required_variants: Object.freeze(['pension_all', 'pension_state']),
      required_stage: 'launched', portfolio: 'labor', weight: 1, months: 3}),
  });
  const TEST_PROGRAMME = POSTULATES.worker_protection;
  const REFORM_DEMANDS = Object.freeze(['reform_labor_inspection', 'reform_housing', 'reform_old_age']);
  const LIVE_OR_DONE = Object.freeze(['executing', 'operating', 'completed', 'paused']);
  // The next reform PPS can demand: the first of the three that no cabinet has started and this cabinet has not accepted.
  function nextReformDemand(S) {
    const cabinet = S.cabinet;
    return REFORM_DEMANDS.filter(id => {
      const p = POSTULATES[id];
      if (cabinet && cabinet.accepted_postulates.indexOf(id) >= 0) return false;
      return !Object.keys(S.projects || {}).some(pid => S.projects[pid].type === p.required_project &&
        p.required_variants.indexOf(S.projects[pid].variant) >= 0 && LIVE_OR_DONE.indexOf(S.projects[pid].status) >= 0);
    })[0] || null;
  }
  const reformDemandName = id => (id ? L(POSTULATES[id].name, POSTULATES[id].name_pl) : '');

  function liveObligation(o) {
    return (o.status === 'active' || o.status === 'breached') && o.due_at !== null && o.due_at !== undefined;
  }

  function overdueObligation(o, t) {
    return liveObligation(o) && o.due_at < t && (o.fulfillment || 0) < 1;
  }

  function findObligation(agreement, id) {
    return agreement.obligations.filter(o => o.id === id)[0] || null;
  }

  // PPS answers for an obligation it owns, or for one of a cabinet it sits in (17.4: culpable). Since
  // stage 4 (5.4) an obligation executed by a named portfolio is PPS's own only when PPS holds that
  // portfolio: non-execution by another ministry is that executor's failure, not a broken PPS promise.
  function ppsResponsible(S, agreement, obligation) {
    if (obligation.owner === 'pps') return true;
    if (obligation.owner !== 'cabinet' || !S.cabinet || agreement.cabinet_id !== S.cabinet.id || S.cabinet.partner_ids.indexOf('pps') < 0) return false;
    return !obligation.portfolio || S.cabinet.portfolios[obligation.portfolio] === 'pps';
  }

  // The party that warns and sets an ultimatum: a beneficiary of an overdue obligation other than PPS
  // and the cabinet's own party. PPS decides its own reaction with card 7.6.
  function aggrievedPartner(S, agreement, overdue) {
    const lead = S.cabinet && agreement.cabinet_id === S.cabinet.id ? S.cabinet.party : null;
    const ids = [];
    for (const o of overdue) for (const id of o.beneficiaries || []) {
      if (id !== 'pps' && id !== lead && agreement.parties.indexOf(id) >= 0 && ids.indexOf(id) < 0) ids.push(id);
    }
    return ids.sort(compareId)[0] || null;
  }

  // One obligation added to an agreement, with its due date (`live: false` keeps it without a date,
  // waiting for a later stage).
  function addObligation(Q, agreementId, spec) {
    const agreement = Q.S.agreements[agreementId];
    if (!agreement) throw new Error('addObligation: no agreement ' + agreementId);
    const live = spec.live !== false;
    const obligation = {id: agreementId + ':' + spec.id, topic: spec.topic || spec.id, position: null, owner: spec.owner || 'cabinet',
      kind: 'programme', beneficiaries: (spec.beneficiaries || []).slice(), required_project: spec.required_project || null,
      required_variants: spec.required_variants ? spec.required_variants.slice() : null, required_stage: spec.required_stage || null,
      portfolio: spec.portfolio || null, weight: spec.weight, due_at: live ? Q.time + spec.months : null,
      status: live ? 'active' : 'awaiting_later_stage', fulfillment: 0, last_checked: null};
    if (spec.required_military) obligation.required_military = spec.required_military;
    if (findObligation(agreement, obligation.id)) throw new Error('addObligation: ' + obligation.id + ' already exists');
    agreement.obligations.push(obligation);
    agreement.history.push({t: Q.time, kind: 'obligation_added', obligation_id: obligation.id});
    return obligation;
  }

  // Progress reported by the obligation's executor (projects from stage 4; fixtures in tests).
  function setFulfillment(Q, agreementId, obligationId, value) {
    const obligation = findObligation(Q.S.agreements[agreementId], obligationId);
    if (!obligation) throw new Error('setFulfillment: no obligation ' + obligationId);
    obligation.fulfillment = clip(value, 0, 1);
    obligation.last_checked = Q.time;
    return obligation;
  }

  // 9.3: fulfilled parts of the weights over the weights of the active requirements.
  function weightedFulfillment(agreement) {
    const counted = agreement.obligations.filter(o => liveObligation(o) || o.status === 'fulfilled');
    const total = counted.reduce((n, o) => n + o.weight, 0);
    return total ? counted.reduce((n, o) => n + o.weight * Math.min(1, o.fulfillment || 0), 0) / total : 1;
  }

  function endAgreement(agreement, status, t, by, reason) {
    agreement.status = status;
    agreement.ended_at = t;
    if (agreement.ultimatum && agreement.ultimatum.status === 'open') agreement.ultimatum.status = 'void';
    if (agreement.response) agreement.response.used = true;
    agreement.history.push({t: t, kind: status, by: by || null, reason: reason || null});
  }

  function closeUltimatum(agreement, status, t) {
    agreement.ultimatum.status = status;
    agreement.ultimatum.closed_at = t;
    agreement.history.push({t: t, kind: 'ultimatum_' + status, ultimatum_id: agreement.ultimatum.id});
    if (agreement.response && agreement.response.kind === 'ultimatum') agreement.response.used = true;
  }

  const TOLERATION_MONTHS = 6;

  // A warning or an ultimatum gives PPS one guaranteed 0 T answer (9.8), once per case; so do the review and the
  // end of a toleration agreement with a term (9.7).
  function openResponse(agreement, kind, by, t) {
    agreement.response = {case_id: kind + ':' + agreement.id + ':t' + t, kind: kind, by: by, opened_at: t, used: false};
  }

  // Once a month in the settlement (4.2 step 6; 9.2): fulfilment and breaches, tension, then warnings,
  // ultimatums and their expiry, and a dismissal motion left without an answer. Returns the events.
  function settleAgreements(Q) {
    const S = Q.S, t = Q.time, events = [];
    for (const id of Object.keys(S.agreements).sort()) {
      const agreement = S.agreements[id];
      if (agreement.status !== 'active' && agreement.status !== 'breached') continue;
      let fulfilled = 0;
      for (const o of agreement.obligations) {
        if (!liveObligation(o) || (o.fulfillment || 0) < 1) continue;
        o.status = 'fulfilled';
        o.fulfilled_at = t;
        fulfilled += 1;
        agreement.history.push({t: t, kind: 'fulfilled', obligation_id: o.id});
        if (ppsResponsible(S, agreement, o)) changeCredibility(Q, 'fulfilled:' + o.id, 3, 'fulfilled');
      }
      const overdue = agreement.obligations.filter(o => overdueObligation(o, t));
      for (const o of overdue) {
        o.last_checked = t;
        if (o.status === 'breached') continue;
        o.status = 'breached';
        o.breached_at = t;
        agreement.history.push({t: t, kind: 'breach', obligation_id: o.id});
        if (ppsResponsible(S, agreement, o)) changeCredibility(Q, 'breach:' + o.id, -5, 'breach');
      }
      const redLines = agreement.history.filter(h => h.kind === 'red_line_breach' && !h.counted_at);
      for (const h of redLines) h.counted_at = t;
      // unagreedBurdenPoints (0–3) of packages adopted against this partner's vote (P, stage 4), once each.
      const burdens = agreement.history.filter(h => h.kind === 'unagreed_burden' && !h.counted_at);
      for (const h of burdens) h.counted_at = t;
      const burdenPoints = Math.min(3, burdens.reduce((n, h) => n + (h.points || 0), 0));
      // Z — Koalicja (decision 1A): a broken promise to a minority club raises its tension by 40 (it was 15).
      const delta = Math.min(20, 8 * overdue.reduce((n, o) => n + o.weight, 0)) + MINORITY_BREACH_TENSION * redLines.length + 4 * burdenPoints - 12 * fulfilled;
      agreement.tension = clip(agreement.tension + delta, 0, 100);
      agreement.status = overdue.length ? 'breached' : 'active';
      if (delta) agreement.history.push({t: t, kind: 'tension', delta: delta, tension: agreement.tension});
      const ultimatum = agreement.ultimatum;
      if (ultimatum && ultimatum.status === 'open') {
        const open = ultimatum.cause_ids.filter(oid => {
          const o = findObligation(agreement, oid);
          return !!o && overdueObligation(o, t);
        });
        // Z — Koalicja: a crisis over reforms (no overdue promise) ends when the tension falls below 60.
        const lifted = ultimatum.kind === 'tension' ? agreement.tension < TENSION_ULTIMATUM : !open.length;
        if (lifted) {
          closeUltimatum(agreement, 'lifted', t);
          events.push({kind: 'ultimatum_lifted', agreement_id: id, by: ultimatum.by});
        } else if (t >= ultimatum.due_at) {
          closeUltimatum(agreement, 'executed', t);
          events.push({kind: 'partner_withdrew', agreement_id: id, by: ultimatum.by});
          withdrawAgreement(Q, agreement, ultimatum.by, 'ultimatum');
          continue;
        }
      }
      // 9.7 (P): the end of the six-month term opens the answer of 9.8 once, when no other case of this agreement waits; without an
      // answer the toleration goes on unchanged. Z — 1.90 (decision 2A of 13 XII 2026): no review after three months, and a term ends once.
      const term = agreement.term;
      if (term && !term.open_ended && (!agreement.response || agreement.response.used)) {
        const by = agreement.parties.filter(p => p !== 'pps')[0];
        if (!term.renewal_opened && t >= term.expires_at) {
          term.renewal_opened = true;
          agreement.history.push({t: t, kind: 'term_end', by: by});
          openResponse(agreement, 'renewal', by, t);
          events.push({kind: 'renewal', agreement_id: id, by: by});
        }
      }
      // Z — Koalicja (decisions 1A–5A of 7 XI 2026): the partner angered by our reforms or by a broken minority promise warns
      // and opens a coalition crisis too. While PPS sits in the cabinet the crisis is the urgent card „Kryzys koalicyjny”, so no
      // answer card of 9.8 opens; the warning is a notice.
      const partner = aggrievedPartner(S, agreement, overdue) || objectingPartner(S, agreement);
      if (!partner) continue;
      const crisisCard = crisisAgreement(S, agreement);
      if (agreement.tension >= TENSION_WARNING && !agreement.warning_issued) {
        agreement.warning_issued = true;
        agreement.history.push({t: t, kind: 'warning', by: partner});
        if (!crisisCard) openResponse(agreement, 'warning', partner, t);
        events.push({kind: 'warning', agreement_id: id, by: partner});
      }
      if (agreement.tension >= TENSION_ULTIMATUM && (!agreement.ultimatum || agreement.ultimatum.status !== 'open')) {
        agreement.ultimatum = {id: 'ult-' + id + '-t' + t, issued_at: t, due_at: t + ULTIMATUM_MONTHS, by: partner,
          cause_ids: overdue.map(o => o.id), status: 'open', kind: overdue.length ? 'promise' : 'tension', persuaded: false};
        agreement.history.push({t: t, kind: 'ultimatum', ultimatum_id: agreement.ultimatum.id, by: partner, due_at: t + ULTIMATUM_MONTHS});
        if (!crisisCard) openResponse(agreement, 'ultimatum', partner, t);
        events.push({kind: 'ultimatum', agreement_id: id, by: partner});
      }
    }
    // A motion that PPS did not answer is voted at the next settlement, PPS abstaining (decision 7). Z — 1.82: it is voted at the start of
    // the settlement (voteUnansweredMotion, from post_event); this call only catches a motion still open here.
    const unanswered = voteUnansweredMotion(Q, t);
    if (unanswered) events.push({kind: 'dismissal_vote', result: unanswered.result});
    // Z — 1.27 (decision 4A): the opposition gathers the signatures when it outnumbers the cabinet with PPS ministers.
    if (S.cabinet && oppositionMotionDue(Q, t)) {
      openOppositionMotion(Q, t);
      events.push({kind: 'opposition_motion'});
    }
    // Z — 1.58 (decision 2A, mechanics of chapter I only): on the path L after the election of chapter II the competing compromise of
    // Piast and the right of 17.16.3 is evaluated every half year against a cabinet without the right; it dismisses the cabinet only when
    // its clubs accept it and it can govern, as in 1923.
    if (S.cabinet && legalCompetingDue(Q, t)) {
      S.cabinet.competing_checked_at = t;
      if (rules.roll(S, 'chapter_two:competing:' + S.cabinet.id + ':t' + t) < LEGAL_COMPETING_CHANCE) {
        const record = competingOffer(Q, 'chjeno_piast', 'witos');
        S.history.reasons.push({t: t, kind: 'legal_competing_offer', status: record.status, forecast: record.forecast || null});
        if (record.status === 'motion' || record.status === 'cabinet_resigned') events.push({kind: 'competing_offer', status: record.status});
      }
    }
    S.history.reasons.push({t: t, kind: 'agreements_settled', events: events.length});
    return events;
  }

  // ---- Z — Koalicja: reforms against the partners and the coalition crisis (the user's decisions 1A–6A of 7 XI 2026) -----------

  // A broken promise to a minority club (P, decision 1A).
  const MINORITY_BREACH_TENSION = 40;
  // The stance of a reform of a ministry card on the scales −2..+2 of the party profiles (8.6), the approved table of 7 XI 2026 (P).
  // A reform in the middle of a scale (0) angers nobody; a partner two steps away has +20 tension, three or more +40.
  const REFORM_STANCES = Object.freeze({
    'labor_rights.inspection': {topic: 'fiscal', position: 1}, 'social_welfare.expand': {topic: 'fiscal', position: 1},
    'social_welfare.insurance': {topic: 'fiscal', position: 2}, 'social_welfare.limit': {topic: 'fiscal', position: -2},
    // Z — 1.59: the one state institution of social insurance (the pair of etatism and reformism), as the insurance of workers.
    'social_welfare.state_insurance': {topic: 'fiscal', position: 2},
    'industrial_policy.public_control': {topic: 'fiscal', position: 2}, 'economic_democracy.works_councils': {topic: 'fiscal', position: 1},
    'economic_democracy.socialise_mining': {topic: 'fiscal', position: 2}, 'finance_package.progressive': {topic: 'fiscal', position: 2},
    'finance_package.indirect': {topic: 'fiscal', position: -1}, 'currency_stabilisation.rapid_cuts': {topic: 'fiscal', position: -1},
    'currency_stabilisation.protected': {topic: 'fiscal', position: 1}, 'land_program.accelerated': {topic: 'land', position: 1},
    'education_program.secular': {topic: 'church', position: 1}, 'minority_school_rights.own_language': {topic: 'autonomy', position: 1},
    'minority_school_rights.polish_dominance': {topic: 'autonomy', position: -2},
    // Z — 0.99: the cards „Kresy i mniejszości” and „Wolności obywatelskie” of the Interior.
    'minorities_kresy.official_languages': {topic: 'autonomy', position: 1}, 'minorities_kresy.self_government': {topic: 'autonomy', position: 1},
    'minorities_kresy.border': {topic: 'autonomy', position: -1}, 'civil_liberties.press_freedom': {topic: 'institution', position: 1},
    'civil_liberties.assembly': {topic: 'institution', position: 1},
    'military_policy.civilian_oversight': {topic: 'army', position: 2},
    // Z — 1.02: the card „Piłsudski i wojsko” — the army subordinated to the minister and the Sejm, or the independent inspectorate.
    'pils_agreement.subordinate': {topic: 'army', position: 2}, 'pils_agreement.inspectorate': {topic: 'army', position: -2},
    // Z — 1.00: the cards of Justice.
    'justice_policy.amnesty': {topic: 'institution', position: 1}, 'justice_policy.jury': {topic: 'institution', position: 1},
    'family_law.civil_marriage': {topic: 'church', position: 1}, 'family_law.women_rights': {topic: 'church', position: 1},
  });
  const OBJECTION_STEP = 20, OBJECTION_MAX = 40;
  // The crisis card: giving way stops the disputed reform (−40, the faction +10), talks cost 2 R (−20, once in a crisis); leaving
  // the coalition pleases the faction that dislikes the concessions (−10).
  const CRISIS_STOP_TENSION = 40, CRISIS_PERSUADE_TENSION = 20, CRISIS_PERSUADE_COST = 2, CRISIS_FACTION = 10;
  const RIGHT_OF_PPS = Object.freeze(['psl_piast', 'npr', 'pschd', 'zln']);
  const LEFT_CONFIGURATIONS = Object.freeze(['left_minority', 'left_labour', 'united_left', 'workers_front']);
  const PARTY_WORDS = Object.freeze({psl_wyzwolenie: ['PSL Wyzwolenie', 'PSL „Wyzwolenie”'], psl_piast: ['PSL Piast', 'PSL „Piast”'],
    npr: ['the National Workers’ Party', 'Narodowa Partia Robotnicza'], pschd: ['the Christian Democrats', 'chadecja'],
    zln: ['the National Democrats', 'endecja'], kpp: ['the communists', 'komuniści'], jewish_rep: ['the Jewish representation', 'reprezentacja żydowska'],
    other_minorities_rep: ['the other national minorities', 'pozostałe mniejszości'], bbwr: ['BBWR', 'BBWR'],
    pps_dfr: ['PPS – the former Revolutionary Faction', 'PPS – dawna Frakcja Rewolucyjna'],
    // Z — 2.14: the club of the President's people after the split of the sanacja.
    zpd: ['the Union of Labour and Democracy', 'Zjednoczenie Pracy i Demokracji'],
    // Z — 2.15 (S1A): NPR and the Christian Democrats after their union of X 1937.
    sp: ['the Labour Party', 'Stronnictwo Pracy']});
  const partyWords = id => id === 'bbwr' ? campLabel : labourOne && SP_PAIR[id] ? L(PARTY_WORDS.sp[0], PARTY_WORDS.sp[1]) : PARTY_WORDS[id] ? L(PARTY_WORDS[id][0], PARTY_WORDS[id][1]) : describeParty(id);
  const capitalise1 = text => text.charAt(0).toUpperCase() + text.slice(1);

  function stanceOf(party, topic) {
    if (topic === 'church') return BILL_CHURCH_IDEALS[party] !== undefined ? BILL_CHURCH_IDEALS[party] : 0;
    const ideals = (ACTOR_PROFILES[party] || {}).ideals || {};
    return ideals[topic] !== undefined ? ideals[topic] : 0;
  }

  // The faction of PPS that dislikes concessions in this cabinet: the Centre in a coalition of the left, otherwise the Left.
  function concessionFaction(S) {
    return S.cabinet && LEFT_CONFIGURATIONS.indexOf(S.cabinet.configuration_id) >= 0 ? 'centrum' : 'lewica';
  }

  function concessionFactionName(S) {
    return concessionFaction(S) === 'centrum' ? L('the Centre of PPS', 'Centrum PPS') : L('the Left of PPS', 'Lewica PPS');
  }

  // The partners of the sitting cabinet a reform of PPS would anger, with the rise of tension; only while PPS sits in the cabinet.
  function reformObjections(Q, key) {
    const S = Q.S, stance = REFORM_STANCES[key], cabinet = S && S.cabinet;
    if (!stance || !stance.position || !cabinet || cabinet.status !== 'active' || cabinet.partner_ids.indexOf('pps') < 0) return [];
    const partners = cabinet.partner_ids.concat(cabinet.supporter_ids).filter((id, i, all) => id !== 'pps' && ACTOR_PROFILES[id] && all.indexOf(id) === i);
    return partners.map(id => {
      const distance = Math.abs(stance.position - stanceOf(id, stance.topic));
      const delta = distance >= 3 ? OBJECTION_MAX : distance === 2 ? OBJECTION_STEP : 0;
      // Z — 1.07: reformism halves the objections of the partners to a reform of PPS; Z — 1.33: by two thirds once strengthened.
      return {party: id, delta: Math.round(delta * reformismObjectionShare(S))};
    }).filter(o => o.delta > 0).sort((a, b) => b.delta - a.delta || compareId(a.party, b.party));
  }

  // Z — 1.33: the share of an objection left by reformism — a half when adopted, a third when strengthened, a quarter when rooted.
  const REFORMISM_OBJECTION_SHARE = Object.freeze([1, 1 / 2, 1 / 3, 1 / 4]);
  const reformismObjectionShare = S => REFORMISM_OBJECTION_SHARE[rules.profileStage(S, 'reformism')];

  // The agreement of the sitting cabinet that holds a party (one with PPS first).
  function partnerAgreement(S, party) {
    const list = (S.cabinet ? S.cabinet.agreement_ids : []).map(id => S.agreements[id])
      .filter(a => a && (a.status === 'active' || a.status === 'breached') && a.parties.indexOf(party) >= 0);
    return list.filter(a => a.parties.indexOf('pps') >= 0)[0] || list[0] || null;
  }

  // A reform of PPS has started: each partner that rejects it raises the tension of its agreement at once. `target` names what a
  // concession in the crisis can stop: {kind: 'project'|'policy', id, name: [en, pl]}.
  function applyReformObjections(Q, key, target) {
    const S = Q.S, t = Q.time, applied = [];
    for (const o of reformObjections(Q, key)) {
      const agreement = partnerAgreement(S, o.party);
      if (!agreement) continue;
      const before = agreement.tension;
      agreement.tension = clip(agreement.tension + o.delta, 0, 100);
      agreement.history.push({t: t, kind: 'reform_objection', by: o.party, key: key, delta: agreement.tension - before, tension: agreement.tension,
        target: target || null});
      applied.push({party: o.party, agreement_id: agreement.id, delta: agreement.tension - before});
    }
    if (applied.length) S.history.reasons.push({t: t, kind: 'reform_objections', key: key, objections: applied});
    writeGovernmentMirrors(Q);
    return applied;
  }

  // ---- Z — 1.27 (decisions 3A and 4A of 22 XI 2026): the Sejm outside the cabinet ------------------------------------------------
  // A reform of a PPS ministry that a club outside the cabinet rejects worsens our relations with it (−2, or −4 when it rejects it
  // strongly; reformism halves it), as the same reform raises the tension of a partner. The disputed reforms are kept on the cabinet,
  // so the card of a no-confidence motion can withdraw one of them.
  const OUTSIDE_OBJECTION = Object.freeze({step: 2, max: 4});
  function outsideObjections(Q, key) {
    const S = Q.S, stance = REFORM_STANCES[key], cabinet = S && S.cabinet;
    if (!stance || !stance.position || !cabinet || cabinet.status !== 'active' || cabinet.partner_ids.indexOf('pps') < 0) return [];
    const bound = cabinet.partner_ids.concat(cabinet.supporter_ids);
    return S.parliament.clubs.map(c => c.id).filter(id => id !== 'pps' && id !== 'kpp' && ACTOR_PROFILES[id] && bound.indexOf(id) < 0 &&
      S.actors.relations[id] !== undefined).map(id => {
      const distance = Math.abs(stance.position - stanceOf(id, stance.topic));
      const delta = distance >= 3 ? OUTSIDE_OBJECTION.max : distance === 2 ? OUTSIDE_OBJECTION.step : 0;
      const reformism = rules.profileActive(S, 'reformism');
      // Z — 1.28: the points of patience a reform takes — 1, or 2 when the club rejects it strongly (reformism: 1).
      return {party: id, delta: Math.round(delta * reformismObjectionShare(S)), points: distance >= 3 && !reformism ? 2 : 1};
    }).filter(o => o.delta > 0).sort((a, b) => b.delta - a.delta || compareId(a.party, b.party));
  }
  // Z — 1.28 (decision A of 22 XI 2026, after the measurement of 1.27): the patience of the clubs outside the cabinet. Each reform of ours
  // that a club rejects takes its points; at 4 the club goes into opposition to this cabinet and votes against it whatever it thinks of
  // its programme. A withdrawn reform returns its points, courting a club returns 2, and a new cabinet starts afresh (the points live
  // on the cabinet). The relation still worsens as in 1.27, but never twice for the same reform (`already`).
  const PATIENCE_LIMIT = 4;
  const patienceOf = S => (S.cabinet && S.cabinet.patience) || {};
  function oppositionClubs(S) {
    const cabinet = S.cabinet, points = patienceOf(S);
    if (!cabinet) return [];
    const bound = cabinet.partner_ids.concat(cabinet.supporter_ids);
    return Object.keys(points).filter(id => points[id] >= PATIENCE_LIMIT && bound.indexOf(id) < 0).sort();
  }
  function changePatience(S, id, points) {
    const cabinet = S.cabinet;
    cabinet.patience = Object.assign({}, cabinet.patience || {});
    cabinet.patience[id] = Math.max(0, (cabinet.patience[id] || 0) + points);
  }
  function applyOutsideObjections(Q, key, target, already) {
    const S = Q.S, t = Q.time, list = outsideObjections(Q, key);
    const before = oppositionClubs(S);
    for (const o of list) {
      if ((already || []).indexOf(o.party) < 0) changeRelation(Q, o.party, -o.delta, 'reform_outside:' + key + ':t' + t);
      changePatience(S, o.party, o.points);
    }
    if (list.length) {
      S.cabinet.disputed = (S.cabinet.disputed || []).concat([{key: key, t: t, target: target || null, clubs: list.map(o => o.party),
        points: Object.fromEntries(list.map(o => [o.party, o.points]))}]);
      S.history.reasons.push({t: t, kind: 'reform_outside', key: key, clubs: list});
    }
    const now = oppositionClubs(S);
    return list.map(o => Object.assign({}, o, {opposition: now.indexOf(o.party) >= 0 && before.indexOf(o.party) < 0}));
  }
  // The line of the result: who outside the cabinet is displeased, and who goes into opposition now.
  function outsideObjectionsLine(list) {
    if (!list.length) return '';
    const gone = list.filter(o => o.opposition).map(o => o.party);
    return L('Outside the cabinet ' + plainParties(list.map(o => o.party)) + (list.length > 1 ? ' are' : ' is') + ' against it; our relations with ' + (list.length > 1 ? 'them' : 'it') + ' worsen.',
      'Poza rządem ' + (pluralParties(list.map(o => o.party)) ? 'przeciwne są ' : 'przeciwna jest ') + plainParties(list.map(o => o.party)) + '; nasze stosunki z ' + (pluralParties(list.map(o => o.party)) ? 'nimi' : 'nią') + ' się pogarszają.') +
      (gone.length ? '<br>' + L(capitalise(plainParties(gone)) + (gone.length > 1 ? ' go' : ' goes') + ' into opposition to our cabinet.',
        capitalise(plainParties(gone)) + (pluralParties(gone) ? ' przechodzą' : ' przechodzi') + ' do opozycji wobec naszego rządu.') : '');
  }

  // The opposition's motion of no confidence (art. 58 of the March constitution: the cabinet resigns at the demand of the Sejm). In a
  // cabinet with PPS ministers, when the clubs that would vote against it outnumber those that stand by it, the opposition gathers the
  // signatures: the motion is voted at the next settlement, and in the month between PPS can answer on the urgent card. After a vote
  // the opposition waits half a year before a new motion.
  const OPPOSITION_MOTION_REST = 6;
  // Z — 1.58 (decision 2A): in a later chapter the opposition also moves against a cabinet without PPS (not the camp's cabinet), and PPS in
  // opposition decides on the card „Poparcie dla rządu” whether to vote with it; a cabinet that PPS only supports stays out, as before.
  const outsiderMotionChapter = (Q, cabinet) => laterChapter(Q.S) && !sanacjaCabinet(Q.S) && cabinet.partner_ids.indexOf('pps') < 0 &&
    cabinet.supporter_ids.indexOf('pps') < 0;
  function oppositionMotionDue(Q, t) {
    const S = Q.S, cabinet = S.cabinet;
    if (!cabinet || cabinet.status !== 'active' || formationPending(Q) || imposedCabinet(S) || revolutionCabinet(S) || campTolerant(S) || cabinet.transition) return false;
    if (cabinet.partner_ids.indexOf('pps') < 0 && !outsiderMotionChapter(Q, cabinet)) return false;
    if (cabinet.dismissal_motion && cabinet.dismissal_motion.status === 'open') return false;
    if (cabinet.opposition_motion_at !== undefined && cabinet.opposition_motion_at !== null && t - cabinet.opposition_motion_at < OPPOSITION_MOTION_REST) return false;
    const fc = forecast(Q, cabinetAsOffer(S), cabinet.partner_ids.concat(cabinet.supporter_ids), motionMovers(Q, cabinet));
    return fc.no > fc.yes;
  }
  // The clubs that gather the signatures: those whose patience ran out, and against a cabinet without PPS in a later chapter also the
  // clubs that stay in opposition on the path L (legalOppositionClubs).
  function motionMovers(Q, cabinet) {
    const bound = cabinet.partner_ids.concat(cabinet.supporter_ids);
    const extra = outsiderMotionChapter(Q, cabinet) ? legalOppositionClubs(Q).filter(id => seatsOf(Q.S, id) > 0 && bound.indexOf(id) < 0) : [];
    return oppositionClubs(Q.S).concat(extra.filter(id => oppositionClubs(Q.S).indexOf(id) < 0));
  }
  function openOppositionMotion(Q, t) {
    const S = Q.S, cabinet = S.cabinet;
    const outsider = outsiderMotionChapter(Q, cabinet);
    cabinet.dismissal_motion = {id: 'motion-' + cabinet.id + '-t' + t + '-opposition', opened_at: t, after_withdrawal_of: null, by_opposition: true,
      status: 'open', pps_vote: null, ballot_id: null, successor: null, answer: null, outsider: outsider, movers: outsider ? motionMovers(Q, cabinet) : []};
    cabinet.opposition_motion_at = t;
    S.history.reasons.push({t: t, kind: 'opposition_motion', cabinet_id: cabinet.id, motion_id: cabinet.dismissal_motion.id});
    return cabinet.dismissal_motion;
  }
  const oppositionMotion = S => {
    const m = S && S.cabinet && S.cabinet.dismissal_motion;
    return m && m.status === 'open' && m.by_opposition ? m : null;
  };
  // Z — 1.50 (decision Q3A of 29 XI 2026): on the path of Sanacja the card „Stosunek do rządów Piłsudskiego” of the Party deck replaces the cards
  // of the relation to the cabinet; the cabinet of the camp of Piłsudski does not answer to the Sejm.
  // Z — 1.97: the rules of the camp's cabinet go on in chapter III.
  const sanacjaCabinet = S => !!(S && S.cabinet && S.cabinet.sanacja && rules.chapterNumber(S) >= 2);
  // Z — 2.04 (decision 5A): the cabinet imposed by the victors of the nationalist coup answers to no Sejm until the end of the chapter.
  const imposedCabinet = S => !!(S && S.cabinet && S.cabinet.imposed && S.cabinet.status === 'active');
  // Z — 2.08 (U4A, P5A): the government that a win of the czyn rewolucyjny brought to power governs until the election it called; after the
  // election the Sejm forms a cabinet as usual.
  const revolutionCabinet = S => !!(S && S.cabinet && S.cabinet.revolution && S.cabinet.status === 'active');
  const sovietCabinet = S => !!(S && S.cabinet && S.cabinet.soviet && S.cabinet.status === 'active');
  function noConfidenceAvailable(Q) {
    const S = Q.S, m = oppositionMotion(S);
    return !!m && !m.answer && ppsBound(S) && S.chapter.status !== 'ended' && !sanacjaCabinet(S);
  }
  // The reform to withdraw: the last disputed one that still runs.
  function noConfidenceTarget(Q) {
    const S = Q.S, proj = globalThis.PolishProjects, list = (S.cabinet && S.cabinet.disputed) || [];
    for (let i = list.length - 1; i >= 0; i--) if (!list[i].withdrawn && list[i].target && proj && proj.stoppable(Q, list[i].target)) return list[i];
    return null;
  }
  // The club to win over: of those that would vote for the dismissal, the one closest to changing its mind.
  function noConfidenceClub(Q) {
    const S = Q.S, cabinet = S.cabinet, offer = cabinetAsOffer(S), bound = cabinet.partner_ids.concat(cabinet.supporter_ids);
    // Z — 1.28: first a club that left us for lost patience, the one closest to coming back; endecja never.
    const points = patienceOf(S), lost = oppositionClubs(S).filter(id => id !== 'zln').sort((a, b) => points[a] - points[b] || compareId(a, b));
    if (lost.length) return lost[0];
    // The National Democrats are the main enemy of PPS: they cannot be won over (Z — 1.27).
    const list = S.parliament.clubs.filter(c => ['pps', 'kpp', 'zln'].indexOf(c.id) < 0 && ACTOR_PROFILES[c.id] && bound.indexOf(c.id) < 0)
      .map(c => ({id: c.id, stance: programmeStance(S, c.id, offer)})).filter(c => c.stance < VOTE_AGAINST_BELOW)
      .sort((a, b) => b.stance - a.stance || compareId(a.id, b.id));
    return list.length ? list[0].id : null;
  }
  const NO_CONFIDENCE = Object.freeze({withdraw_relation: 8, withdraw_lewica: 5, court_relation: 12, court_cost: 1, court_patience: 2});
  function noConfidenceStatus(Q, option) {
    const S = Q.S;
    if (!noConfidenceAvailable(Q)) return {available: false, reason: L('No motion of the opposition is open.', 'Nie ma wniosku opozycji.')};
    if (option === 'withdraw') return noConfidenceTarget(Q) ? {available: true, reason: ''} :
      {available: false, reason: L('None of our disputed reforms can still be withdrawn.', 'Żadnej z naszych spornych reform nie da się już wycofać.')};
    if (option === 'court') {
      if (!noConfidenceClub(Q)) return {available: false, reason: L('No club against us can be won over.', 'Żadnego klubu przeciw nam nie da się przekonać.')};
      return S.party_orgs.cash + 1e-9 >= NO_CONFIDENCE.court_cost ? {available: true, reason: ''} :
        {available: false, reason: L('Needs 1 resource.', 'Wymaga 1 jednostki środków.')};
    }
    return option === 'vote' ? {available: true, reason: ''} : {available: false, reason: L('Unknown option.', 'Nieznana opcja.')};
  }
  function noConfidenceView(Q) {
    const S = Q.S, m = oppositionMotion(S);
    const fc = forecast(Q, cabinetAsOffer(S), S.cabinet.partner_ids.concat(S.cabinet.supporter_ids), oppositionClubs(S));
    Q.pl_nc_intro = L('The opposition has gathered the signatures for a motion of no confidence; the Sejm votes at the settlement of ' + rules.monthYear(m.opened_at + 1, 'gen') +
      '. Today ' + fc.no + ' MPs would vote to dismiss the cabinet and ' + fc.yes + ' would stand by it.',
      'Opozycja zebrała podpisy pod wnioskiem o wotum nieufności; Sejm zagłosuje na początku ' + rules.monthYear(m.opened_at + 1, 'gen') +
      '. Dziś ' + fc.no + ' posłów głosowałoby za odwołaniem rządu, a ' + fc.yes + ' stanęłoby za nim.') +
      (oppositionClubs(S).length ? ' ' + L('Our reforms have turned ' + plainParties(oppositionClubs(S)) + ' against us.',
        'Nasze reformy zraziły do nas na dobre: ' + plainParties(oppositionClubs(S)) + '.') : '');
    const target = noConfidenceTarget(Q), club = noConfidenceClub(Q);
    Q.pl_nc_withdraw_line = target ? L('Cost: 0 budget units. We stop „' + target.target.name[0] + '”, which also saves its spending; ' +
      plainParties(target.clubs) + ' soften, and the Left of PPS is displeased.', 'Koszt: 0 jednostek budżetu. Wstrzymujemy „' + target.target.name[1] +
      '”, co oszczędza też jego wydatki; ' + plainParties(target.clubs) + ' łagodnieją, a Lewica PPS jest niezadowolona.') : '';
    Q.pl_nc_club = club ? plainParties([club]) : '';
    Q.pl_nc_club_line = club ? L('Cost: 1 resource. Talks and favours: our relations with ' + plainParties([club]) + ' clearly improve, and some of its patience returns.',
      'Koszt: 1 jednostka środków. Rozmowy i względy: nasze stosunki z klubem (' + plainParties([club]) + ') wyraźnie się poprawiają, a jego cierpliwość częściowo wraca.') : '';
    for (const option of ['withdraw', 'court', 'vote']) Q['pl_nc_' + option + '_why'] = noConfidenceStatus(Q, option).reason;
  }
  function noConfidenceChoose(Q, option) {
    const status = noConfidenceStatus(Q, option);
    if (!status.available) throw new Error('noConfidenceChoose: ' + option + ': ' + status.reason);
    const S = Q.S, t = Q.time, m = oppositionMotion(S), lines = [];
    S.history.actions.push({t: t, action_id: 'government.no_confidence.' + option, cost_t: 0});
    if (option === 'withdraw') {
      const entry = noConfidenceTarget(Q);
      globalThis.PolishProjects.stopTarget(Q, entry.target, 'no_confidence');
      for (const id of entry.clubs) if (S.actors.relations[id] !== undefined) changeRelation(Q, id, NO_CONFIDENCE.withdraw_relation, 'no_confidence_withdraw:' + m.id);
      // Z — 1.28: the withdrawn reform returns the patience it took.
      for (const id of Object.keys(entry.points || {})) changePatience(S, id, -entry.points[id]);
      entry.withdrawn = true;
      factionReaction(Q, 'lewica', {dissent: NO_CONFIDENCE.withdraw_lewica}, {id: 'no_confidence_withdraw:' + m.id, kind: 'cabinet_policy', reverse: null});
      lines.push(L('We withdraw „' + entry.target.name[0] + '”; its spending stops.', 'Wycofujemy się z reformy „' + entry.target.name[1] + '”; jej wydatki ustają.'),
        L(capitalise(plainParties(entry.clubs)) + ' soften, and the Left of PPS is displeased.', capitalise(plainParties(entry.clubs)) + ' łagodnieją, a Lewica PPS jest niezadowolona.'));
      // Z — 1.32: the voters the reform served turn away.
      const voters = globalThis.PolishProjects.consumeAnnouncement(S, t);
      if (voters) lines.push(voters);
    } else if (option === 'court') {
      const club = noConfidenceClub(Q);
      S.party_orgs.cash = Math.max(0, Math.round((S.party_orgs.cash - NO_CONFIDENCE.court_cost) * 10) / 10);
      changeRelation(Q, club, NO_CONFIDENCE.court_relation, 'no_confidence_court:' + m.id);
      changePatience(S, club, -NO_CONFIDENCE.court_patience);
      lines.push(L('Our envoys talk to ' + plainParties([club]) + '; relations with them clearly improve.', 'Nasi wysłannicy rozmawiają z klubem (' + plainParties([club]) +
        '); stosunki z nim wyraźnie się poprawiają.'));
    } else {
      lines.push(L('We let the Sejm vote.', 'Pozwalamy Sejmowi głosować.'));
    }
    m.answer = option;
    const fc = forecast(Q, cabinetAsOffer(S), S.cabinet.partner_ids.concat(S.cabinet.supporter_ids), oppositionClubs(S));
    lines.push(fc.no > fc.yes ? L('Today the cabinet would still lose the vote.', 'Dziś rząd nadal przegrałby głosowanie.') :
      L('Today the cabinet would survive the vote.', 'Dziś rząd przetrwałby głosowanie.'));
    Q.pl_nc_result = lines.join('<br>');
    writeRelationMirrors(Q);
    return Q.pl_nc_result;
  }

  // The sentence a card adds to an option that some partners of this cabinet reject.
  function reformObjectionText(Q, key) {
    const list = reformObjections(Q, key);
    if (!list.length) return '';
    if (list.length === 1) {
      return L('In this cabinet ' + partyWords(list[0].party) + ' will object, so the tension in the coalition will rise (+' + list[0].delta + ').',
        'W tym rządzie sprzeciwi się temu ' + partyWords(list[0].party) + ', więc spory w koalicji się zaostrzą (+' + list[0].delta + ').');
    }
    const names = list.map(o => partyWords(o.party) + ' (+' + o.delta + ')');
    const joined = names.slice(0, -1).join(', ') + L(' and ', ' i ') + names[names.length - 1];
    return L('In this cabinet ' + joined + ' will object; the tension in the coalition will rise.',
      'W tym rządzie sprzeciwią się temu ' + joined + '; spory w koalicji się zaostrzą.');
  }

  // Z — 2.41 (R3 3.10): the card also says what the result page says of the clubs outside the cabinet: with whom our relations worsen, and who
  // goes into opposition with this reform. A club whose loss the option names in its own words is not named again.
  const REFORM_NAMED = Object.freeze({'minorities_kresy.official_languages': ['zln', 'pschd'], 'minorities_kresy.self_government': ['zln', 'pschd'],
    'family_law.civil_marriage': ['pschd'], 'family_law.women_rights': ['pschd'], 'education_program.secular': ['pschd'],
    'minority_school_rights.own_language': ['zln'], 'minority_school_rights.polish_dominance': ['jewish_rep', 'other_minorities_rep'],
    'finance_package.progressive': ['zln', 'pschd']});
  function reformOutsideText(Q, key) {
    const S = Q.S, points = patienceOf(S), list = outsideObjections(Q, key), named = REFORM_NAMED[key] || [];
    const join = items => items.length > 1 ? items.slice(0, -1).join(', ') + L(' and ', ' i ') + items[items.length - 1] : items[0];
    // The clubs that lose as much are named together: „z chadecją i endecją (−4) oraz z PSL „Piast” (−2)”.
    const more = list.filter(o => named.indexOf(o.party) < 0), parts = [];
    for (const delta of more.map(o => o.delta).filter((d, i, all) => all.indexOf(d) === i)) {
      const ids = more.filter(o => o.delta === delta).map(o => o.party), both = ids.indexOf('jewish_rep') >= 0 && ids.indexOf('other_minorities_rep') >= 0;
      const words = ids.filter(id => !both || (id !== 'jewish_rep' && id !== 'other_minorities_rep')).map(id => relationsWith(S, id).replace(L('relations with ', 'stosunki '), ''))
        .filter((w, i, all) => all.indexOf(w) === i).concat(both ? [L('the deputies of the national minorities', 'z posłami mniejszości narodowych')] : []);
      parts.push(join(words.map((w, i) => (i ? w.replace(/^(z|ze) /, '') : w))) + ' (−' + delta + ')');
    }
    const gone = list.filter(o => (points[o.party] || 0) < PATIENCE_LIMIT && (points[o.party] || 0) + o.points >= PATIENCE_LIMIT).map(o => o.party);
    return [parts.length ? L('Our relations with ' + parts.join(' and with ') + (named.length ? ' worsen too.' : ' worsen.'),
      named.length ? 'Pogarszają się też stosunki ' + parts.join(' oraz ') + '.' : 'Stosunki ' + parts.join(' oraz ') + ' się pogarszają.') : '',
    gone.length ? L('After this reform ' + plainParties(gone) + ' will go into opposition and vote against the cabinet.',
      'Po tej reformie ' + plainParties(gone) + (pluralParties(gone) ? ' przejdą' : ' przejdzie') + ' do opozycji i ' + (pluralParties(gone) ? 'będą' : 'będzie') + ' głosować przeciw rządowi.') : ''].filter(Boolean).join(' ');
  }
  const reformEffectText = (Q, key) => [reformObjectionText(Q, key), reformOutsideText(Q, key)].filter(Boolean).join(' ');
  // The partner that the reforms or a broken minority promise angered last and that still sits in or supports the cabinet.
  function objectingPartner(S, agreement) {
    const cabinet = S.cabinet;
    if (!cabinet || agreement.cabinet_id !== cabinet.id) return null;
    const sides = cabinet.partner_ids.concat(cabinet.supporter_ids);
    for (let i = agreement.history.length - 1; i >= 0; i--) {
      const h = agreement.history[i];
      const by = h.kind === 'reform_objection' ? h.by : h.kind === 'red_line_breach' ? agreement.parties.filter(p => p !== 'pps')[0] : null;
      if (by && by !== 'pps' && sides.indexOf(by) >= 0) return by;
    }
    return null;
  }

  // A crisis of an agreement of the cabinet PPS sits in is answered on the crisis card, not on the answer card of 9.8.
  function crisisAgreement(S, agreement) {
    return !!S.cabinet && agreement.cabinet_id === S.cabinet.id && S.cabinet.status === 'active' && S.cabinet.partner_ids.indexOf('pps') >= 0;
  }

  // The open coalition crisis of the cabinet PPS sits in: the agreement, the partner and the kind (reforms or a promise).
  function crisisCase(Q) {
    const S = Q.S;
    if (!S || !S.chapter || S.chapter.status === 'ended' || !S.cabinet || !crisisAgreement(S, {cabinet_id: S.cabinet.id})) return null;
    for (const id of S.cabinet.agreement_ids) {
      const agreement = S.agreements[id];
      if (!agreement || (agreement.status !== 'active' && agreement.status !== 'breached')) continue;
      const u = agreement.ultimatum;
      if (u && u.status === 'open') return {agreement: agreement, partner: u.by, kind: u.kind || 'promise', ultimatum: u};
    }
    return null;
  }

  // What the concession in a crisis over reforms would stop: the last disputed reform of this partner that still runs.
  function crisisTarget(Q, c) {
    const proj = globalThis.PolishProjects;
    for (let i = c.agreement.history.length - 1; i >= 0; i--) {
      const h = c.agreement.history[i];
      if (h.kind !== 'reform_objection' || h.by !== c.partner || !h.target) continue;
      return proj && proj.stoppable(Q, h.target) ? h.target : null;
    }
    return null;
  }

  function crisisStatus(Q, option) {
    const S = Q.S, c = crisisCase(Q);
    if (!c) return {available: false, reason: L('There is no coalition crisis.', 'Nie ma kryzysu koalicyjnego.')};
    if (option === 'stop') {
      if (c.kind !== 'tension') return {available: false, reason: L('The partner waits for a promise, not for a concession.', 'Partner czeka na obietnicę, a nie na ustępstwo.')};
      return crisisTarget(Q, c) ? {available: true, reason: ''} : {available: false, reason: L('The disputed reform can no longer be stopped.', 'Spornej reformy nie da się już wstrzymać.')};
    }
    if (option === 'persuade') {
      if (c.ultimatum.persuaded) return {available: false, reason: L('We have already talked in this crisis.', 'W tym kryzysie już rozmawialiśmy.')};
      if ((S.party_orgs.cash || 0) < CRISIS_PERSUADE_COST) return {available: false, reason: L('Needs 2 resources.', 'Wymaga 2 jednostek środków.')};
      return {available: true, reason: ''};
    }
    if (option === 'break' || option === 'let_go') return {available: true, reason: ''};
    return {available: false, reason: L('Unknown option.', 'Nieznana opcja.')};
  }

  function lowerCrisisTension(Q, c, value, reason) {
    const before = c.agreement.tension;
    c.agreement.tension = Math.max(0, c.agreement.tension - value);
    c.agreement.history.push({t: Q.time, kind: 'tension', delta: c.agreement.tension - before, tension: c.agreement.tension, reason: reason});
    if (c.agreement.tension < TENSION_ULTIMATUM && c.kind === 'tension') closeUltimatum(c.agreement, 'lifted', Q.time);
  }

  // The answer to the crisis costs no month (an urgent card); each option is final for this crisis but the talks.
  function crisisChoose(Q, option) {
    const S = Q.S, t = Q.time, status = crisisStatus(Q, option);
    if (!status.available) throw new Error('crisisChoose: ' + option + ': ' + status.reason);
    const c = crisisCase(Q), cause = {id: 'coalition_crisis:' + c.ultimatum.id + ':' + option, kind: 'coalition_crisis', reverse: null};
    S.history.actions.push({t: t, action_id: 'coalition_crisis.' + option, cost_t: 0});
    const out = {option: option, partner: c.partner};
    if (option === 'stop') {
      const target = crisisTarget(Q, c);
      globalThis.PolishProjects.stopTarget(Q, target, 'coalition_crisis');
      out.voters = globalThis.PolishProjects.consumeAnnouncement(S, t);
      lowerCrisisTension(Q, c, CRISIS_STOP_TENSION, 'coalition_crisis_stop');
      factionReaction(Q, RIGHT_OF_PPS.indexOf(c.partner) >= 0 ? 'lewica' : 'centrum', {dissent: CRISIS_FACTION}, cause);
      out.target = target;
    } else if (option === 'persuade') {
      S.party_orgs.cash = Math.max(0, S.party_orgs.cash - CRISIS_PERSUADE_COST);
      c.ultimatum.persuaded = true;
      lowerCrisisTension(Q, c, CRISIS_PERSUADE_TENSION, 'coalition_crisis_talks');
    } else if (option === 'break') {
      closeUltimatum(c.agreement, 'void', t);
      breakCoalition(Q, 'coalition_crisis');
    } else if (option === 'let_go') {
      closeUltimatum(c.agreement, 'executed', t);
      withdrawAgreement(Q, c.agreement, c.partner, 'coalition_crisis');
    }
    S.history.reasons.push({t: t, kind: 'coalition_crisis_answer', option: option, partner: c.partner, agreement_id: c.agreement.id});
    writeGovernmentMirrors(Q);
    out.fell = !!S.cabinet && S.cabinet.status !== 'active';
    return out;
  }

  // PPS leaves the coalition itself: the faction that dislikes the concessions is glad (−10 dissent).
  function breakCoalition(Q, reason) {
    const S = Q.S, faction = concessionFaction(S);
    factionReaction(Q, faction, {dissent: -CRISIS_FACTION}, {id: 'break_coalition:' + S.cabinet.id, kind: 'break_coalition', reverse: null});
    withdrawReactions(Q, S.cabinet.id, 'crisis');
    const left = leaveCabinet(Q, 'pps', reason || 'withdraw');
    writeGovernmentMirrors(Q);
    return left;
  }

  // The words of the crisis card: the partner in the forms the sentences need, what it rejects, the seats without it.
  const PARTY_FORMS_PL = Object.freeze({psl_wyzwolenie: {acc: 'PSL „Wyzwolenie”', dat: 'PSL „Wyzwolenie”'},
    psl_piast: {acc: 'PSL „Piast”', dat: 'PSL „Piast”'}, npr: {acc: 'Narodową Partię Robotniczą', dat: 'Narodowej Partii Robotniczej'},
    pschd: {acc: 'chadecję', dat: 'chadecji'}, zln: {acc: 'endecję', dat: 'endecji'}, kpp: {acc: 'komunistów', dat: 'komunistom'},
    jewish_rep: {acc: 'reprezentację żydowską', dat: 'reprezentacji żydowskiej'},
    other_minorities_rep: {acc: 'pozostałe mniejszości', dat: 'pozostałym mniejszościom'}, bbwr: {acc: 'BBWR', dat: 'BBWR'}});
  const partyForm = (id, form) => id === 'bbwr' ? campLabel : L(PARTY_WORDS[id] ? PARTY_WORDS[id][0] : describeParty(id), (PARTY_FORMS_PL[id] || {})[form] || partyWords(id));
  const FACTION_DISPLEASED = Object.freeze({lewica: ['the Left of PPS is displeased', 'Lewica PPS jest niezadowolona'],
    centrum: ['the Centre of PPS is displeased', 'Centrum PPS jest niezadowolone']});
  const FACTION_PLEASED = Object.freeze({lewica: ['the Left of PPS is glad', 'Lewica PPS jest zadowolona'],
    centrum: ['the Centre of PPS is glad', 'Centrum PPS jest zadowolone']});

  function crisisView(Q) {
    const S = Q.S, c = crisisCase(Q);
    if (!c) return null;
    const who = capitalise1(partyWords(c.partner));
    const supporter = S.cabinet.partner_ids.indexOf(c.partner) < 0;
    const reasons = [];
    for (const h of c.agreement.history) {
      if (h.kind !== 'reform_objection' || h.by !== c.partner || !h.target) continue;
      const name = L(h.target.name[0], h.target.name[1]);
      if (reasons.indexOf(name) < 0) reasons.push(name);
    }
    const leave = supporter ? L('to end its support for the cabinet', 'wycofaniem poparcia dla rządu') : L('to leave the cabinet', 'wyjściem z rządu');
    const what = c.kind === 'promise' ? L(who + ' threatens ' + leave + ' because our promise to it is overdue.',
      who + ' grozi ' + leave + ', bo minął termin naszej obietnicy.') :
      L(who + ' threatens ' + leave + ' because it rejects ' + (reasons.length ? reasons.join(', ') : 'our reforms') + '.',
        who + ' grozi ' + leave + ', bo nie zgadza się na ' + (reasons.length ? reasons.join(', ') : 'nasze reformy') + '.');
    const total = S.parliament.clubs.reduce((n, club) => n + club.seats, 0);
    const seatsWithout = (S.cabinet.support_seats || 0) - seatsOf(S, c.partner);
    const seats = L('Without this partner the cabinet would have ' + seatsWithout + ' of ' + total + ' MPs and would ' +
      (seatsWithout < majorityRequired(S) ? 'lose its majority.' : 'keep its majority.'),
      'Bez tego partnera rząd miałby ' + seatsWithout + ' posłów na ' + total + ' i ' + (seatsWithout < majorityRequired(S) ? 'straciłby większość.' : 'zachowałby większość.'));
    const target = c.kind === 'tension' ? crisisTarget(Q, c) : null;
    const stopFaction = RIGHT_OF_PPS.indexOf(c.partner) >= 0 ? 'lewica' : 'centrum', breakFaction = concessionFaction(S);
    return {text: what + ' ' + seats, kind: c.kind, tension: Math.round(c.agreement.tension),
      due: L(rules.monthYear(c.ultimatum.due_at), rules.monthYear(c.ultimatum.due_at, 'gen')),
      target: target ? L(target.name[0], target.name[1]) : L('the disputed reform', 'sporną reformę'),
      partner_acc: partyForm(c.partner, 'acc'), partner_dat: partyForm(c.partner, 'dat'),
      stop_cost: L(FACTION_DISPLEASED[stopFaction][0], FACTION_DISPLEASED[stopFaction][1]),
      break_gain: L(FACTION_PLEASED[breakFaction][0], FACTION_PLEASED[breakFaction][1])};
  }

  // The result of an answer in words.
  function crisisResult(Q, out) {
    const S = Q.S, who = capitalise1(partyWords(out.partner));
    const agreement = partnerAgreement(S, out.partner);
    const tension = agreement ? Math.round(agreement.tension) : 0;
    const still = agreement && agreement.ultimatum && agreement.ultimatum.status === 'open';
    const fell = out.fell ? L(' The cabinet has fallen; a new cabinet is being formed, and PPS can propose another coalition.',
      ' Rząd upadł; trwa tworzenie nowego rządu, a PPS może zaproponować inną koalicję.') : '';
    if (out.option === 'stop') return L(capitalise1(out.target.name[0]) + ' stops. The tension with ' + partyWords(out.partner) + ' is now ' + tension + ' of 100.',
      capitalise1(out.target.name[1]) + ' — wstrzymane. ' + (tension >= 60 ? 'Partner wciąż jest bliski zerwania.' : tension >= 30 ? 'Partner wciąż jest niezadowolony.' : 'Partner się uspokaja.')) +
      (out.voters ? ' ' + out.voters : '');
    if (out.option === 'persuade') return L('The talks calm the partner: the tension is now ' + tension + ' of 100.', 'Rozmowy uspokajają partnera.') +
      (still ? L(' It is not enough: the crisis goes on.', ' To jeszcze za mało: kryzys trwa.') : '');
    if (out.option === 'break') return L('Our ministers leave the cabinet, and PPS goes into opposition.', 'Nasi ministrowie odchodzą z rządu, a PPS przechodzi do opozycji.') + fell;
    return L(who + ' leaves the cabinet.', who + ' odchodzi z rządu.') + fell;
  }

  // ---- Z — 2.22 (K7A, P): the KPP leaves a cabinet of PPS when the relations break --------------------------------------------------------
  // Each month: the KPP that sits in a cabinet led by PPS, or backs it from outside, leaves it when its relation with us is below 40, or
  // 10 points below its level when it came in, if that was lower. The cabinet recounts its votes with the KPP against it, and falls at once
  // when it has more votes against than for; otherwise it governs on. The news of the month says what happened.
  function kppLeaveBelow(cabinet) {
    const entry = typeof cabinet.kpp_entry === 'number' ? cabinet.kpp_entry : KPP_LEAVE.below + KPP_LEAVE.margin;
    return Math.min(KPP_LEAVE.below, entry - KPP_LEAVE.margin);
  }
  function settleKppPartner(Q, t) {
    const S = Q.S, cabinet = S.cabinet;
    if (!cabinet || cabinet.status !== 'active' || cabinet.partner_ids.indexOf('pps') < 0) return null;
    const member = cabinet.partner_ids.indexOf('kpp') >= 0, backer = cabinet.supporter_ids.indexOf('kpp') >= 0;
    if (!member && !backer) return null;
    // Z — 2.22 (K7A, second part): the KPP also leaves after two refusals of its demands in a row (the cards of PolishSecurity, KPPG).
    const refused = (cabinet.kpp_refused || 0) >= KPP_LEAVE.refusals;
    if (!refused && relation(S, 'kpp') >= kppLeaveBelow(cabinet)) return null;
    leaveCabinet(Q, 'kpp', refused ? 'kpp_refusals' : 'kpp_relation');
    const fc = forecast(Q, cabinetAsOffer(S), cabinet.partner_ids.concat(cabinet.supporter_ids), ['kpp']);
    cabinet.support_seats = fc.yes;
    cabinet.majority = fc.majority;
    const falls = !fc.viable;
    if (falls) cabinetFalls(Q, 'lost_majority');
    else if (cabinet.dismissal_motion && cabinet.dismissal_motion.status === 'open') cabinet.dismissal_motion.status = 'void';
    S.history.reasons.push({t: t, kind: 'kpp_left_cabinet', cabinet_id: cabinet.id, member: member, fell: falls, refused: refused});
    const head = refused ? (member ? ['The communists recall their ministers after two refusals of ours in a row.', 'Komuniści odwołują swoich ministrów po dwóch naszych odmowach z rzędu.'] :
      ['The communists stop backing our cabinet after two refusals of ours in a row.', 'Komuniści przestają popierać nasz rząd po dwóch naszych odmowach z rzędu.']) :
      member ? ['The communists recall their ministers: our relations with them have broken down.', 'Komuniści odwołują swoich ministrów, bo nasze stosunki się załamały.'] :
        ['The communists stop backing our cabinet: our relations with them have broken down.', 'Komuniści przestają popierać nasz rząd, bo nasze stosunki się załamały.'];
    const tail = falls ? ['Without their votes the cabinet has more votes against than for, so it falls.', 'Bez ich głosów więcej posłów jest przeciw rządowi niż za nim, więc rząd upada.'] :
      ['The cabinet has enough votes without them and governs on.', 'Rząd ma dość głosów także bez nich i rządzi dalej.'];
    const security = globalThis.PolishSecurity;
    if (security && security.notice && (S.chapter_two || S.chapter_three)) security.notice(S, t, head[0] + ' ' + tail[0], head[1] + ' ' + tail[1]);
    return {member: member, fell: falls};
  }

  // ---- Leaving a cabinet, dismissal and fall (9.4, 7.1) ----------------------------------------------

  function cabinetAsOffer(S) {
    const cabinet = S.cabinet;
    return {by: cabinet.partner_ids.indexOf('pps') >= 0 ? 'pps' : 'npc', kind: 'cabinet', members: cabinet.partner_ids.slice(),
      supporters: cabinet.supporter_ids.slice(), programme: cabinet.programme, portfolios: cabinet.portfolios, minority_terms: [],
      lead_party: cabinet.party, configuration_id: cabinet.configuration_id, candidate_id: cabinet.pm};
  }

  // Z — 2.35: whether the cabinet would keep its majority after the parties `gone` leave it, with `extra` votes that come to a party that stays
  // (the MPs of the KPP after a merger); and the recount of its votes after such a merger. The arithmetic of leaveCabinet.
  function majorityWithout(Q, gone, extra) {
    const S = Q.S, offer = cabinetAsOffer(S), stays = id => gone.indexOf(id) < 0;
    offer.members = offer.members.filter(stays);
    offer.supporters = offer.supporters.filter(stays);
    return forecast(Q, offer, offer.members.concat(offer.supporters)).yes + (extra || 0) >= majorityRequired(S);
  }
  function recountCabinet(Q) {
    const S = Q.S, cabinet = S.cabinet, fc = forecast(Q, cabinetAsOffer(S), cabinet.partner_ids.concat(cabinet.supporter_ids));
    cabinet.support_seats = fc.yes;
    cabinet.majority = fc.majority;
    return cabinet.majority;
  }

  function cabinetFalls(Q, reason) {
    const S = Q.S, cabinet = S.cabinet;
    // Z — 2.46: the cabinet of the Centrolew after Piłsudski gave way in 1931 falls while he lives: the sanacja takes the power back.
    if (globalThis.PolishSecurity && globalThis.PolishSecurity.handoverFalls && globalThis.PolishSecurity.handoverFalls(Q, reason)) return;
    // Z — 2.46: the transitional cabinet of 1937 prepares the free election; the dissolved Sejm cannot dismiss it.
    if (cabinet && cabinet.transition && S.parliament.next_election && S.parliament.next_election.free) return;
    // Z — 1.50: on the path of Sanacja the cabinet of the camp of Piłsudski does not fall by the arithmetic of the Sejm; the President keeps it
    // (the event of the reappointment is a card of PolishSecurity).
    if (cabinet && cabinet.sanacja && rules.chapterNumber(S) >= 2) {
      S.history.reasons.push({t: Q.time, kind: 'sanacja_cabinet_kept', cabinet_id: cabinet.id, reason: reason});
      return;
    }
    // Z — 2.04 (decision 5A of 20 XII 2026): the cabinet of the victors of the nationalist coup governs until the end of the chapter.
    if (imposedCabinet(S) || revolutionCabinet(S)) {
      S.history.reasons.push({t: Q.time, kind: 'imposed_cabinet_kept', cabinet_id: cabinet.id, reason: reason});
      return;
    }
    cabinet.fell_at = Q.time;
    cabinet.fall_reason = reason;
    cabinet.status = 'caretaker';
    if (cabinet.dismissal_motion && cabinet.dismissal_motion.status === 'open') cabinet.dismissal_motion.status = 'void';
    openCrisis(Q, 'cabinet_fall', cabinet.id);
    S.history.reasons.push({t: Q.time, kind: 'cabinet_fell', cabinet_id: cabinet.id, reason: reason});
  }

  // Z — 2.31 (A): a cabinet resigns by its own decision after the general strike in defence of Gdańsk or Pomerania; so does the Military
  // Government, which cabinetFalls keeps in office, and the usual formation follows.
  function cabinetResigns(Q, reason) {
    const S = Q.S, cabinet = S.cabinet;
    if (imposedCabinet(S)) {
      S.history.reasons.push({t: Q.time, kind: 'imposed_cabinet_resigns', cabinet_id: cabinet.id, imposed: cabinet.imposed, reason: reason});
      cabinet.imposed = null;
      cabinet.sanacja = false;
    }
    cabinetFalls(Q, reason);
  }

  // 9.4: withdrawal of support → recount of the declared votes → a minority government (a replacement
  // agreement is the next formation) → the dismissal vote or the premier's resignation → formation.
  // Seats never disappear and no election follows. The premier resigns when his own party leaves.
  function leaveCabinet(Q, partyId, reason) {
    const S = Q.S, cabinet = S.cabinet, t = Q.time;
    for (const id of cabinet.agreement_ids) {
      const agreement = S.agreements[id];
      if (agreement && agreement.parties.indexOf(partyId) >= 0 && (agreement.status === 'active' || agreement.status === 'breached')) {
        endAgreement(agreement, 'withdrawn', t, partyId, reason);
      }
    }
    const member = cabinet.partner_ids.indexOf(partyId) >= 0;
    cabinet.partner_ids = cabinet.partner_ids.filter(id => id !== partyId);
    cabinet.supporter_ids = cabinet.supporter_ids.filter(id => id !== partyId);
    if (member) for (const key of PORTFOLIOS) if (cabinet.portfolios[key] === partyId) cabinet.portfolios[key] = 'expert';
    if (partyId === 'pps') cabinet.pps_mode = 'opposition';
    const fc = forecast(Q, cabinetAsOffer(S), cabinet.partner_ids.concat(cabinet.supporter_ids));
    cabinet.support_seats = fc.yes;
    cabinet.majority = fc.majority;
    S.history.reasons.push({t: t, kind: 'support_withdrawn', party: partyId, cabinet_id: cabinet.id, reason: reason, support_seats: fc.yes});
    if (partyId === cabinet.party) {
      cabinetFalls(Q, 'resignation');
      return {fell: true, motion: null, outcome: 'own_premier'};
    }
    // Z — 1.75 (the user's note of 10 XII 2026): after PPS itself leaves there is no motion to dismiss the cabinet; a cabinet without a
    // majority falls at once, a cabinet with one governs on (P). After the reform of the constructive vote a dismissal needs a successor,
    // so a cabinet without a majority governs on; on the path of Sanacja the President keeps the cabinet of the camp (cabinetFalls).
    if (partyId === 'pps') {
      const outcome = withdrawOutcomeKind(Q);
      if (outcome === 'right_breaks') S.politics.broad_over = {t: t, cabinet_id: cabinet.id, by: 'pps'};
      if (outcome === 'falls' || outcome === 'kept' || outcome === 'right_breaks') cabinetFalls(Q, 'lost_majority');
      const fell = cabinet.status !== 'active';
      S.history.reasons.push({t: t, kind: 'pps_withdrawal_outcome', cabinet_id: cabinet.id, outcome: fell ? 'falls' : outcome});
      return {fell: fell, motion: null, outcome: fell ? 'falls' : outcome};
    }
    cabinet.dismissal_motion = {id: 'motion-' + cabinet.id + '-t' + t + '-' + partyId, opened_at: t, after_withdrawal_of: partyId,
      status: 'open', pps_vote: null, ballot_id: null, successor: null};
    return {fell: false, motion: cabinet.dismissal_motion};
  }

  // A partner's withdrawal after an ultimatum; when PPS is bound to the cabinet it votes against the
  // motion at once, otherwise PPS answers the motion with a 0 T response.
  function withdrawAgreement(Q, agreement, partyId, reason) {
    const S = Q.S, cabinet = S.cabinet;
    const inCabinet = cabinet && agreement.cabinet_id === cabinet.id && cabinet.status === 'active' &&
      (cabinet.partner_ids.indexOf(partyId) >= 0 || cabinet.supporter_ids.indexOf(partyId) >= 0);
    if (!inCabinet) {
      endAgreement(agreement, 'withdrawn', Q.time, partyId, reason);
      return;
    }
    const left = leaveCabinet(Q, partyId, reason);
    if (left.motion && ppsBound(S)) decideDismissal(Q, 'bound');
  }

  // 17.16.3 (P, stage 8): from V 1923 Piast and the right present a competing land and cabinet compromise, evaluated
  // once for the new situation. The date never dismisses the sitting cabinet: the clubs of the offer must accept it
  // and it must be able to govern (8.6 forecast); then they leave the sitting cabinet's basis (9.4) and move its
  // dismissal, which the ordinary vote decides (7.1). PPS answers the motion as usual and may offer a better
  // alternative in the formation that follows a fall.
  // Z — 1.58 (decision 2A of 4 XII 2026): on the path L after the election of 1928 Piast and the right may present the same offer
  // every six months (a chance of one in five each time, P), but only against a cabinet without the ministers of PPS and of Piast
  // (Piast does not leave its own cabinet).
  const LEGAL_COMPETING_EVERY = 6, LEGAL_COMPETING_CHANCE = 0.2;
  const COMPETING_FIRST = 100;
  function legalCompetingDue(Q, t) {
    const S = Q.S, cabinet = S.cabinet;
    if (!cabinet || cabinet.status !== 'active' || formationPending(Q) || !legalOppositionClubs(Q).length) return false;
    if (cabinet.configuration_id === 'chjeno_piast' || ['zln', 'pps', 'psl_piast'].some(id => cabinet.partner_ids.indexOf(id) >= 0)) return false;
    const since = typeof cabinet.competing_checked_at === 'number' ? cabinet.competing_checked_at : (cabinet.formed_at || 0);
    return t - since >= LEGAL_COMPETING_EVERY;
  }
  function competingOffer(Q, configId, candidateId) {
    const S = Q.S, cabinet = S.cabinet, t = Q.time;
    const record = {t: t, configuration_id: configId, candidate_id: candidateId, status: null};
    if (!cabinet || cabinet.status !== 'active' || formationPending(Q)) { record.status = 'no_active_cabinet'; return record; }
    if (cabinet.configuration_id === configId) { record.status = 'already_governing'; return record; }
    if (cabinet.dismissal_motion && cabinet.dismissal_motion.status === 'open') { record.status = 'motion_open'; return record; }
    const offer = npcOffer(Q, configId, candidateId);
    if (!offer.members.every(m => seatsOf(S, m) > 0)) { record.status = 'members_missing'; return record; }
    const evaluations = evaluateOffer(Q, offer, {});
    const bound = cabinet.partner_ids.concat(cabinet.supporter_ids).filter(id => offer.members.indexOf(id) < 0);
    const fc = forecast(Q, offer, offer.members, bound);
    record.evaluations = evaluations.map(e => ({actor: e.actor, accept: e.accept, score: e.score}));
    record.forecast = {yes: fc.yes, no: fc.no, majority: fc.majority, viable: fc.viable};
    if (!evaluations.length || !evaluations.every(e => e.accept) || !fc.viable) { record.status = 'not_viable'; return record; }
    for (const member of offer.members) {
      if (S.cabinet.status === 'active' && (cabinet.partner_ids.indexOf(member) >= 0 || cabinet.supporter_ids.indexOf(member) >= 0)) {
        leaveCabinet(Q, member, 'competing_offer:' + configId);
      }
    }
    if (cabinet.status !== 'active') {
      record.status = 'cabinet_resigned';
      // Z — 1.92 (decision 6A): the cabinet fell when the coalition left it, so the formation is the card of the coalition too.
      if (S.cabinet_crisis && S.cabinet_crisis.status !== 'closed') {
        S.cabinet_crisis.coalition = {configuration_id: configId, movers: offer.members.slice(), fallen_pm: cabinet.pm || null, fallen_name: cabinet.pm_name || '',
          pps_vote: null, resigned: true};
      }
      return record;
    }
    if (!cabinet.dismissal_motion || cabinet.dismissal_motion.status !== 'open') {
      cabinet.dismissal_motion = {id: 'motion-' + cabinet.id + '-t' + t + '-' + configId, opened_at: t, after_withdrawal_of: null,
        status: 'open', pps_vote: null, ballot_id: null, successor: null};
    }
    cabinet.dismissal_motion.movers = offer.members.slice();
    cabinet.dismissal_motion.competing_offer = configId;
    S.history.reasons.push({t: t, kind: 'competing_offer', configuration_id: configId, cabinet_id: cabinet.id, motion_id: cabinet.dismissal_motion.id});
    record.status = 'motion';
    record.motion_id = cabinet.dismissal_motion.id;
    if (ppsBound(S)) decideDismissal(Q, 'bound');
    // Z — 1.89 (decision 10A of 13 XII 2026): when our vote cannot change the result, there is no card of the motion. The Sejm votes it at
    // the start of the next settlement, as a motion PPS left without an answer (1.82), so the course of the game stays the same; the
    // formation that follows says that the coalition has formed without us.
    else if (!ppsVoteDecides(Q)) cabinet.dismissal_motion.no_card = true;
    writeGovernmentMirrors(Q);
    return record;
  }

  // Stage 8: the demand of a military compromise is shown while a military case is open (16.7).
  function militaryCaseOpen(Q) {
    const S = Q.S;
    return !!(S && S.politics && S.politics.cases && Object.keys(S.politics.cases).some(id => S.politics.cases[id].kind === 'military' &&
      S.politics.cases[id].status === 'open'));
  }

  // 17.16.8 (P, stage 8; the M02 runs): in XII 1923 ten test MPs of Piast withdraw their support from a cabinet with
  // the right. When its remaining declared support has no majority, the motion against it carries and it falls (7.1);
  // otherwise it survives. Their declaration stays inside the club (piastDissidents).
  function piastSplit(Q, seats) {
    const S = Q.S, cabinet = S.cabinet, t = Q.time;
    const record = {t: t, seats: seats, status: null, restored_at: null};
    if (!cabinet || cabinet.status !== 'active' || formationPending(Q)) { record.status = 'no_active_cabinet'; return record; }
    const bound = cabinet.partner_ids.concat(cabinet.supporter_ids);
    if (bound.indexOf('psl_piast') < 0 || bound.indexOf('zln') < 0) { record.status = 'no_right_cabinet'; return record; }
    record.status = 'split';
    const remaining = seatsOfList(S, bound) - seats;
    record.remaining_support = remaining;
    cabinet.support_seats = remaining;
    cabinet.majority = remaining >= majorityRequired(S);
    S.history.reasons.push({t: t, kind: 'support_withdrawn', party: 'psl_piast', seats: seats, cabinet_id: cabinet.id, reason: 'piast_split_1923', support_seats: remaining});
    if (remaining <= S.parliament.clubs.reduce((n, club) => n + club.seats, 0) - remaining) {
      record.cabinet_fell = cabinet.id;
      cabinetFalls(Q, 'lost_majority');
    }
    writeGovernmentMirrors(Q);
    return record;
  }

  // Decision 5A of stage 8: the profile pilsudski_aligned (10.4.3, A10) belongs to a cabinet whose premier is
  // Piłsudski's candidate (Śliwiński, 8.7) or Piłsudski himself; it is a minority cabinet when its own parties have
  // no majority — a cabinet of experts always is.
  const PILSUDSKI_ALIGNED = Object.freeze(['sliwinski', 'pilsudski']);
  function pilsudskiAligned(S) {
    const cabinet = S.cabinet;
    return !!cabinet && cabinet.status === 'active' && PILSUDSKI_ALIGNED.indexOf(cabinet.pm) >= 0 &&
      seatsOfList(S, cabinet.partner_ids) < majorityRequired(S);
  }

  // The support agreement that binds PPS to the cabinet it supports from outside (8.8, 9.1).
  function ppsSupportAgreement(S) {
    const cabinet = S.cabinet;
    if (!cabinet || cabinet.supporter_ids.indexOf('pps') < 0) return null;
    return cabinet.agreement_ids.map(id => S.agreements[id]).filter(a => a && a.parties.indexOf('pps') >= 0 &&
      (a.status === 'active' || a.status === 'breached'))[0] || null;
  }

  function ppsBound(S) {
    const cabinet = S.cabinet;
    return !!cabinet && (cabinet.partner_ids.indexOf('pps') >= 0 || cabinet.supporter_ids.indexOf('pps') >= 0);
  }

  // The constructive vote of 7.1 exists only after the reform of 7.6. The record of the law in force is
  // Q.polish_presidency.constitution.reforms; S.parliament.constructive_vonc is only its adapter (7.6).
  function constructiveVoteRequired(S, Q) {
    const reforms = Q && Q.polish_presidency && Q.polish_presidency.constitution && Q.polish_presidency.constitution.reforms;
    return !!(reforms && reforms.constructive_vonc) || !!S.parliament.constructive_vonc;
  }

  function dismissalSupportStatus(Q) {
    const S = Q.S, motion = S.cabinet && S.cabinet.dismissal_motion;
    if (!motion || motion.status !== 'open') return {available: false, reason: L('No motion to dismiss the cabinet is open.', 'Nie ma otwartego wniosku o odwołanie gabinetu.')};
    if (ppsBound(S)) return {available: false, reason: L('PPS is bound to this cabinet by its agreement.', 'PPS jest związana z tym gabinetem porozumieniem.')};
    if (constructiveVoteRequired(S, Q) && !motion.successor) {
      return {available: false, reason: L('After the constructive-vote reform a dismissal needs an agreed successor with 223 votes.',
        'Po reformie konstruktywnego wotum odwołanie wymaga uzgodnionego następcy z 223 głosami.')};
    }
    return {available: true, reason: ''};
  }

  // The dismissal vote (7.1; art. 58): the parties bound to the cabinet vote against; the other clubs
  // by their view of its programme (decision 7): below 40 for the dismissal, otherwise they abstain;
  // KPP and "Inne" abstain; PPS votes as decided. All clubs attend.
  function dismissalBallot(Q, ppsVote) {
    const S = Q.S, cabinet = S.cabinet, motion = cabinet.dismissal_motion;
    const bound = cabinet.partner_ids.concat(cabinet.supporter_ids);
    const offer = cabinetAsOffer(S);
    const clubVotes = {};
    let yes = 0, no = 0, abstain = 0;
    for (const club of S.parliament.clubs) {
      let vote;
      if (club.id === 'pps') vote = ppsVote;
      else if (bound.indexOf(club.id) >= 0) vote = 'no';
      else if ((motion.movers || []).indexOf(club.id) >= 0) vote = 'yes';
      // Z — 1.28: a club whose patience with this cabinet has run out votes for its dismissal.
      else if (oppositionClubs(S).indexOf(club.id) >= 0) vote = 'yes';
      else if (club.id === 'kpp' || !ACTOR_PROFILES[club.id]) vote = 'abstain';
      else vote = programmeStance(S, club.id, offer) < VOTE_AGAINST_BELOW ? 'yes' : 'abstain';
      const dissidents = club.id === 'psl_piast' && vote === 'no' && cabinet.partner_ids.concat(cabinet.supporter_ids).indexOf('zln') >= 0 ? piastDissidents(S) : 0;
      clubVotes[club.id] = {vote: vote, seats: club.seats - dissidents};
      if (dissidents) clubVotes.psl_piast_dissidents = {vote: 'yes', seats: dissidents};
      if (vote === 'yes') yes += club.seats; else if (vote === 'no') no += club.seats - dissidents; else abstain += club.seats;
      yes += dissidents;
    }
    const total = S.parliament.clubs.reduce((n, club) => n + club.seats, 0);
    return institutions.resolveBallot('cabinet_dismissal', {id: 'ballot-' + motion.id, issue_id: motion.id, yes: yes, no: no,
      abstain: abstain, present: total, eligible: total, club_votes: clubVotes});
  }

  // choice: 'support' | 'refuse' (PPS abstains) | 'bound' (PPS votes against) | 'unanswered' (abstains).
  // Z — 1.82 (the user's decision A of 12 XII 2026): a dismissal motion that PPS left without an answer is voted at the start of the next
  // settlement, before the cabinet's review of the month and its new bills, so that ignoring the card ends as answering it does (an
  // answered motion is voted at once, during the month). Before 1.82 the vote came after the review, and a cabinet that was falling
  // could still pass its law in its last settlement: the cabinet of experts of 1923 passed the currency reform when PPS in opposition
  // did not answer, and the złoty came in XI 1923 instead of IV 1924. Returns the ballot, or null when no such motion is open.
  function voteUnansweredMotion(Q, t) {
    const S = Q.S, cabinet = S && S.cabinet, motion = cabinet && cabinet.dismissal_motion;
    if (!motion || motion.status !== 'open' || !(motion.opened_at < t)) return null;
    const ballot = decideDismissal(Q, 'unanswered');
    if (motion.by_opposition) cabinet.opposition_vote = {t: t, result: ballot.result, yes: ballot.yes, no: ballot.no};
    return ballot;
  }

  // Z — 1.89 (10A): whether the vote of PPS (for the motion or abstaining) changes the result of an open dismissal motion.
  function ppsVoteDecides(Q) {
    return dismissalBallot(Q, 'yes').result !== dismissalBallot(Q, 'abstain').result;
  }

  function decideDismissal(Q, choice) {
    const S = Q.S, cabinet = S.cabinet, motion = cabinet && cabinet.dismissal_motion;
    if (!motion || motion.status !== 'open') throw new Error('decideDismissal: no open motion');
    if (choice === 'support' && !dismissalSupportStatus(Q).available) throw new Error('decideDismissal: ' + dismissalSupportStatus(Q).reason);
    const vote = ppsBound(S) ? 'no' : (choice === 'support' ? 'yes' : 'abstain');
    motion.pps_vote = vote;
    motion.answer = choice;
    const ballot = dismissalBallot(Q, vote);
    S.ballots.push(ballot);
    motion.ballot_id = ballot.id;
    motion.decided_at = Q.time;
    motion.status = ballot.result === 'passed' ? 'passed' : 'failed';
    S.history.reasons.push({t: Q.time, kind: 'dismissal_vote', motion_id: motion.id, result: ballot.result, yes: ballot.yes,
      no: ballot.no, abstain: ballot.abstain});
    // Z — 1.58: the result of an answered motion of the opposition, as for an unanswered one (the line of the next month).
    if (motion.by_opposition && choice !== 'unanswered') cabinet.opposition_vote = {t: Q.time, result: ballot.result, yes: ballot.yes, no: ballot.no};
    if (ballot.result === 'passed') {
      cabinetFalls(Q, 'dismissal');
      // Z — 1.89 (10A): the coalition that brought the cabinet down without our votes, for the formation card that follows. Z — 1.92 (the
      // user's decision 6A of 13 XII 2026): whenever it brings the cabinet down, also when PPS voted against (in the cabinet or tolerating
      // it) or its votes decided the result.
      if (motion.competing_offer && cabinet.status === 'caretaker' && S.cabinet_crisis) {
        S.cabinet_crisis.coalition = {configuration_id: motion.competing_offer, movers: (motion.movers || []).slice(), fallen_pm: cabinet.pm || null,
          fallen_name: cabinet.pm_name || '', pps_vote: motion.no_card ? null : vote};
      }
      // Z — 1.58: in a later chapter the clubs of a competing compromise that brought the cabinet down are asked first in the formation.
      if (motion.competing_offer && laterChapter(S) && S.cabinet_crisis) S.cabinet_crisis.competing = motion.competing_offer;
    }
    return ballot;
  }

  // ---- The government-support card (7.6; 9.8, M11) -----------------------------------------------------

  function ppsStance(S) {
    const cabinet = S.cabinet;
    if (!cabinet || cabinet.status !== 'active') return 'none';
    if (cabinet.partner_ids.indexOf('pps') >= 0) return 'member';
    if (cabinet.supporter_ids.indexOf('pps') >= 0) return 'supporter';
    return 'opposition';
  }

  // The agreements between PPS and the cabinet: its own programme and support promises.
  function ppsAgreements(S) {
    const cabinet = S.cabinet;
    return (cabinet ? cabinet.agreement_ids : []).filter(id => {
      const agreement = S.agreements[id];
      return agreement && agreement.parties.indexOf('pps') >= 0 && (agreement.status === 'active' || agreement.status === 'breached');
    });
  }

  // The open 0 T case: a partner's warning or ultimatum, or a motion PPS may support from opposition.
  function responseCase(Q) {
    const S = Q.S;
    if (!S || S.chapter.status === 'ended' || !S.cabinet) return null;
    for (const id of ppsAgreements(S)) {
      const response = S.agreements[id].response;
      if (response && !response.used) return {kind: response.kind, agreement_id: id, by: response.by, case_id: response.case_id};
    }
    const motion = S.cabinet.dismissal_motion;
    if (motion && motion.status === 'open' && !ppsBound(S) && motion.after_withdrawal_of !== 'pps' && !motion.no_card) {
      return {kind: 'motion', motion_id: motion.id, by: motion.after_withdrawal_of || (motion.movers || [])[0] || null, case_id: motion.id,
        competing: motion.competing_offer || null};
    }
    return null;
  }

  // Z — 0.56: while PPS sits in the cabinet or supports it, the card comes back half a year after the formation of the cabinet
  // or after its last ordinary use, and at once when the cabinet acts against PPS (supportProvocation). Z — 0.64 (decisions
  // 1A–3A of 7 X 2026): two cards share this rhythm — "Support for the Government" (Parliament deck) while PPS tolerates the
  // cabinet from outside, and "Coalition Affairs" (Government deck) while PPS sits in it.
  function relationCardDue(Q, stance) {
    const S = Q.S;
    if (!S || S.chapter.status === 'ended' || formationPending(Q)) return false;
    if (ppsStance(S) !== stance) return false;
    return !!supportProvocation(Q) || supportReviewDue(Q);
  }

  // Z — 1.58 (decision 2A): the opposition's motion against a cabinet without PPS in a later chapter waits for the answer of PPS on this
  // card, with the two options of chapter I after a withdrawal: to support the motion, or to stay out of bringing the cabinet down.
  function outsiderMotionOpen(Q) {
    const S = Q.S, m = S && S.cabinet && S.cabinet.dismissal_motion;
    if (!m || m.status !== 'open' || m.answer || m.no_card || !(m.outsider || (laterChapter(S) && m.competing_offer))) return false;
    return ppsStance(S) === 'opposition' && S.chapter.status !== 'ended' && !formationPending(Q) && !sanacjaCabinet(S);
  }
  // Z — 1.90 (decision 2A of 13 XII 2026): once PPS keeps its toleration at the end of its term, the toleration has no term.
  function tolerationOpenEnded(S) {
    return !!S && !!S.cabinet && ppsAgreements(S).some(id => {
      const a = S.agreements[id];
      return a && a.status === 'active' && a.term && a.term.open_ended;
    });
  }
  // Z — 1.91 (decision 5A of 13 XII 2026, the user's note that the card „niewiadomo skąd się bierze i do czego prowadzi”): while PPS
  // tolerates the cabinet the card „Poparcie dla rządu” comes only when the cabinet has acted against us (supportProvocation) and says
  // what it did; there is no review after half a year, and a toleration without a term no longer keeps the card in the deck. As on the
  // card „Spory w koalicji”, the open dispute over the army brings the card too, because it is the only way for a tolerating PPS to ask
  // for a compromise with Piłsudski (P): for two months, half a year after the formation of the cabinet or after our last decision about
  // it, and again every half year while the dispute stays open (armyOccasion), so that an unused card does not lie in the deck.
  function supportCardCause(Q) {
    const S = Q.S;
    if (outsiderMotionOpen(Q)) return 'motion';
    if (!S || !S.cabinet || S.chapter.status === 'ended' || formationPending(Q) || sanacjaCabinet(S)) return '';
    if (ppsStance(S) !== 'supporter') return '';
    if (supportProvocation(Q)) return 'provocation';
    return armyOccasion(Q) ? 'army' : '';
  }
  function armyOccasion(Q) {
    const S = Q.S, cabinet = S.cabinet;
    if (!cabinet || !militaryCaseOpen(Q)) return false;
    const base = typeof cabinet.support_reviewed_at === 'number' ? cabinet.support_reviewed_at : (cabinet.formed_at || 0);
    const since = Q.time - base;
    return since >= SUPPORT_COOLDOWN_MONTHS && since % SUPPORT_COOLDOWN_MONTHS < PROVOCATION_MONTHS;
  }
  function supportCardAvailable(Q) {
    return !!supportCardCause(Q);
  }

  // Z — Koalicja (the card „Spory w koalicji”, approved on 7 XI 2026; like „Coalition Affairs” of the original): it comes only when a
  // partner of the cabinet feels tension, or the cabinet acted against PPS, or a dispute about the army waits for a compromise.
  function coalitionCardAvailable(Q) {
    if (!relationCardDue(Q, 'member') || sanacjaCabinet(Q.S)) return false;
    return !!supportProvocation(Q) || cabinetAgreementsUnderTension(Q.S).length > 0 ||
      (militaryCaseOpen(Q) && Q.S.cabinet.portfolios.reichswehr !== 'pps');
  }

  // Z — 0.64 (decision 1A, P; modelled on the "Coalition Affairs" card of the original): PPS gives way to its coalition
  // partners. The tension of every agreement of this cabinet falls by 20 (a warning comes at 40, an ultimatum at 60); the
  // Left of PPS dislikes it (+5 dissent). It is an ordinary use of the coalition card: 1 T and the six-month renewal.
  const CONCESSION_TENSION = 20;
  const CONCESSION_LEFT_DISSENT = 5;

  // Z — Koalicja: every agreement of the sitting cabinet (also of a cabinet another party leads, and of the clubs that support it).
  function cabinetAgreementsUnderTension(S) {
    return (S.cabinet ? S.cabinet.agreement_ids : []).map(id => S.agreements[id])
      .filter(a => a && (a.status === 'active' || a.status === 'breached') && a.tension > 0);
  }

  function concessionStatus(Q) {
    const S = Q.S;
    if (ppsStance(S) !== 'member') return {available: false, reason: L('PPS is not in the cabinet.', 'PPS nie jest w gabinecie.')};
    if ((Q.month_actions || 0) >= 1) return {available: false, reason: L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.')};
    if (!cabinetAgreementsUnderTension(S).length) {
      return {available: false, reason: L('There is no tension in our coalition agreements.', 'Nasi koalicjanci nie mają do nas pretensji.')};
    }
    return {available: true, reason: ''};
  }

  function coalitionConcession(Q) {
    const S = Q.S, status = concessionStatus(Q);
    if (!status.available) throw new Error('coalitionConcession: ' + status.reason);
    const agreements = cabinetAgreementsUnderTension(S);
    commitSupport(Q, 'ordinary', 'concession');
    for (const agreement of agreements) {
      const before = agreement.tension;
      agreement.tension = Math.max(0, agreement.tension - CONCESSION_TENSION);
      agreement.history.push({t: Q.time, kind: 'tension', delta: agreement.tension - before, tension: agreement.tension, reason: 'coalition_concession'});
    }
    const causeId = 'coalition_concession:' + S.cabinet.id + ':t' + Q.time;
    // Z — Koalicja (decision 6A with the user's note): the Left of PPS dislikes giving way to the centre and the right, the Centre
    // of PPS giving way in a coalition of the left.
    factionReaction(Q, concessionFaction(S), {dissent: CONCESSION_LEFT_DISSENT}, {id: causeId, kind: 'coalition_concession', reverse: null});
    S.history.reasons.push({t: Q.time, kind: 'coalition_concession', cabinet_id: S.cabinet.id, agreements: agreements.map(a => a.id)});
    return {agreements: agreements.map(a => ({id: a.id, partner: a.parties.filter(p => p !== 'pps')[0], tension: a.tension}))};
  }

  // The coalition partners and the tension of their agreements, for the coalition card.
  // Z — Koalicja: the tension of each partner of the cabinet, with the reforms it rejects, and the promises to the minority clubs with
  // their state — the one place where the player sees the agreements.
  function coalitionTensionText(Q) {
    const S = Q.S, t = Q.time;
    const parts = [];
    const seen = [];
    for (const id of S.cabinet ? S.cabinet.agreement_ids : []) {
      const a = S.agreements[id];
      if (!a || (a.status !== 'active' && a.status !== 'breached')) continue;
      for (const party of a.parties.filter(p => p !== 'pps' && ACTOR_PROFILES[p] && seen.indexOf(p) < 0)) {
        if (S.cabinet.partner_ids.indexOf(party) < 0 && S.cabinet.supporter_ids.indexOf(party) < 0) continue;
        seen.push(party);
        const reasons = [];
        for (const h of a.history) {
          if (h.kind === 'reform_objection' && h.by === party && h.target) {
            const name = L(h.target.name[0], h.target.name[1]);
            if (reasons.indexOf(name) < 0) reasons.push(name);
          }
        }
        parts.push(capitalise1(partyWords(party)) + ' ' + Math.round(a.tension) + (reasons.length ? L(' (resents: ', ' (ma nam za złe: ') + reasons.join(', ') + ')' : ''));
      }
    }
    let text = parts.length ? L('Tension in the coalition: ', 'Napięcie w koalicji: ') + parts.join(', ') +
      L('. At 60 a partner threatens to leave the cabinet.', '. Gdy napięcie dojdzie do 60, partner zagrozi wyjściem z rządu.') : '';
    const promises = [];
    for (const id of S.cabinet ? S.cabinet.agreement_ids : []) {
      const a = S.agreements[id];
      if (!a || (a.status !== 'active' && a.status !== 'breached')) continue;
      const club = a.parties.filter(p => SEGMENTS.indexOf(p) >= 0)[0];
      if (!club) continue;
      for (const o of a.obligations) {
        if (o.topic === 'legal_equality') {
          promises.push(L(CLUB_TO[club][0] + ': equality before the law — ' + (o.status === 'breached' ? 'broken' : 'kept'),
            CLUB_TO[club][1] + ': równość wobec prawa — ' + (o.status === 'breached' ? 'złamana' : 'dotrzymana')));
        } else if (o.due_at !== null && o.due_at !== undefined) {
          const what = o.topic === 'territorial_autonomy' ? L('self-government in the east', 'samorząd na wschodzie') :
            L('schools in their own language or bilingual ones', 'szkoły w ich języku albo dwujęzyczne');
          const state = o.status === 'fulfilled' ? L('kept', 'spełniona') : o.due_at < t ? L('overdue', 'po terminie') : L('under way', 'w toku');
          promises.push(L(CLUB_TO[club][0] + ': ' + what + ' by the start of ' + rules.monthYear(o.due_at) + ' — ' + state,
            CLUB_TO[club][1] + ': ' + what + ' do początku ' + rules.monthYear(o.due_at, 'gen') + ' — ' + state));
        }
      }
    }
    if (promises.length) text += (text ? ' ' : '') + L('Our promises: ', 'Nasze obietnice: ') + promises.join('; ') + '.';
    return text;
  }

  // Z — Koalicja: talks with all the partners for 2 R lower the tension of each agreement by 10 (an ordinary use of the card).
  const COALITION_TALKS_COST = 2, COALITION_TALKS_TENSION = 10;
  function talksStatus(Q) {
    const S = Q.S;
    if (ppsStance(S) !== 'member') return {available: false, reason: L('PPS is not in the cabinet.', 'PPS nie jest w gabinecie.')};
    if ((Q.month_actions || 0) >= 1) return {available: false, reason: L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.')};
    if (!cabinetAgreementsUnderTension(S).length) return {available: false, reason: L('There is no tension in our coalition.', 'W naszej koalicji nie ma sporów.')};
    if ((S.party_orgs.cash || 0) < COALITION_TALKS_COST) return {available: false, reason: L('Needs 2 resources.', 'Wymaga 2 jednostek środków.')};
    return {available: true, reason: ''};
  }

  function coalitionTalks(Q) {
    const S = Q.S, status = talksStatus(Q);
    if (!status.available) throw new Error('coalitionTalks: ' + status.reason);
    const agreements = cabinetAgreementsUnderTension(S);
    commitSupport(Q, 'ordinary', 'talks');
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - COALITION_TALKS_COST);
    for (const agreement of agreements) {
      const before = agreement.tension;
      agreement.tension = Math.max(0, agreement.tension - COALITION_TALKS_TENSION);
      agreement.history.push({t: Q.time, kind: 'tension', delta: agreement.tension - before, tension: agreement.tension, reason: 'coalition_talks'});
    }
    S.history.reasons.push({t: Q.time, kind: 'coalition_talks', cabinet_id: S.cabinet.id, agreements: agreements.map(a => a.id)});
    return {agreements: agreements.map(a => a.id)};
  }

  function supportReviewDue(Q) {
    const S = Q.S, cabinet = S.cabinet;
    return rules.cooldownRemaining(Q, 'support.' + cabinet.id) === 0 && Q.time - (cabinet.formed_at || 0) >= SUPPORT_COOLDOWN_MONTHS;
  }

  // The latest act of this cabinet against PPS in the last two months that no ordinary use of the card has answered yet:
  // a package with an instrument PPS opposes, or a breach of an agreement with PPS for which PPS does not answer.
  function supportProvocation(Q) {
    const S = Q.S, cabinet = S.cabinet, t = Q.time;
    if (!cabinet) return null;
    const seen = typeof cabinet.support_reviewed_at === 'number' ? cabinet.support_reviewed_at : -Infinity;
    const fresh = at => typeof at === 'number' && at > seen && t - at < PROVOCATION_MONTHS;
    const E = S.economy || {};
    const packages = (E.packages || []).concat(E.pending_package ? [E.pending_package] : []);
    for (const pkg of packages.slice().reverse()) {
      if (pkg.cabinet_id !== cabinet.id || !fresh(pkg.proposed_at)) continue;
      const opposed = (pkg.instruments || []).filter(kind => PROVOKING_INSTRUMENTS[kind]);
      if (opposed.length) return {kind: 'package', t: pkg.proposed_at, id: pkg.id, instruments: opposed};
    }
    for (const id of ppsAgreements(S)) {
      const agreement = S.agreements[id];
      for (const o of agreement.obligations || []) {
        if (o.status === 'breached' && fresh(o.breached_at) && !ppsResponsible(S, agreement, o)) return {kind: 'breach', t: o.breached_at, id: o.id};
      }
    }
    // Z — 1.91 (decisions 5a and 5b of 13 XII 2026, the user's „możemy też coś wymyślić”): the police of this cabinet repress a strike of
    // our unions or the cabinet militarises the railways against it (polish_unions.authoritiesAfterRefusal), or the clubs of the cabinet
    // vote down a bill of our initiative.
    const records = S.strikes && S.strikes.records ? Object.keys(S.strikes.records).sort().map(id => S.strikes.records[id]) : [];
    const since = at => typeof at === 'number' && at >= (cabinet.formed_at || 0) && fresh(at);
    for (const rec of records.slice().reverse()) {
      if (rec.rail_militarized && since(rec.rail_militarized.since)) return {kind: 'railways', t: rec.rail_militarized.since, id: rec.id};
      if (rec.repression && since(rec.repression.since)) return {kind: 'police', t: rec.repression.since, id: rec.id};
    }
    const ownClubs = unique(cabinet.partner_ids.concat(cabinet.supporter_ids)).filter(id => id !== 'pps');
    for (const bill of ((S.parliament && S.parliament.laws) || []).slice().reverse()) {
      if (bill.sponsor !== 'pps' || !bill.initiative || bill.status !== 'rejected' || bill.cabinet_id !== cabinet.id || !fresh(bill.closed_at)) continue;
      const ballotId = bill.ballot_ids[bill.ballot_ids.length - 1];
      const ballot = (S.ballots || []).filter(b => b.id === ballotId)[0];
      const votes = ballot ? ballot.club_votes || {} : {};
      const against = ownClubs.filter(id => votes[id] && votes[id].vote === 'no');
      if (against.length) return {kind: 'bill', t: bill.closed_at, id: bill.id, law_id: bill.initiative.id, clubs: against};
    }
    return null;
  }

  // Why the card is in the deck now, for its first page. Z — 1.91 (decision 5A of 13 XII 2026): for a toleration the card says in two
  // sentences what the cabinet did against us and whether it needs our votes (supportLeverageText).
  const joinAnd = names => names.length < 2 ? (names[0] || '') : names.slice(0, -1).join(', ') + L(' and ', ' i ') + names[names.length - 1];
  function supportReason(Q) {
    const p = supportProvocation(Q);
    if (p && p.kind === 'package') {
      return L('The cabinet has proposed a package with ' + joinAnd(p.instruments.map(k => PROVOKING_INSTRUMENTS[k][0])) + ', which hits our voters.',
        'Rząd zgłosił pakiet, który przewiduje ' + joinAnd(p.instruments.map(k => PROVOKING_INSTRUMENTS[k][1])) + ', a to uderza w naszych wyborców.');
    }
    if (p && p.kind === 'police') {
      return L('The cabinet has sent the police against the strike of our unions.', 'Rząd wysłał policję przeciw strajkowi naszych związków.');
    }
    if (p && p.kind === 'railways') {
      return L('The cabinet has militarised the railways to break the strike of the railwaymen.', 'Rząd zmilitaryzował kolej, żeby złamać strajk kolejarzy.');
    }
    if (p && p.kind === 'bill') {
      const proj = globalThis.PolishProjects, law = proj && proj.initiativeTitle ? proj.initiativeTitle(p.law_id) : '';
      return L('The Sejm rejected our bill' + (law ? ' “' + law + '”' : '') + ' because the deputies of the parties of the cabinet voted against it: ' + plainParties(p.clubs) + '.',
        'Sejm odrzucił naszą ustawę' + (law ? ' „' + law + '”' : '') + ', bo przeciw niej głosowali posłowie partii rządu: ' + plainParties(p.clubs) + '.');
    }
    if (p) {
      const o = brokenObligation(Q.S, p.id);
      return o && PROMISE_NAMES[o.topic] ? L('The cabinet has not kept its promise from our agreement: ' + promiseName(o) + '.',
        'Rząd nie dotrzymał obietnicy z naszej umowy: ' + promiseName(o) + '.') :
        L('The cabinet has broken an obligation of our agreement.', 'Rząd nie dotrzymał zobowiązania z naszej umowy.');
    }
    // Z — 1.91: a toleration has the card for an act of the cabinet against us or for the dispute over the army, and the motion of the
    // opposition explains itself. The card of a coalition with PPS keeps the general sentence.
    if (ppsStance(Q.S) === 'supporter' && militaryCaseOpen(Q)) {
      const cases = Q.S.politics.cases, breach = Object.keys(cases).some(id => cases[id].kind === 'military' && cases[id].status === 'open' && /^military_breach:/.test(id));
      return breach ? L('The agreement with Piłsudski has been broken, and the dispute over the command of the army is open again.',
        'Porozumienie z Piłsudskim zostało zerwane, więc spór o kierownictwo wojska znów jest otwarty.') :
        L('The dispute over the organisation of the supreme military authorities, over which Piłsudski left the army, is still unresolved.',
          'Spór o organizację naczelnych władz wojskowych, przez który Piłsudski odszedł z wojska, wciąż nie jest rozstrzygnięty.');
    }
    if (ppsStance(Q.S) !== 'member') return '';
    return L('For half a year we have not talked with our coalition partners about the disputes in the cabinet.',
      'Od pół roku nie rozmawialiśmy z koalicjantami o sporach w rządzie.');
  }
  // The obligation of an agreement with PPS that the cabinet has broken (supportProvocation names its id).
  function brokenObligation(S, obligationId) {
    for (const id of ppsAgreements(S)) {
      const o = (S.agreements[id].obligations || []).filter(x => x.id === obligationId)[0];
      if (o) return o;
    }
    return null;
  }
  // Z — 1.91 (decision 5A): the second sentence of the card of a toleration — whether the cabinet needs our votes, which decides whether
  // our condition is a threat or a request.
  function supportLeverageText(Q) {
    const S = Q.S;
    if (!S || !S.cabinet || ppsStance(S) !== 'supporter') return '';
    if (conditionThreat(Q)) return L('We tolerate this cabinet from outside, and without our votes it has no majority in the Sejm.',
      'Tolerujemy ten rząd z zewnątrz, a bez naszych głosów nie ma on większości w Sejmie.');
    if (majorityWithoutPPS(S)) return L('We tolerate this cabinet from outside, but it has a majority without our votes as well.',
      'Tolerujemy ten rząd z zewnątrz, ale ma on większość także bez naszych głosów.');
    return L('We tolerate this cabinet from outside, but after we backed down once it no longer takes our threats seriously.',
      'Tolerujemy ten rząd z zewnątrz, ale odkąd raz się wycofaliśmy, nie traktuje on poważnie naszych gróźb.');
  }

  // Who answers a PPS demand: the parties of the cabinet and its supporters other than PPS, and a
  // non-party premier (8.3, M02: the premier evaluates the offer).
  function demandEvaluators(S) {
    const cabinet = S.cabinet;
    const ids = cabinet.partner_ids.concat(cabinet.supporter_ids).filter(id => id !== 'pps' && profileOf(id));
    if (!cabinet.party && profileOf(cabinet.pm) && ids.indexOf(cabinet.pm) < 0) ids.push(cabinet.pm);
    return ids;
  }

  // Z — 1.33: a reform PPS demands is decided by the government itself — its premier (his party, or himself as a non-party
  // premier) and the holder of the portfolio that carries it out — not by every club that supports the cabinet.
  function reformEvaluators(S, postulate) {
    const cabinet = S.cabinet, ids = [];
    if (cabinet.party && cabinet.party !== 'pps' && profileOf(cabinet.party)) ids.push(cabinet.party);
    else if (!cabinet.party && profileOf(cabinet.pm)) ids.push(cabinet.pm);
    const holder = postulate && postulate.portfolio ? cabinet.portfolios[postulate.portfolio] : null;
    if (holder && holder !== 'expert' && holder !== 'pps' && profileOf(holder) && ids.indexOf(holder) < 0) ids.push(holder);
    return ids;
  }

  // 16.7 (stage 8): the executor of a compromise with Piłsudski is the cabinet's premier (his party, or himself as a
  // non-party premier) and the holder of Military Affairs; they, not every supporter, answer that demand.
  function executorEvaluators(S) {
    const cabinet = S.cabinet, ids = [];
    if (cabinet.party && cabinet.party !== 'pps' && profileOf(cabinet.party)) ids.push(cabinet.party);
    else if (!cabinet.party && profileOf(cabinet.pm)) ids.push(cabinet.pm);
    const holder = cabinet.portfolios.reichswehr;
    if (holder && holder !== 'expert' && holder !== 'pps' && profileOf(holder) && ids.indexOf(holder) < 0) ids.push(holder);
    return ids;
  }

  function demandOffer(S, postulate) {
    const offer = cabinetAsOffer(S);
    offer.by = 'pps';
    offer.kind = 'support_demand';
    offer.programme = Object.assign({}, S.cabinet.programme, postulate.programme);
    offer.postulate_id = postulate.id;
    return offer;
  }

  // How much the cabinet needs PPS (M11): 0 when it keeps a majority without PPS; otherwise the need
  // of 8.3 from the evaluator's best alternative.
  // Z — 1.68 (decision 1A of 5 XII 2026, the user's note „nie wiem, jakie warunki możemy stawiać rządowi, który ma większość też bez
  // nas”): the cabinet has a majority without the votes of PPS, so it does not need us and a threat to end our support or to leave the
  // cabinet means nothing (governmentNeed counts no need; a threat would only cost relations against a plain request).
  function majorityWithoutPPS(S) {
    const cabinet = S.cabinet;
    if (!cabinet) return false;
    return seatsOfList(S, cabinet.partner_ids.concat(cabinet.supporter_ids).filter(id => id !== 'pps')) >= majorityRequired(S);
  }
  function governmentNeed(Q, actorId, offer) {
    const S = Q.S;
    if (majorityWithoutPPS(S)) return 0;
    return needFor(ACTOR_PROFILES[actorId] ? bestAlternativeScore(Q, actorId, offer, {reason: 'support'}) : 0, 0);
  }

  function postulateStatus(Q, postulateId) {
    const S = Q.S, cabinet = S.cabinet, postulate = POSTULATES[postulateId];
    if (!postulate) return {available: false, reason: L('Unknown demand.', 'Nieznane żądanie.')};
    if (postulate.reform) {
      if (!rules.profileActive(S, 'reformism')) return {available: false, reason: L('Only with the characteristic Reformism.', 'Tylko przy charakterystyce „Reformizm”.')};
      if (ppsStance(S) !== 'supporter') return {available: false, reason: L('Only while PPS tolerates the cabinet from outside.', 'Tylko wtedy, gdy PPS toleruje rząd z zewnątrz.')};
      if (nextReformDemand(S) !== postulateId) return {available: false, reason: L('This reform is already under way.', 'Ta reforma jest już w toku.')};
      if (!reformEvaluators(S, postulate).length) return {available: false, reason: L('Nobody in the cabinet can answer this demand.', 'Nikt w gabinecie nie może odpowiedzieć na to żądanie.')};
      return {available: true, reason: ''};
    }
    if (postulate.required_military) {
      const military = S.politics && S.politics.cases ? Object.keys(S.politics.cases).map(id => S.politics.cases[id])
        .filter(c => c.kind === 'military' && c.status === 'open')[0] : null;
      if (!military) return {available: false, reason: L('No military case is open.', 'Nie ma otwartej sprawy wojskowej.')};
      const current = S.actors.pilsudski && S.actors.pilsudski.agreement_id ? S.agreements[S.actors.pilsudski.agreement_id] : null;
      if (current && current.status === 'active') return {available: false, reason: L('An agreement with Piłsudski already exists.', 'Porozumienie z Piłsudskim już istnieje.')};
      if (cabinet.portfolios.reichswehr === 'pps') {
        return {available: false, reason: L('PPS holds Military Affairs: it offers the concessions itself.', 'PPS kieruje resortem Spraw Wojskowych: sama proponuje ustępstwa.')};
      }
      if (cabinet.pm === 'pilsudski') return {available: false, reason: L('Piłsudski heads this cabinet.', 'Piłsudski stoi na czele tego gabinetu.')};
    }
    if (cabinet.accepted_postulates.indexOf(postulateId) >= 0) return {available: false, reason: L('This cabinet has already accepted it.', 'Ten gabinet już to przyjął.')};
    const same = Object.keys(postulate.programme).every(topic => cabinet.programme[topic] === postulate.programme[topic]);
    if (same) return {available: false, reason: L('The cabinet programme already contains it.', 'Program gabinetu już to zawiera.')};
    if (!(postulate.required_military ? executorEvaluators(S) : demandEvaluators(S)).length) {
      return {available: false, reason: L('Nobody in the cabinet can answer this demand.', 'Nikt w gabinecie nie może odpowiedzieć na to żądanie.')};
    }
    return {available: true, reason: ''};
  }

  // One commit of card 7.6: an ordinary use costs 1 T and starts the 6-month renewal for this cabinet (Z — 0.56);
  // an answer to an open case costs 0 T, once per case (9.8).
  function commitSupport(Q, mode, action) {
    const S = Q.S;
    if (mode === 'response') {
      const open = responseCase(Q);
      if (!open) throw new Error('commitSupport: no open case to answer');
      if (open.agreement_id) S.agreements[open.agreement_id].response.used = true;
      S.history.actions.push({t: Q.time, action_id: 'parliament.government_support.' + action, case_id: open.case_id, cost_t: 0});
      return open;
    }
    // Z — 0.64: the coalition card of a PPS member is an action of the Government deck.
    const actionId = ppsStance(S) === 'member' ? 'government.coalition_affairs' : 'parliament.government_support';
    rules.commitMainAction(Q, actionId, {option: action, cabinet_id: S.cabinet.id});
    S.cooldowns['support.' + S.cabinet.id] = Q.time + SUPPORT_COOLDOWN_MONTHS;
    // The ordinary use answers every act of the cabinet against PPS so far (Z — 0.56).
    S.cabinet.support_reviewed_at = Q.time;
    return null;
  }

  function supportOptionStatus(Q, action, mode, postulateId) {
    const S = Q.S, stance = ppsStance(S);
    const open = mode === 'response' ? responseCase(Q) : null;
    if (mode === 'response' && !open) return {available: false, reason: L('There is no open case to answer.', 'Nie ma otwartej sprawy, na którą trzeba odpowiedzieć.')};
    if (mode !== 'response' && (Q.month_actions || 0) >= 1) return {available: false, reason: L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.')};
    if (action === 'withdraw') {
      if (stance !== 'member' && stance !== 'supporter') return {available: false, reason: L('PPS does not support this cabinet.', 'PPS nie popiera tego gabinetu.')};
      return {available: true, reason: ''};
    }
    if (action === 'maintain') {
      if (!open || open.kind === 'motion') {
        return {available: false, reason: L('Only as an answer to a partner’s warning or ultimatum.', 'Tylko jako odpowiedź na ostrzeżenie albo ultimatum partnera.')};
      }
      return {available: true, reason: ''};
    }
    if (action === 'bargain' || action === 'persuade') {
      if (stance !== 'member' && stance !== 'supporter') return {available: false, reason: L('PPS does not support this cabinet.', 'PPS nie popiera tego gabinetu.')};
      // Z — 1.68 (decision 1A): no threat against a cabinet that has a majority without us; the request without a threat stays.
      if (action === 'bargain' && majorityWithoutPPS(S)) {
        return {available: false, reason: stance === 'member' ?
          L('The coalition has a majority without us as well, so the threat to leave the cabinet means nothing.',
            'Koalicja ma większość także bez nas, więc groźba wyjścia z rządu nic nie znaczy.') :
          L('The cabinet has a majority without our votes as well, so the threat means nothing.',
            'Rząd ma większość także bez naszych głosów, więc groźba nic nie znaczy.')};
      }
      return postulateStatus(Q, postulateId || 'worker_protection');
    }
    if (action === 'extension') return extensionStatus(Q);
    if (action === 'support_dismissal') return dismissalSupportStatus(Q);
    if (action === 'refuse_dismissal') {
      const motion = S.cabinet && S.cabinet.dismissal_motion;
      return motion && motion.status === 'open' && !ppsBound(S) ? {available: true, reason: ''} :
        {available: false, reason: L('No motion to answer.', 'Nie ma wniosku, na który trzeba odpowiedzieć.')};
    }
    return {available: false, reason: L('Unknown option.', 'Nieznana opcja.')};
  }

  // bargain: the demand is a condition of further support, with the cabinet's need of PPS (8.3); an
  // accepted threat costs each accepting party 3 relation; a refusal asks at once: carry the threat
  // out or back down. persuade: need 0, no relation change either way (M11).
  function supportDemand(Q, kind, postulateId, mode) {
    const S = Q.S, cabinet = S.cabinet, t = Q.time;
    if (kind !== 'bargain' && kind !== 'persuade') throw new Error('supportDemand: unknown kind ' + kind);
    const status = supportOptionStatus(Q, kind, mode, postulateId);
    if (!status.available) throw new Error('supportDemand: ' + status.reason);
    syncRelations(Q);
    const postulate = POSTULATES[postulateId];
    const offer = demandOffer(S, postulate);
    const discounted = kind === 'bargain' && cabinet.pps_threat_discounted;
    const evaluators = postulate.required_military ? executorEvaluators(S) : postulate.reform ? reformEvaluators(S, postulate) : demandEvaluators(S);
    const evaluations = evaluators.map(id =>
      evaluatePartner(S, id, offer, kind === 'bargain' && !discounted ? governmentNeed(Q, id, offer) : 0));
    const accepted = evaluations.length > 0 && evaluations.every(e => e.accept);
    commitSupport(Q, mode, kind);
    const negotiationId = 'neg-' + (S.history.negotiations.length + 1) + '-t' + t;
    const record = {id: negotiationId, kind: 'support', action: kind, postulate_id: postulateId, cabinet_id: cabinet.id, t: t,
      cost_t: mode === 'response' ? 0 : 1, threat_discounted: discounted, evaluations: evaluations, accepted: accepted, threat_answer: null};
    if (accepted) {
      acceptPostulate(Q, postulateId, offer);
      if (kind === 'bargain') {
        for (const e of evaluations) if (S.actors.relations[e.actor] !== undefined) changeRelation(Q, e.actor, FORCED_CONCESSION_RELATION, 'forced_concession:' + negotiationId);
      }
    } else if (kind === 'bargain') {
      cabinet.pending_threat = {negotiation_id: negotiationId, postulate_id: postulateId, opened_at: t};
    }
    S.history.negotiations.push(record);
    writeGovernmentMirrors(Q);
    return record;
  }

  // An accepted demand enters the programme and the plan of the cabinet (supportDemand, convinceCabinet).
  function acceptPostulate(Q, postulateId, offer) {
    const S = Q.S, cabinet = S.cabinet, t = Q.time, postulate = POSTULATES[postulateId];
    cabinet.programme = offer.programme;
    cabinet.accepted_postulates.push(postulateId);
    // Z — Koalicja (2A): an accepted demand enters the plan of the cabinet with its date from the acceptance; the minister of
    // its portfolio carries it out, but a late demand is no broken promise. A point the plan already has keeps its earlier date.
    cabinet.plan = cabinet.plan || [];
    if (!cabinet.plan.some(o => o.topic === postulate.id && o.status !== 'void')) {
      const item = planItem(cabinet.id, postulate.id, {weight: postulate.weight, due_at: t + postulate.months, beneficiaries: ['pps'],
        required_project: postulate.required_project || null, required_variants: postulate.required_variants ? postulate.required_variants.slice() : null,
        required_stage: postulate.required_stage || null, portfolio: postulate.portfolio || null});
      if (postulate.required_military) item.required_military = postulate.required_military;
      // Z — 1.33: a reform PPS won as the price of its support counts in its record once the cabinet starts it.
      if (postulate.reform) item.reform_demand = true;
      cabinet.plan.push(item);
    }
  }

  // Z — 1.74 (decision 3B of 10 XII 2026, after the original's „Dealing with Toleration”): on the review and at the end of a toleration
  // PPS may try to win the cabinet over to financed benefits for the unemployed for 2 resources, without a threat and without a
  // guarantee — the chance is our relation with the premier (or the partner of the agreement) in per cent, from 10 to 90. Our support
  // goes on as after „Utrzymujemy poparcie”; a refusal changes nothing else (P).
  const CONVINCE_COST = 2;
  const tolerationReview = open => !!open && (open.kind === 'review' || open.kind === 'renewal');
  // Z — 1.90 (decision 2A of 13 XII 2026): the option is also on the card „Poparcie dla rządu” while PPS tolerates the cabinet (mode
  // 'ordinary', the decision of the month); there the chance is our relation with the party of the premier.
  function convinceChance(Q) {
    const open = responseCase(Q), cabinet = Q.S.cabinet;
    const rel = open ? relation(Q.S, open.by) : cabinet ? relation(Q.S, cabinet.party) : undefined;
    return clip(typeof rel === 'number' ? rel : 50, 10, 90) / 100;
  }
  function convinceStatus(Q, mode) {
    const S = Q.S, open = responseCase(Q);
    if (mode === 'ordinary') {
      if (ppsStance(S) !== 'supporter') return {available: false, reason: L('Only while we support the cabinet from outside.', 'Tylko gdy popieramy rząd z zewnątrz.')};
      if ((Q.month_actions || 0) >= 1) return {available: false, reason: L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.')};
    } else if (!tolerationReview(open)) return {available: false, reason: L('Only on the review of our toleration.', 'Tylko przy przeglądzie tolerowania.')};
    const postulate = postulateStatus(Q, 'worker_protection');
    if (!postulate.available) return postulate;
    if (S.party_orgs.cash + 1e-9 < CONVINCE_COST) return {available: false, reason: L('Needs 2 resources.', 'Wymaga 2 jednostek środków.')};
    return {available: true, reason: ''};
  }
  function convinceCabinet(Q, mode) {
    const status = convinceStatus(Q, mode);
    if (!status.available) throw new Error('convinceCabinet: ' + status.reason);
    const S = Q.S, cabinet = S.cabinet, t = Q.time, open = mode === 'ordinary' ? null : responseCase(Q);
    syncRelations(Q);
    const chance = convinceChance(Q);
    const accepted = rules.roll(S, 'toleration:convince:' + (open ? open.case_id : cabinet.id + ':t' + t)) < chance;
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - CONVINCE_COST);
    if (accepted) acceptPostulate(Q, 'worker_protection', demandOffer(S, POSTULATES.worker_protection));
    S.history.negotiations.push({id: 'neg-' + (S.history.negotiations.length + 1) + '-t' + t, kind: 'support', action: 'convince',
      postulate_id: 'worker_protection', cabinet_id: cabinet.id, t: t, cost_t: 0, resource_cost: {R: CONVINCE_COST}, chance: chance,
      evaluations: [], accepted: accepted, threat_answer: null});
    if (open) maintainSupport(Q);
    else commitSupport(Q, 'ordinary', 'convince');
    writeGovernmentMirrors(Q);
    return {accepted: accepted, chance: chance};
  }

  // Z — 1.91 (decision 5A of 13 XII 2026): the card of a toleration has one option for each condition. When the cabinet has no majority
  // without our votes (and we have not backed down before it), the condition is a demand under the threat of ending our support
  // (supportDemand 'bargain'); otherwise it is a request — for financed benefits for the unemployed the request for 2 resources with a
  // chance by our relation (convinceCabinet), for a reform or the compromise with Piłsudski the request without a threat.
  function conditionThreat(Q) {
    const S = Q.S;
    return !!S && !!S.cabinet && !majorityWithoutPPS(S) && !S.cabinet.pps_threat_discounted;
  }
  function supportConditionStatus(Q, postulateId) {
    const id = postulateId || 'worker_protection';
    if (conditionThreat(Q)) return supportOptionStatus(Q, 'bargain', 'ordinary', id);
    if (id === 'worker_protection') return convinceStatus(Q, 'ordinary');
    return supportOptionStatus(Q, 'persuade', 'ordinary', id);
  }
  function supportCondition(Q, postulateId) {
    const id = postulateId || 'worker_protection';
    if (conditionThreat(Q)) {
      const record = supportDemand(Q, 'bargain', id, 'ordinary');
      return {kind: 'threat', accepted: record.accepted, record: record};
    }
    if (id === 'worker_protection') {
      const out = convinceCabinet(Q, 'ordinary');
      return {kind: 'convince', accepted: out.accepted, chance: out.chance, record: null};
    }
    const record = supportDemand(Q, 'persuade', id, 'ordinary');
    return {kind: 'request', accepted: record.accepted, record: record};
  }

  // Z — 1.91 (decision 5A): „Zapewniamy premiera, że może na nas liczyć” — PPS lets the act pass, keeps its support, and the parties
  // that form or back the cabinet think better of us (+2); a non-party premier counts when no party does. The month's decision (P).
  const REASSURE_RELATION = 2;
  function reassureTargets(S) {
    const cabinet = S.cabinet;
    if (!cabinet) return [];
    const known = id => Object.prototype.hasOwnProperty.call(S.actors.relations, id);
    const ids = unique(cabinet.partner_ids.concat(cabinet.supporter_ids)).filter(id => id !== 'pps' && known(id));
    if (!ids.length && !cabinet.party && cabinet.pm && known(cabinet.pm)) ids.push(cabinet.pm);
    return ids;
  }
  function reassureStatus(Q) {
    const S = Q.S;
    if (!S || !S.cabinet || ppsStance(S) !== 'supporter') return {available: false, reason: L('Only while we support the cabinet from outside.', 'Tylko gdy popieramy rząd z zewnątrz.')};
    if ((Q.month_actions || 0) >= 1) return {available: false, reason: L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.')};
    return {available: true, reason: ''};
  }
  function reassureCabinet(Q) {
    const status = reassureStatus(Q);
    if (!status.available) throw new Error('reassureCabinet: ' + status.reason);
    const S = Q.S, cabinet = S.cabinet, targets = reassureTargets(S);
    commitSupport(Q, 'ordinary', 'reassure');
    for (const id of targets) changeRelation(Q, id, REASSURE_RELATION, 'reassure:' + cabinet.id + ':t' + Q.time);
    S.history.reasons.push({t: Q.time, kind: 'support_reassured', cabinet_id: cabinet.id, parties: targets.slice()});
    writeGovernmentMirrors(Q);
    return {targets: targets};
  }

  // After a refused threat, in the same transaction and for 0 T: carry it out (withdraw) or back down
  // (credibility −5 once per negotiation; further threats against this cabinet count as persuasion).
  function answerThreat(Q, choice) {
    const S = Q.S, cabinet = S.cabinet, threat = cabinet && cabinet.pending_threat;
    if (!threat) throw new Error('answerThreat: no refused threat is waiting');
    cabinet.pending_threat = null;
    const record = S.history.negotiations.filter(n => n.id === threat.negotiation_id)[0];
    record.threat_answer = choice;
    if (choice === 'back_down') {
      changeCredibility(Q, 'backdown:' + threat.negotiation_id, THREAT_BACKDOWN_CREDIBILITY, 'threat_backdown');
      cabinet.pps_threat_discounted = true;
      writeGovernmentMirrors(Q);
      return {withdrawn: false, fell: false};
    }
    if (choice !== 'carry_out') throw new Error('answerThreat: unknown choice ' + choice);
    withdrawReactions(Q, cabinet.id, 'threat');
    const left = leaveCabinet(Q, 'pps', 'threat');
    writeGovernmentMirrors(Q);
    return {withdrawn: true, fell: left.fell, outcome: left.outcome};
  }

  // withdraw: PPS ends its support or leaves with its ministers; since 1.75 the cabinet falls at once when it has no majority without
  // PPS and governs on when it has one (withdrawOutcomeKind). The factions react to the real break once (stage 5; the profile is P).
  // Z — 1.75: what our withdrawal would do to the cabinet, said on the option and on the page after it.
  function withdrawOutcomeKind(Q) {
    const S = Q.S, cabinet = S.cabinet;
    if (!cabinet || cabinet.status !== 'active') return 'none';
    if (cabinet.party === 'pps') return 'own_premier';
    // Z — 2.42 (1A of 1 I 2027): from March 1926 the right does not keep the cabinet of Skrzyński without us; it forms its own.
    if (broadBreaks(S, Q.time)) return 'right_breaks';
    if (majorityWithoutPPS(S)) return 'majority';
    if (constructiveVoteRequired(S, Q)) return 'constructive';
    if (cabinet.sanacja && rules.chapterNumber(S) >= 2) return 'kept';
    return 'falls';
  }
  const WITHDRAW_OUTCOME_TEXT = Object.freeze({
    own_premier: ['The cabinet is led by our prime minister, so it resigns with us.', 'Na czele rządu stoi nasz premier, więc rząd poda się do dymisji razem z nami.'],
    majority: ['The cabinet has a majority without our votes too, so it will govern on.', 'Rząd ma większość także bez naszych głosów, więc będzie rządził dalej.'],
    constructive: ['Without our votes the cabinet has no majority, but after the reform of the constructive vote of no confidence it governs on until the Sejm elects a successor.',
      'Bez naszych głosów rząd nie ma większości, ale po reformie konstruktywnego wotum nieufności rządzi dalej, dopóki Sejm nie wybierze następcy.'],
    kept: ['Without our votes the cabinet has no majority, but the President keeps it in office.', 'Bez naszych głosów rząd nie ma większości, ale prezydent utrzyma go u władzy.'],
    falls: ['Without our votes the cabinet has no majority, so it will fall.', 'Bez naszych głosów rząd nie ma większości, więc upadnie.'],
    right_breaks: ['The cabinet will resign, and the right and PSL “Piast” will most likely form their own.', 'Rząd poda się do dymisji, a prawica i PSL „Piast” najpewniej utworzą własny.'],
    none: ['', ''],
  });
  function withdrawOutcomeText(Q) {
    const text = WITHDRAW_OUTCOME_TEXT[withdrawOutcomeKind(Q)];
    return L(text[0], text[1]);
  }

  function withdrawSupport(Q, mode) {
    const status = supportOptionStatus(Q, 'withdraw', mode);
    if (!status.available) throw new Error('withdrawSupport: ' + status.reason);
    commitSupport(Q, mode, 'withdraw');
    // Z — Koalicja: breaking a coalition pleases the faction of PPS that dislikes its concessions (−10 dissent).
    if (ppsStance(Q.S) === 'member') {
      factionReaction(Q, concessionFaction(Q.S), {dissent: -CRISIS_FACTION}, {id: 'break_coalition:' + Q.S.cabinet.id, kind: 'break_coalition', reverse: null});
    }
    withdrawReactions(Q, Q.S.cabinet.id, mode);
    const left = leaveCabinet(Q, 'pps', 'withdraw');
    writeGovernmentMirrors(Q);
    return left;
  }

  function maintainSupport(Q) {
    const status = supportOptionStatus(Q, 'maintain', 'response');
    if (!status.available) throw new Error('maintainSupport: ' + status.reason);
    const open = commitSupport(Q, 'response', 'maintain');
    const agreement = Q.S.agreements[open.agreement_id];
    agreement.history.push({t: Q.time, kind: 'maintained', case_id: open.case_id});
    // Z — 1.90 (decision 2A of 13 XII 2026): keeping the support at the end of the term continues the toleration without a term; PPS
    // ends it with the card „Poparcie dla rządu” of the Parliament deck (supportCardAvailable).
    if (open.kind === 'renewal' && agreement.term) {
      agreement.term.open_ended = true;
      agreement.term.renewals += 1;
      agreement.history.push({t: Q.time, kind: 'term_open_ended'});
    }
    return open;
  }

  // 9.3: one standard extension by 3 months, when the relation is at least 50, half of the weighted
  // obligations are met, none was extended before, no red line is open and the partner accepts.
  // Z — Koalicja (the user's note of 7 XI 2026): the coalition crisis card has no extension; it stays on the answer card of 9.8.
  function extensionTarget(Q) {
    const S = Q.S, open = responseCase(Q);
    if (!open || !open.agreement_id) return null;
    const agreement = S.agreements[open.agreement_id];
    const obligation = agreement.obligations.filter(o => overdueObligation(o, Q.time) || (liveObligation(o) && (o.fulfillment || 0) < 1))[0];
    return obligation ? {agreement: agreement, obligation: obligation, partner: open.by} : null;
  }

  function extensionStatus(Q) {
    const S = Q.S, target = extensionTarget(Q);
    if (!target) return {available: false, reason: L('No open obligation to extend.', 'Nie ma otwartego zobowiązania do przedłużenia.')};
    const agreement = target.agreement;
    if (relation(S, target.partner) < 50) {
      return {available: false, reason: L('Needs a relation of 50 with ' + ACTOR_PROFILES[target.partner].name + '.',
        'Nasze stosunki z partnerem (' + actorName(target.partner) + ') są zbyt chłodne.')};
    }
    if (weightedFulfillment(agreement) < 0.5) return {available: false, reason: L('Less than half of the obligations are met.', 'Spełniono mniej niż połowę zobowiązań.')};
    if (agreement.extensions_used > 0) return {available: false, reason: L('The one standard extension has been used.', 'O zwłokę prosiliśmy już raz.')};
    if (agreement.history.some(h => h.kind === 'red_line_breach')) return {available: false, reason: L('A red line is still open.', 'Wciąż łamiemy warunek, którego partner nie przyjmie.')};
    return {available: true, reason: ''};
  }

  function requestExtension(Q) {
    const S = Q.S, status = extensionStatus(Q);
    if (!status.available) throw new Error('requestExtension: ' + status.reason);
    const target = extensionTarget(Q);
    const offer = cabinetAsOffer(S);
    offer.by = 'pps';
    const evaluation = evaluatePartner(S, target.partner, offer, 0);
    commitSupport(Q, 'response', 'extension');
    const t = Q.time, agreement = target.agreement;
    const record = {id: 'neg-' + (S.history.negotiations.length + 1) + '-t' + t, kind: 'support', action: 'extension',
      obligation_id: target.obligation.id, t: t, cost_t: 0, evaluations: [evaluation], accepted: evaluation.accept};
    if (evaluation.accept) {
      // P: a deadline that has already passed is moved 3 months from the renegotiation, otherwise
      // the extension could never answer an ultimatum (which comes about 4 months after the date).
      target.obligation.due_at = Math.max(target.obligation.due_at, t) + EXTENSION_MONTHS;
      agreement.extensions_used += 1;
      agreement.history.push({t: t, kind: 'extended', obligation_id: target.obligation.id, due_at: target.obligation.due_at});
      // Removing the cause lifts the ultimatum at once (9.2).
      if (agreement.ultimatum && agreement.ultimatum.status === 'open' &&
          agreement.ultimatum.cause_ids.every(oid => !overdueObligation(findObligation(agreement, oid), t))) {
        closeUltimatum(agreement, 'lifted', t);
      }
    }
    S.history.negotiations.push(record);
    return record;
  }

  // The motion from opposition (C7): support it or refuse to take part (0 T, once per motion).
  function answerMotion(Q, choice) {
    const action = choice === 'support' ? 'support_dismissal' : 'refuse_dismissal';
    const status = supportOptionStatus(Q, action, 'response');
    if (!status.available) throw new Error('answerMotion: ' + status.reason);
    commitSupport(Q, 'response', action);
    const ballot = decideDismissal(Q, choice === 'support' ? 'support' : 'refuse');
    writeGovernmentMirrors(Q);
    return ballot;
  }

  // Daszyński's Broker a Coalition (10.4.3): in a coalition the tension of each active cabinet agreement
  // −10 (not below 0); or +5 to the partners' evaluation of one broad offer being prepared. One mode.
  const BROAD_CONFIGURATIONS = Object.freeze(['broad_centre', 'skrzynski_broad', 'national_unity']);

  function brokerStatus(Q) {
    const S = Q.S;
    if (!S) return {available: false, mode: null, reason: ''};
    const neg = S.negotiation;
    if (neg && neg.kind === 'cabinet' && neg.phase === 'draft' && BROAD_CONFIGURATIONS.indexOf(neg.draft.configuration_id) >= 0 &&
        configurationStatus(Q, neg.draft.configuration_id, neg.context).available && !neg.advisor_bonus) {
      return {available: true, mode: 'broad_offer', reason: ''};
    }
    if (ppsStance(S) === 'member') {
      const agreements = S.cabinet.agreement_ids.map(id => S.agreements[id])
        .filter(a => a && a.kind === 'cabinet' && (a.status === 'active' || a.status === 'breached'));
      if (agreements.some(a => a.tension > 0)) return {available: true, mode: 'tension', reason: ''};
      return {available: false, mode: null, reason: L('No cabinet agreement is under tension.', 'Żaden koalicjant nie ma do nas pretensji.')};
    }
    return {available: false, mode: null, reason: L('Needs PPS in a coalition or a broad cabinet offer in preparation.',
      'Wymaga PPS w koalicji albo przygotowywanej oferty szerokiego gabinetu.')};
  }

  function brokerCoalition(Q) {
    const S = Q.S, status = brokerStatus(Q);
    if (!status.available) throw new Error('brokerCoalition: ' + status.reason);
    if (status.mode === 'broad_offer') {
      S.negotiation.advisor_bonus = 5;
      S.negotiation.advisor_bonus_until = Q.time + 6;
    } else {
      for (const id of S.cabinet.agreement_ids) {
        const agreement = S.agreements[id];
        if (!agreement || agreement.kind !== 'cabinet' || (agreement.status !== 'active' && agreement.status !== 'breached')) continue;
        agreement.tension = Math.max(0, agreement.tension - 10);
        agreement.history.push({t: Q.time, kind: 'tension', delta: -10, tension: agreement.tension, reason: 'advisor.daszynski.broker_coalition'});
      }
    }
    S.history.reasons.push({t: Q.time, kind: 'advisor.daszynski.broker_coalition', mode: status.mode});
    return status.mode;
  }

  // ---- Electoral lists (6.2, 6.5; card 7.7) ------------------------------------------------------------

  // The list offers of 6.5 with their fixed programme profiles (P, list_profiles_v1): the shared minimum
  // as positions on the topics of 8.1. The candidate split is proportional to the votes and accepted,
  // so a list gives no portfolio. The peasant bloc stands without PPS; PPS only brokers it (decision 7).
  // Z — 0.57 (items 7 and 8 of the play notes of 5 X 2026): higher relation gates (Wyzwolenie 60, NPR 70, the early
  // Centre-Left 70 each); the peasant bloc is no decision of PPS and is no longer offered to it, but it stays the peasant
  // parties' own alternative in their evaluation of a list (LIST_ALTERNATIVES). Z — 0.58 (the user's decision of 5 X 2026):
  // every partner accepts a joint list only from a relation of 75 with PPS.
  const LIST_GATE = 75;
  const LIST_PROFILE_ID = 'list_profiles_v1';
  const LIST_OPTIONS = Object.freeze({
    left_peasant: {name: 'PPS and PSL Wyzwolenie', members: ['pps', 'psl_wyzwolenie'], gates: [{actor: 'psl_wyzwolenie', min: LIST_GATE}],
      programme: {land: 1, fiscal: 1}, profile: 'Land reform with equal access and protection of labour; seats shared in proportion to votes.'},
    labour: {name: 'PPS and NPR', members: ['pps', 'npr'], gates: [{actor: 'npr', min: LIST_GATE}], programme: {fiscal: 1, church: 0},
      profile: 'The eight-hour day, protection of the unemployed and religious freedom.'},
    // Z — 1.87 (the user's note and decision 5B of 13 XII 2026): the democratic left, PPS with PSL Wyzwolenie and NPR, at every election.
    dem_left: {name: 'The democratic left (PPS, PSL Wyzwolenie and NPR)', members: ['pps', 'psl_wyzwolenie', 'npr'],
      gates: [{actor: 'psl_wyzwolenie', min: LIST_GATE}, {actor: 'npr', min: LIST_GATE}], programme: {land: 1, fiscal: 1, church: 0},
      profile: 'Land reform with equal access, the eight-hour day and protection of labour; seats shared in proportion to votes.'},
    centrolew_early: {name: 'An early Centre-Left', members: ['pps', 'psl_wyzwolenie', 'psl_piast', 'npr'],
      gates: [{actor: 'psl_wyzwolenie', min: LIST_GATE}, {actor: 'psl_piast', min: LIST_GATE}, {actor: 'npr', min: LIST_GATE}], fulfilled_needed: 2,
      programme: {land: 0, fiscal: 0, institution: 1, church: 0}, lewica_dissent: 3,
      profile: 'A lawful change of government, a social minimum and a land and religious compromise; an alternative early bloc, not the historical Centrolew.'},
    peasant: {name: 'Peasant bloc (PSL Wyzwolenie and PSL Piast)', members: ['psl_wyzwolenie', 'psl_piast'], without_pps: true, gates: [],
      programme: {land: 0}, profile: 'Agriculture and credit; two separate clubs after the election. PPS supports the rapprochement but is not on the list.'},
    // Z — 2.09 (L1A): after the union of the peasant parties, a joint list of PPS and the whole Stronnictwo Ludowe (P).
    sl_left: {name: 'PPS and the People’s Party', members: ['pps', 'psl_wyzwolenie', 'psl_piast'], gates: [{actor: 'psl_wyzwolenie', min: LIST_GATE}],
      programme: {land: 1, fiscal: 0}, requires: 'sl', profile: 'Land reform and protection of labour; seats shared in proportion to votes.'},
    // Z — 2.22 (K3A): while our front with the communists lasts (2.11) and the election is fair, a joint list of PPS and the KPP (P).
    popular_front: {name: 'The Popular Front (PPS and KPP)', members: ['pps', 'kpp'], gates: [], programme: {land: 2, fiscal: 2}, requires: 'front',
      profile: 'One list of the workers against fascism; seats shared in proportion to votes.'},
  });
  // Z — 1.87: the democratic left is offered, but it is no alternative in the partners' evaluation of the other lists (LIST_ALTERNATIVES).
  const LIST_ORDER = Object.freeze(['left_peasant', 'labour', 'dem_left', 'centrolew_early', 'sl_left', 'popular_front']);
  const LIST_ALTERNATIVES = Object.freeze(['left_peasant', 'labour', 'centrolew_early', 'peasant']);
  // The names of joint lists are stored in English in the records of S (decision 5A of the Polish version); the
  // displays translate them here.
  const LIST_NAMES_PL = Object.freeze({left_peasant: 'PPS i PSL Wyzwolenie', labour: 'PPS i NPR', centrolew_early: 'Wczesny Centrolew',
    dem_left: 'Lewica demokratyczna (PPS, PSL Wyzwolenie i NPR)',
    peasant: 'Blok ludowy (PSL Wyzwolenie i PSL Piast)', sl_left: 'PPS i Stronnictwo Ludowe', popular_front: 'Front Ludowy (PPS i KPP)'});
  // Z — 1.95 (the user's screenshot of the election of 1930): the joint lists of chapter II too, also for the results saved before 1.95.
  const LIST_NAME_BY_ENGLISH = Object.freeze(Object.assign(Object.fromEntries(Object.keys(LIST_OPTIONS).map(id => [LIST_OPTIONS[id].name, LIST_NAMES_PL[id]])),
    {'The Left in Defence of the Republic': 'Lewica w obronie Republiki', 'PPS and the camp of Piłsudski': 'PPS i sanacja', 'PPS and ZNR': 'PPS i ZNR',
    'The list of the Tymczasowy Rząd Ludowy': 'Lista Tymczasowego Rządu Ludowego'}));
  const listNameText = name => L(name, LIST_NAME_BY_ENGLISH[name] || name);

  // The window: the two full months before the month of the vote (decision 7).
  function listWindow(Q) {
    const S = Q.S, next = S && S.parliament.next_election;
    if (!next) return {open: false, election_id: null};
    // Z — 2.11: no joint lists under the electoral law of the sanacja, nor for a PPS that boycotts the law of the right.
    if (globalThis.PolishSecurity && globalThis.PolishSecurity.listsClosed && globalThis.PolishSecurity.listsClosed(S, next)) {
      return {open: false, election_id: next.id, vote_time: next.time, closed: true};
    }
    return {open: Q.time >= next.time - 2 && Q.time <= next.time - 1, election_id: next.id, vote_time: next.time};
  }

  // G4 (card catalogue 9.17; 17.15, stage 8): a reminder of the coming Sejm election — its lawful date and the list on
  // which PPS stands — in the three months before it. Information only: no free action or bonus.
  const MONTH_NAMES = Object.freeze(['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
    'November', 'December']);
  function electionReminder(Q) {
    const S = Q.S, next = S && S.parliament && S.parliament.next_election;
    if (!next || S.chapter.status === 'ended') return '';
    const left = next.time - Q.time;
    if (left < 0 || left > 3) return '';
    const date = voteDateText(next);
    const when = left === 0 ? L('this month', 'w tym miesiącu') : left === 1 ? L('next month', 'w przyszłym miesiącu') :
      L('in ' + left + ' months', 'za ' + left + ' ' + rules.plural(left, 'miesiąc', 'miesiące', 'miesięcy'));
    const list = alliancesFor(S, next.id).filter(a => a.members.indexOf('pps') >= 0)[0];
    return L('The Sejm election is held on ' + date + ' (' + when + '). ', 'Wybory do Sejmu odbędą się ' + date + ' (' + when + '). ') +
      (list ? L('PPS stands on the joint list ' + list.name + '.', 'PPS startuje ze wspólnej listy ' + (list.name_pl || listNameText(list.name)) + '.') :
        L('PPS stands on its own list', 'PPS wystawia własną listę') + (left >= 3 ? L('; two months before the vote it decides on a joint list.',
          '; dwa miesiące przed głosowaniem zdecyduje o wspólnej liście.') : '.'));
  }

  // Z — 2.41 (A3): the reminder says that the election ends the chapter only when it does (PolishInstitutions.endChapterIfDue): the next election
  // of chapter I, or the election of chapter II after the dissolution of the Sejm. No election ends chapters III and IV.
  function electionEndsChapter(Q) {
    const S = Q.S, next = S && S.parliament && S.parliament.next_election, chapter = S && S.chapter ? rules.chapterNumber(S) : 0;
    if (!next || S.chapter.status === 'ended' || !Q.sejm_first_election_completed) return false;
    return chapter === 1 || (chapter === 2 && !!(S.chapter_two && S.chapter_two.dissolution));
  }

  function alliancesFor(S, electionId) {
    return (S.parliament.alliances || []).filter(a => a.election_id === electionId && a.status === 'accepted');
  }

  // Fulfilled obligations shared by PPS and one of the partners, each with its own ID (6.5). Z — Koalicja: also the fulfilled points
  // of the plan of a cabinet in which PPS sat with the partner, once for each partner of that cabinet (as one promise of each
  // partner's agreement counted before).
  function fulfilledJointObligations(S, partners) {
    const ids = [];
    for (const id of Object.keys(S.agreements)) {
      const agreement = S.agreements[id];
      if (agreement.parties.indexOf('pps') < 0 || !partners.some(p => agreement.parties.indexOf(p) >= 0)) continue;
      for (const o of agreement.obligations) if (o.status === 'fulfilled' && ids.indexOf(o.id) < 0) ids.push(o.id);
    }
    for (const cabinet of S.history.cabinets.concat(S.cabinet ? [S.cabinet] : [])) {
      const sides = (cabinet.partner_ids || []).concat(cabinet.supporter_ids || []);
      if (sides.indexOf('pps') < 0) continue;
      for (const o of cabinet.plan || []) {
        if (o.status !== 'fulfilled') continue;
        for (const partner of partners) if (sides.indexOf(partner) >= 0 && ids.indexOf(o.id + ':' + partner) < 0) ids.push(o.id + ':' + partner);
      }
    }
    return ids.length;
  }

  function listOffer(optionId, evaluator) {
    const option = LIST_OPTIONS[optionId];
    const other = option.members.filter(m => m !== evaluator)[0];
    return {by: option.without_pps ? 'npc' : 'pps', kind: 'electoral_list', configuration_id: optionId, members: option.members.slice(),
      supporters: [], programme: option.programme, portfolios: {}, minority_terms: [], gates: option.gates,
      lead_party: option.without_pps ? other : 'pps'};
  }

  function listSnapshot(Q, optionId) {
    const S = Q.S, option = LIST_OPTIONS[optionId];
    return JSON.stringify({relations: option.members.map(m => relation(S, m)), credibility: S.actors.pps.credibility,
      penalties: option.members.map(m => breachPenalty(S, m)), fulfilled: fulfilledJointObligations(S, option.members.filter(m => m !== 'pps'))});
  }

  // A partner's need of this list: 100 minus its best other list offer whose gates pass (8.3).
  function listNeed(Q, actorId, optionId) {
    const S = Q.S;
    let best = 0;
    for (const id of LIST_ALTERNATIVES) {
      if (id === optionId || LIST_OPTIONS[id].members.indexOf(actorId) < 0) continue;
      if (LIST_OPTIONS[id].gates.some(g => relation(S, g.actor) < g.min)) continue;
      best = Math.max(best, scaledAlternative(baseScore(S, actorId, listOffer(id, actorId))));
    }
    return needFor(best, 0);
  }

  // Z — 2.45 (point 8): a list is on the page only when our relations with each of its partners are at least good (60); they agree from 75.
  const LIST_SHOWN = 60;
  const listShown = (Q, optionId) => LIST_OPTIONS[optionId].members.every(id => id === 'pps' || id === 'kpp' || relation(Q.S, id) >= LIST_SHOWN);
  // Whether the page has anything besides going alone (the lists of the camp, of the agreement and of the minorities are PolishSecurity's).
  function anyListShown(Q) {
    const S = Q.S, security = globalThis.PolishSecurity;
    if (security && security.otherListsShown && security.otherListsShown(Q)) return true;
    if (security && security.agreementListsShown && security.agreementListsShown(Q)) return false;
    return LIST_ORDER.some(id => listShown(Q, id) && (LIST_OPTIONS[id].requires !== 'sl' || slUnited(S)) &&
      (LIST_OPTIONS[id].requires !== 'front' || !!(security && security.frontLasts && security.frontLasts(S))));
  }

  function listStatus(Q, optionId) {
    const S = Q.S, option = LIST_OPTIONS[optionId], window = listWindow(Q);
    if (!option) return {available: false, reason: L('Unknown list.', 'Nieznana lista.')};
    if (!window.open) return {available: false, reason: L('The list window is closed.', 'Okres zgłaszania list jest zamknięty.')};
    // Z — 2.09 (L1A): the Stronnictwo Ludowe stands on one list, whole.
    if (option.requires === 'sl' && !slUnited(S)) return {available: false, reason: L('Only once the peasant parties have united.', 'Dopiero gdy ludowcy się zjednoczą.')};
    // Z — 2.22 (K3A): the list of the Popular Front only while our front with the communists lasts.
    if (option.requires === 'front' && !(globalThis.PolishSecurity && globalThis.PolishSecurity.frontLasts && globalThis.PolishSecurity.frontLasts(S))) {
      return {available: false, reason: L('Only while our united front with the communists lasts.', 'Tylko gdy trwa nasz jednolity front z komunistami.')};
    }
    if (slSplit(S, option.members)) return {available: false, reason: L('The People’s Party stands on one list, as a whole.', 'Stronnictwo Ludowe idzie do wyborów w całości, na jednej liście.')};
    if (spSplit(S, option.members)) return {available: false, reason: L('The Labour Party stands on one list, as a whole.', 'Stronnictwo Pracy idzie do wyborów w całości, na jednej liście.')};
    if (wyzwolenieInPps(S) && option.members.indexOf('psl_wyzwolenie') >= 0) return {available: false, reason: IN_PPS_REASON()};
    const own = S.history.negotiations.filter(n => n.kind === 'electoral_list' && n.election_id === window.election_id && n.accepted);
    if (own.length) return {available: false, reason: L('PPS already has its list agreement for this election.', 'PPS ma już porozumienie listowe na te wybory.')};
    const taken = alliancesFor(S, window.election_id).concat(window.election_id === 'first_election_1922' ? [institutions.CHZJN] : []);
    for (const member of option.members) {
      if (taken.some(a => a.members.indexOf(member) >= 0)) {
        return {available: false, reason: L(ACTOR_PROFILES[member].name + ' is on another list.', actorName(member) + ' jest na innej liście.')};
      }
      if (member !== 'pps' && seatsOf(S, member) <= 0 && !(Q[member + '_normalized'] > 0)) {
        return {available: false, reason: L(ACTOR_PROFILES[member].name + ' has no support.', actorName(member) + ' nie ma poparcia.')};
      }
    }
    for (const gate of option.gates) {
      if (relation(S, gate.actor) < gate.min) {
        // Z — 2.41 (R1 3.11): the reason without the number of the threshold.
        return {available: false, reason: L('Our ' + relationsWith(S, gate.actor) + ' are too weak for a joint list.', 'Nasze ' + relationsWith(S, gate.actor) + ' są za słabe na wspólną listę.')};
      }
    }
    if (option.fulfilled_needed && fulfilledJointObligations(S, option.members.filter(m => m !== 'pps')) < option.fulfilled_needed) {
      return {available: false, reason: L('Needs ' + option.fulfilled_needed + ' fulfilled joint obligations with PPS.',
        'Wymaga ' + option.fulfilled_needed + ' spełnionych wspólnych zobowiązań z PPS.')};
    }
    const refused = S.history.negotiations.filter(n => n.kind === 'electoral_list' && n.election_id === window.election_id &&
      n.option_id === optionId && !n.accepted).slice(-1)[0];
    if (refused && refused.snapshot === listSnapshot(Q, optionId)) {
      return {available: false, reason: L('The same proposal was refused and nothing has changed since.',
        'Ta sama propozycja została odrzucona i od tego czasu nic się nie zmieniło.')};
    }
    return {available: true, reason: ''};
  }

  // One proposal; the partners answer once (C3). Since Z — 0.57 it is an answer to the event before the election and
  // costs no action (it cost the month's action as card 7.7). An accepted list is stored for the election's seat count
  // (6.1); the first acceptance of the early Centre-Left adds 3 dissent to the Lewica, which rejects giving up points of
  // the workers' programme (Z — 0.36).
  function proposeList(Q, optionId) {
    const S = Q.S, status = listStatus(Q, optionId);
    if (!status.available) throw new Error('proposeList: ' + status.reason);
    syncRelations(Q);
    const option = LIST_OPTIONS[optionId], window = listWindow(Q), t = Q.time;
    const partners = option.members.filter(m => m !== 'pps');
    const evaluations = partners.map(id => evaluatePartner(S, id, listOffer(optionId, id), listNeed(Q, id, optionId)));
    const accepted = evaluations.every(e => e.accept);
    const record = {id: 'neg-' + (S.history.negotiations.length + 1) + '-t' + t, kind: 'electoral_list', option_id: optionId,
      election_id: window.election_id, t: t, cost_t: 0, profile_id: LIST_PROFILE_ID, evaluations: evaluations, accepted: accepted,
      snapshot: listSnapshot(Q, optionId)};
    if (accepted) {
      if (option.members.indexOf('psl_wyzwolenie') >= 0) rules.seedProfile(Q, 'worker_peasant', 3, 'list:' + optionId);
      S.parliament.alliances.push({id: optionId + '_' + window.election_id, election_id: window.election_id, name: option.name,
        members: option.members.slice(), accepted_by: partners.slice(), nomination_terms: 'proportional_to_votes',
        valid_until: window.vote_time, withdrawal_rules: 'closed_when_lists_close', status: 'accepted', option_id: optionId,
        signed_at: t, profile: option.profile, programme: copy(option.programme)});
      if (option.lewica_dissent && !S.history.reasons.some(r => r.kind === 'lewica_list_compromise')) {
        factionReaction(Q, 'lewica', {dissent: option.lewica_dissent}, {id: 'list:' + optionId, kind: 'list_compromise', reverse: null});
        S.history.reasons.push({t: t, kind: 'lewica_list_compromise', option_id: optionId, dissent: option.lewica_dissent});
      }
    }
    S.history.negotiations.push(record);
    return record;
  }

  // Z — 0.60 (the user's notes of 7 X 2026): the three decks are always shown, and a closed deck says why (the page reads
  // these texts in PolishEngineHooks.deckView).
  function deckReasons(Q) {
    Q.pl_deck_govt_why = (Q.time < 6 || Q.polish_opening_government_active) ?
      L('PPS tolerates the government but holds no ministries.', 'PPS toleruje rząd, ale nie ma ministerstw.') :
      L('PPS holds no ministry that opens a government card now.', 'PPS nie ma teraz ministerstwa, które otwiera kartę rządową.');
    // Z — 1.39 (decision D4A of 25 XI 2026): where the player meets the closed deck, the other route to the same reforms — the bills of
    // the Parliament deck after the election of 1922. Z — 1.45 (U4): in a cabinet PPS proposes the bills of the ministries it does not
    // hold to its partners.
    const S = Q.S, inCabinet = !!(S && S.cabinet && (S.cabinet.status === 'active' || S.cabinet.status === 'caretaker') && (S.cabinet.partner_ids || []).indexOf('pps') >= 0);
    if (S && Q.sejm_first_election_completed) {
      Q.pl_deck_govt_why += ' ' + (inCabinet ? L('We propose the bills of the other ministries to our partners in the Parliament deck.', 'Ustawy z resortów, których nie mamy, proponujemy partnerom w talii „Parlament”.') :
        L('Our reforms go as bills from the Parliament deck.', 'Nasze reformy wnosimy jako ustawy z talii „Parlament”.'));
    }
    Q.pl_deck_parliament_why = L('No parliamentary card can be played now.', 'Teraz nie ma żadnej karty parlamentarnej do zagrania.');
    // Z — 2.06 (W1): during the civil war both decks are closed.
    if (Q.pl_war_active) {
      Q.pl_deck_govt_why = Q.pl_deck_parliament_why = L('PPS is fighting a civil war against the government, so the Government Affairs and Parliament decks are closed.',
        'PPS toczy wojnę domową z rządem, więc talie „Sprawy rządu” i „Parlament” są zamknięte.');
    } else if (Q.pl_soviet) {
      // Z — 2.20 (D4): in Soviet Poland the Sejm only approves the decisions of the government.
      Q.pl_deck_parliament_why = L('In Soviet Poland the Sejm only approves the decisions of the government, so the Parliament deck is closed.',
        'W Polsce radzieckiej Sejm tylko zatwierdza decyzje rządu, więc talia „Parlament” jest zamknięta.');
    } else if (Q.pl_no_mps) {
      // Z — 2.11: after a boycott of the election PPS has no MPs until the next one.
      Q.pl_deck_parliament_why = L('PPS has no MPs in the Sejm, so the Parliament deck is closed until the next election.',
        'PPS nie ma posłów w Sejmie, więc talia „Parlament” jest zamknięta do następnych wyborów.');
    }
  }

  // Z — 0.57 (items 7 and 8 of the play notes of 5 X 2026, the option "an event before the election"): the question of a
  // joint list is an event in the first month of the list window, two months before the vote, and is not drawn from a
  // deck. PPS proposes one list or goes alone. After a refusal the question returns once in the last month of the
  // window, if a list is still possible; an accepted list or going alone closes it for this election.
  function listEventDue(Q) {
    const S = Q.S;
    if (!S || !S.parliament || !S.chapter || S.chapter.status === 'ended') return false;
    const window = listWindow(Q);
    if (!window.open) return false;
    const records = S.history.negotiations.filter(n => n.kind === 'electoral_list' && n.election_id === window.election_id);
    if (records.some(n => n.accepted || n.t === Q.time)) return false;
    if (S.history.reasons.some(r => r.kind === 'list_alone' && r.election_id === window.election_id)) return false;
    // Z — 2.45: no page with the one answer „we go alone”.
    return records.length ? LIST_ORDER.some(id => listStatus(Q, id).available) : anyListShown(Q);
  }

  // The answer "we go to the election alone": no list for this election, nothing else changes.
  function listGoAlone(Q) {
    const window = listWindow(Q);
    if (!window.open) throw new Error('listGoAlone: the list window is closed');
    Q.S.history.reasons.push({t: Q.time, kind: 'list_alone', election_id: window.election_id});
  }

  // After a refusal: whether the question can return next month (the window is still open then and another list is
  // possible now).
  function listRetryPossible(Q) {
    const window = listWindow(Q);
    return window.open && Q.time + 1 <= window.vote_time - 1 && LIST_ORDER.some(id => listStatus(Q, id).available);
  }

  // The day of the vote of the coming election, for the event and the reminder.
  function voteDateText(next) {
    const parts = String(next.vote_date || '').split('-').map(Number);
    return parts.length === 3 ? L(parts[2] + ' ' + MONTH_NAMES[parts[1] - 1] + ' ' + parts[0], rules.dateText(next.vote_date)) : rules.yearOf(next.time) + '';
  }

  function listEventView(Q) {
    const next = Q.S.parliament.next_election;
    Q.pl_list_vote = next ? voteDateText(next) : '';
    for (const id of LIST_ORDER) {
      Q['pl_list_' + id + '_reason'] = listStatus(Q, id).reason;
      Q['pl_list_' + id + '_shown'] = listShown(Q, id) ? 1 : 0;
    }
    // Z — 2.41 (R1 3.11): going alone while the list with the ZNR is open displeases the Piłsudczycy (PolishSecurity.znrPassed).
    Q.pl_list_znr_missed = globalThis.PolishSecurity && globalThis.PolishSecurity.znrMissedText ? globalThis.PolishSecurity.znrMissedText(Q) : '';
  }

  // Kept for the earlier callers: the joint list is open exactly when its event is due.
  function listAgreementAvailable(Q) {
    return listEventDue(Q);
  }

  // The Marshal's election of 7.5 in the agreement system (moved from stage 2). The Rataj package
  // becomes an agreement with PSL Piast about the standing orders and PPS work in the committees:
  // the PPS votes and the committee seats are fulfilled at the vote (P), the standing orders are a
  // standing procedural promise without a due date. A victory of Daszyński as the PPS nominee gives
  // reputation +5. No card of stage 3 creates an earlier promise of a Marshal candidate, so the
  // conditions of 7.5 that read such a promise stay unmet.
  function recordSpeakerOutcome(Q) {
    const S = Q.S, list = S.parliament.speaker_elections, run = list[list.length - 1];
    if (!run) return null;
    const out = {agreement_id: null, reputation: 0};
    if (run.commitment && run.commitment.kind === 'speaker_package' && !run.commitment.agreement_created) {
      const id = 'agr-' + run.id + '-' + run.commitment.partner;
      const obligation = (suffix, topic, owner, beneficiaries, status) => ({id: id + ':' + suffix, topic: topic, position: null, owner: owner,
        beneficiaries: beneficiaries, required_project: null, required_stage: null, weight: 1, due_at: null, status: status,
        fulfillment: status === 'fulfilled' ? 1 : 0, last_checked: Q.time, fulfilled_at: status === 'fulfilled' ? Q.time : null});
      S.agreements[id] = {id: id, kind: 'procedure', parties: ['pps', run.commitment.partner], cabinet_id: null, signed_at: Q.time,
        status: 'active', support_scope: ['speaker_vote'], tension: 0, warning_issued: false, ultimatum: null, extensions_used: 0,
        responsibility: {pps: 0.5}, response: null, speaker_run_id: run.id,
        obligations: [obligation('pps_vote', 'vote_for_rataj', 'pps', [run.commitment.partner], 'fulfilled'),
          obligation('committees', 'pps_committee_participation', run.commitment.partner, ['pps'], 'fulfilled'),
          obligation('standing_orders', 'defend_standing_orders', 'pps', [run.commitment.partner], 'standing')],
        history: [{t: Q.time, kind: 'signed'}, {t: Q.time, kind: 'fulfilled', obligation_id: id + ':pps_vote'},
          {t: Q.time, kind: 'fulfilled', obligation_id: id + ':committees'}]};
      run.commitment.agreement_created = true;
      run.commitment.agreement_id = id;
      out.agreement_id = id;
    }
    if (run.status === 'elected' && run.pps_decision === 'daszynski' && run.winner_id === 'ignacy_daszynski') {
      const before = S.actors.pps.credibility;
      out.reputation = changeCredibility(Q, 'office_won:' + run.id, 5, 'office_won') - before;
    }
    return out;
  }

  // The answers to one negotiation, with reasons, for the result screens.
  // Z — 1.60 (audit of chapter II): one plain sentence per party, without the score of the evaluation („PSL Wyzwolenie: akceptuje (78,7)”).
  // Z — 1.74 (the user's note of 10 XII 2026, „co to za bełkot”): the answers in plain sentences — who agrees, then who refuses and why,
  // the parties with the same reason together — „Zgadzają się tylko … ; NPR, PSL „Piast”, chadecja i endecja odmawiają, bo …”.
  const ANSWER_NAMES = Object.freeze({psl_wyzwolenie: ['PSL Wyzwolenie', 'PSL „Wyzwolenie”'], psl_piast: ['PSL Piast', 'PSL „Piast”'],
    pschd: ['the Christian Democrats', 'chadecja'], zln: ['the National Democrats', 'endecja']});
  // The Polish pronoun of one answering party: „jej” for a party called by a feminine noun, „jego” for a man or a neuter Stronnictwo;
  // the other national minorities are plural.
  const ANSWER_FEMININE = Object.freeze(['npr', 'pschd', 'zln', 'kpp', 'jewish_rep']);
  const ANSWER_PLURAL = Object.freeze(['other_minorities_rep']);
  // One key for the same reason, whatever its number („score 41.0” and „score 30.0” are the same refusal).
  const reasonKey = reason => (/^score [\d.]+ is below 60$/.test(reason) ? 'score' : /^relation below \d+$/.test(reason) ? 'relation' : reason);
  const answerName = id => {
    if (ANSWER_NAMES[id]) return L(ANSWER_NAMES[id][0], ANSWER_NAMES[id][1]);
    const profile = profileOf(id);
    return profile ? (ACTOR_PROFILES[id] ? actorName(id) : profile.name) : id;
  };
  const nameList = names => (names.length > 1 ? names.slice(0, -1).join(', ') + L(' and ', ' i ') + names[names.length - 1] : names.join(''));
  // A refusal as a clause after „bo”; a reason without a clause of its own keeps its stored words after a colon.
  function refusalClause(reason, many, feminine) {
    const his = many ? 'ich' : feminine ? 'jej' : 'jego', him = many ? 'nich' : feminine ? 'niej' : 'niego';
    if (/^score [\d.]+ is below 60$/.test(reason)) {
      return {because: true, text: L('the programme is too far from ' + (many ? 'their' : 'its') + ' views', 'ten program jest zbyt odległy od ' + his + ' poglądów')};
    }
    if (/^relation below \d+$/.test(reason)) {
      return {because: true, text: L((many ? 'their' : 'its') + ' relations with us are too cold', (many ? 'mają' : 'ma') + ' z nami zbyt chłodne stosunki')};
    }
    if (reason === 'an opponent of the prime minister') {
      return {because: true, text: L((many ? 'they are opponents' : 'it is an opponent') + ' of the prime minister', (many ? 'są przeciwnikami' : 'jest przeciwnikiem') + ' premiera')};
    }
    const red = reason.match(/^red line: (.+)$/);
    if (red) return {because: true, text: L('for ' + (many ? 'them' : 'it') + ' this is unacceptable: ' + red[1], 'to dla ' + him + ' nie do przyjęcia: ' + redLineText(red[1]))};
    return {because: false, text: reasonText(reason)};
  }
  function describeAnswers(record) {
    const evaluations = record.evaluations || [];
    if (!evaluations.length) return L('Nobody could answer.', 'Nikt nie mógł odpowiedzieć.');
    const agree = evaluations.filter(e => e.accept).map(e => answerName(e.actor));
    const groups = [];
    for (const e of evaluations.filter(x => !x.accept)) {
      const key = (e.reasons || []).map(reasonKey).join('|');
      const group = groups.find(g => g.key === key);
      if (group) group.ids.push(e.actor); else groups.push({key: key, reasons: e.reasons || [], ids: [e.actor]});
    }
    const parts = [];
    if (agree.length) {
      const only = groups.length ? L('only ', 'tylko ') : '';
      parts.push(L((only ? 'Only ' : '') + nameList(agree) + (agree.length > 1 ? ' agree' : ' agrees'),
        (agree.length > 1 ? 'Zgadzają się ' : 'Zgadza się ') + only + nameList(agree)));
    }
    for (const g of groups) {
      const many = g.ids.length > 1 || ANSWER_PLURAL.indexOf(g.ids[0]) >= 0;
      const clauses = g.reasons.map(r => refusalClause(r, many, ANSWER_FEMININE.indexOf(g.ids[0]) >= 0));
      const because = clauses.filter(c => c.because).map(c => c.text), other = clauses.filter(c => !c.because).map(c => c.text);
      let text = nameList(g.ids.map(answerName)) + L(many ? ' refuse' : ' refuses', many ? ' odmawiają' : ' odmawia');
      if (because.length) text += L(', because ', ', bo ') + because.join(L(' and ', ' i '));
      if (other.length) text += (because.length ? '; ' : ': ') + other.join('; ');
      parts.push(text);
    }
    const sentence = parts.join('; ') + '.';
    return sentence.charAt(0).toUpperCase() + sentence.slice(1);
  }

  // Display of the agreements for Status, Library and the main screen.
  function agreementsDisplay(Q) {
    const S = Q.S, lines = [];
    let highest = null;
    for (const id of ppsAgreements(S)) {
      const agreement = S.agreements[id];
      if (!highest || agreement.tension > highest.tension) highest = agreement;
      if (agreement.ultimatum && agreement.ultimatum.status === 'open') {
        lines.push(L('Ultimatum from ' + describeParty(agreement.ultimatum.by) + ': support ends at the settlement of ' +
          rules.monthOf(agreement.ultimatum.due_at) + '/' + rules.yearOf(agreement.ultimatum.due_at) + ' unless the broken promise is met or extended.',
          'Ultimatum (' + describeParty(agreement.ultimatum.by) + '): poparcie wygaśnie na początku ' +
          rules.monthYear(agreement.ultimatum.due_at, 'gen') + ', chyba że złamana obietnica zostanie spełniona albo przedłużona.'));
      } else if (agreement.response && !agreement.response.used && agreement.response.kind === 'warning') {
        lines.push(L('Warning from ' + describeParty(agreement.response.by) + ': a promise of the agreement is overdue.',
          'Ostrzeżenie (' + describeParty(agreement.response.by) + '): minął termin obietnicy z porozumienia.'));
      }
    }
    const motion = S.cabinet && S.cabinet.dismissal_motion;
    if (motion && motion.status === 'open' && motion.by_opposition) {
      // Z — 1.27: the opposition's motion and, in the month after its vote, its result.
      lines.push(L('The opposition has gathered the signatures for a motion of no confidence; the Sejm votes at the settlement of ' + rules.monthYear(motion.opened_at + 1, 'gen') + '.',
        'Opozycja zebrała podpisy pod wotum nieufności; Sejm zagłosuje na początku ' + rules.monthYear(motion.opened_at + 1, 'gen') + '.'));
    } else if (motion && motion.status === 'open') {
      lines.push(L('A motion to dismiss the cabinet is open after ' + describeParty(motion.after_withdrawal_of) + ' withdrew its support.',
        'Wniosek o odwołanie gabinetu czeka na głosowanie po wycofaniu poparcia (' + describeParty(motion.after_withdrawal_of) + ').'));
    }
    const vote = S.cabinet && S.cabinet.opposition_vote;
    if (vote && vote.t === Q.time - 1 && vote.result !== 'passed' && S.cabinet.status === 'active') {
      lines.push(L('The opposition\'s motion of no confidence failed: ' + vote.yes + ' for, ' + vote.no + ' against.',
        'Wniosek opozycji o wotum nieufności upadł: ' + vote.yes + ' za, ' + vote.no + ' przeciw.'));
    }
    return {
      // Shown only once a promise has raised it; the opening toleration has no partner or programme.
      tension: highest && highest.tension > 0 ? L(Math.round(highest.tension) + ' (highest, agreement with ', (highest.tension >= 60 ? 'bliskie zerwania' : highest.tension >= 30 ? 'coraz ostrzejsze' : 'niewielkie') + ' (') +
        highest.parties.filter(p => p !== 'pps').map(describeParty).join(', ') + ')' : '',
      notices: lines.join(' '),
    };
  }

  // Z — 0.74 (decision 3A of 8 X 2026): the answer to a partner is an urgent card — of the Government deck while PPS sits in the
  // cabinet, otherwise of the Parliament deck. An ultimatum can be answered until the month before it expires, a dismissal
  // motion in the month it is moved (it is voted at the next settlement); a warning, a review or the end of a term have no date.
  function responseDeadline(Q) {
    const c = Q.S ? responseCase(Q) : null;
    if (!c) return null;
    if (c.kind === 'motion') return Q.S.cabinet.dismissal_motion ? Q.S.cabinet.dismissal_motion.opened_at : null;
    if (c.kind === 'ultimatum') {
      const ultimatum = Q.S.agreements[c.agreement_id].ultimatum;
      return ultimatum && ultimatum.status === 'open' ? ultimatum.due_at - 1 : null;
    }
    return null;
  }

  // Z — 0.77 (decision 5A of 8 X 2026): the card of a warning or an ultimatum says plainly what happened, what is at stake and
  // how to put it right (PolishProjects.responseRemedy), with the numbers of the game. The promises an agreement can break by
  // its date, named as the player knows them from the cards.
  const PROMISE_NAMES = Object.freeze({
    land: ['the first tranche of the land reform', 'pierwsza transza reformy rolnej'],
    worker_protection: ['financed protection for the unemployed in full', 'pełne zasiłki dla bezrobotnych z zapewnionym finansowaniem'],
    language_rights: ['language rights and minority schools', 'prawa językowe i szkoły mniejszości'],
    school_rights: ['language rights and minority schools', 'prawa językowe i szkoły mniejszości'],
    military_compromise: ['a compromise with Piłsudski under civilian control', 'kompromis z Piłsudskim pod kontrolą cywilną'],
  });
  const ULTIMATUM_THRESHOLD_TEXT = String(TENSION_ULTIMATUM);

  function promiseName(o) {
    const name = PROMISE_NAMES[o.topic];
    const plain = String(o.topic).replace(/_/g, ' ');
    return name ? L(name[0], name[1]) : plain;
  }

  // The overdue promises behind an open warning or ultimatum (an ultimatum names its causes).
  function responsePromises(Q) {
    const c = Q.S ? responseCase(Q) : null;
    if (!c || (c.kind !== 'warning' && c.kind !== 'ultimatum')) return [];
    const agreement = Q.S.agreements[c.agreement_id];
    const overdue = agreement.obligations.filter(o => overdueObligation(o, Q.time));
    const ultimatum = c.kind === 'ultimatum' && agreement.ultimatum && agreement.ultimatum.status === 'open' ? agreement.ultimatum : null;
    const causes = ultimatum ? overdue.filter(o => ultimatum.cause_ids.indexOf(o.id) >= 0) : [];
    return causes.length ? causes : overdue;
  }

  const unique = list => list.filter((x, i) => list.indexOf(x) === i);
  const mpsText = n => L(n + (n === 1 ? ' MP' : ' MPs'), n + (n === 1 ? ' posła' : ' posłów'));

  // {what, risk}: two paragraphs of the card, empty for the other kinds of answer.
  function responseBrief(Q) {
    const S = Q.S, c = S ? responseCase(Q) : null;
    if (!c || (c.kind !== 'warning' && c.kind !== 'ultimatum')) return {what: '', risk: ''};
    const agreement = S.agreements[c.agreement_id], t = Q.time;
    const partner = describeParty(c.by);
    const promises = responsePromises(Q);
    let what;
    if (!promises.length) {
      what = L('The promises of the agreement are met now; the tension falls at the next settlement.',
        'Obietnice z porozumienia są już spełnione; partner uspokoi się w przyszłym miesiącu.');
    } else {
      const names = unique(promises.map(promiseName)).join(L(' and ', ' oraz '));
      const due = Math.min(...promises.map(o => o.due_at));
      what = L(partner + ' reminds us of a promise of our agreement: ' + names + ' by ' + rules.monthYear(due) +
        '. The date has passed and the promise is not met.',
        partner + ' przypomina obietnicę z naszego porozumienia: ' + names + ' do ' + rules.monthYear(due, 'gen') +
        '. Termin minął, a obietnica nie jest spełniona.');
    }
    // The consequence: the partner leaves the basis of the cabinet (9.4) and a motion to dismiss it is moved.
    const cabinet = S.cabinet;
    const member = cabinet && cabinet.partner_ids.indexOf(c.by) >= 0;
    const inBasis = cabinet && agreement.cabinet_id === cabinet.id && (member || cabinet.supporter_ids.indexOf(c.by) >= 0);
    const leaves = member ? L('leaves the cabinet with its ministers', 'wyjdzie z gabinetu ze swoimi ministrami') :
      L('withdraws its support from the cabinet', 'wycofa poparcie dla gabinetu');
    let seatsLine = '';
    if (inBasis) {
      const seats = seatsOf(S, c.by), total = seatsOfList(S, S.parliament.clubs.map(club => club.id));
      const majority = Math.floor(total / 2) + 1, after = Math.max(0, (cabinet.support_seats || 0) - seats);
      seatsLine = ' ' + L('The cabinet would lose ' + mpsText(seats) + ' and keep ' + after + ' of ' + total + ' (a majority is ' + majority +
        (after >= majority ? '), still a majority' : ')') + '; the Sejm would then vote on a motion to dismiss it.',
        'Gabinet straci wtedy ' + mpsText(seats) + ' i zostanie mu ' + after + ' z ' + total + ' (większość to ' + majority +
        (after >= majority ? '), więc większość utrzyma' : ')') + '; w Sejmie stanie wtedy wniosek o odwołanie gabinetu.');
    }
    let risk;
    const ultimatum = agreement.ultimatum && agreement.ultimatum.status === 'open' ? agreement.ultimatum : null;
    if (c.kind === 'ultimatum' && ultimatum) {
      risk = L('Unless the promise is met or extended, ' + partner + ' ' + leaves + ' at the start of ' + rules.monthYear(ultimatum.due_at) + '.',
        'Jeśli obietnica nie zostanie spełniona albo przedłużona, ' + partner + ' ' + leaves + ' na początku ' +
        rules.monthYear(ultimatum.due_at, 'gen') + '.') + seatsLine;
    } else {
      const overdue = agreement.obligations.filter(o => overdueObligation(o, t));
      const perMonth = Math.min(20, 8 * overdue.reduce((n, o) => n + o.weight, 0));
      const tension = Math.round(agreement.tension);
      let pace = '';
      if (perMonth > 0) {
        const at = t + Math.max(1, Math.ceil((TENSION_ULTIMATUM - agreement.tension) / perMonth)) - 1;
        pace = L(' At ' + ULTIMATUM_THRESHOLD_TEXT + ' ' + partner + ' sets an ultimatum — at this pace at the start of ' + rules.monthYear(at + 1) +
          '; two months later it ' + leaves + '.',
          ' Jeśli tak dalej pójdzie, ' + partner + ' postawi ultimatum na początku ' + rules.monthYear(at + 1, 'gen') +
          '; dwa miesiące później ' + leaves + '.');
      }
      risk = L('Tension in the agreement: ' + tension + ' of 100; it rises by ' + perMonth + ' at each settlement while the promise is unmet.',
        (tension >= 60 ? 'Partner jest bliski zerwania' : tension >= 30 ? 'Partner jest coraz bardziej niezadowolony' : 'Partner jest na razie spokojny') + ' i co miesiąc będzie bardziej, dopóki obietnica nie zostanie spełniona.') +
        pace + seatsLine;
    }
    return {what: '<strong>' + L('What happened.', 'Co się stało.') + '</strong> ' + what,
      risk: '<strong>' + L('What is at stake.', 'Co grozi.') + '</strong> ' + risk};
  }

  // The four conditions of the one standard extension (9.3), each with its present value, for the option of the card.
  function extensionConditions(Q) {
    const S = Q.S, target = extensionTarget(Q);
    if (!target) return extensionStatus(Q).reason;
    const agreement = target.agreement, mark = ok => (ok ? ' ✓' : ' ✗');
    const rel = Math.round(relation(S, target.partner)), done = Math.round(100 * weightedFulfillment(agreement));
    const used = agreement.extensions_used > 0, redLine = agreement.history.some(h => h.kind === 'red_line_breach');
    return L('Conditions: relation with the partner at least 50 (now ' + rel + ')' + mark(rel >= 50) + '; at least half of the promises met (now ' +
      done + '%)' + mark(done >= 50) + '; no extension before' + mark(!used) + '; no red line crossed' + mark(!redLine) +
      '. The partner may still refuse.',
      'Warunki: dobre stosunki z partnerem' + mark(rel >= 50) + '; spełniona co najmniej połowa obietnic' + mark(done >= 50) + '; bez wcześniejszej prośby o zwłokę' + mark(!used) +
      '; bez złamanego warunku, którego partner nie przyjmie' + mark(!redLine) + '. Partner może mimo to odmówić.');
  }

  // Z — Koalicja: the coalition crisis is an urgent card of the Government deck; unanswered, the partner leaves at its date.
  rules.registerUrgentCard('polish_coalition_crisis', {active: Q => !!crisisCase(Q), deck: () => 'main.govt'});
  // Z — 1.27: the urgent card of the opposition's motion of no confidence.
  rules.registerUrgentCard('polish_gov_no_confidence', {active: Q => !!Q.S && noConfidenceAvailable(Q), deck: () => 'main.govt'});
  rules.registerCardDeadline('polish_coalition_crisis', Q => { const c = Q.S ? crisisCase(Q) : null; return c ? c.ultimatum.due_at - 1 : null; });
  rules.registerUrgentCard('polish_government_response', {active: Q => !!responseCase(Q),
    deck: Q => ppsStance(Q.S) === 'member' ? 'main.govt' : 'main.parliament'});
  rules.registerCardDeadline('polish_government_response', responseDeadline);

  return Object.freeze({
    ACTOR_PROFILE_ID: ACTOR_PROFILE_ID,
    PORTFOLIO_ALTERNATIVES: PORTFOLIO_ALTERNATIVES,
    PORTFOLIO_FALLBACKS: PORTFOLIO_FALLBACKS,
    MINORITY_CONCESSIONS: MINORITY_CONCESSIONS,
    CLUB_CONCESSIONS: CLUB_CONCESSIONS,
    budgetForecast: budgetForecast,
    minorityClubView: minorityClubView,
    candidateRole: candidateRole,
    roleAndName: roleAndName,
    POSTULATES: POSTULATES,
    TEST_PROGRAMME: TEST_PROGRAMME,
    LIST_OPTIONS: LIST_OPTIONS,
    LIST_ORDER: LIST_ORDER,
    listNameText: listNameText,
    LIST_PROFILE_ID: LIST_PROFILE_ID,
    BROAD_CONFIGURATIONS: BROAD_CONFIGURATIONS,
    profileOf: profileOf,
    addObligation: addObligation,
    setFulfillment: setFulfillment,
    weightedFulfillment: weightedFulfillment,
    settleAgreements: settleAgreements,
    leaveCabinet: leaveCabinet, majorityWithout: majorityWithout, recountCabinet: recountCabinet,
    // Z — 2.22: the communists elected in a fair election in a cabinet of PPS.
    settleBroadCoalition: settleBroadCoalition, broadBreaks: broadBreaks, broadBroken: broadBroken, BROAD_BREAK: BROAD_BREAK, settleKppPartner: settleKppPartner, kppSupportView: kppSupportView, kppFrontLine: kppFrontLine, KPP_POPULAR_FRONT_AT: KPP_POPULAR_FRONT_AT,
    competingOffer: competingOffer,
    electionReminder: electionReminder,
    electionEndsChapter: electionEndsChapter,
    piastSplit: piastSplit,
    piastDissidents: piastDissidents,
    militaryCaseOpen: militaryCaseOpen,
    pilsudskiAligned: pilsudskiAligned,
    ppsSupportAgreement: ppsSupportAgreement,
    cabinetFalls: cabinetFalls, cabinetResigns: cabinetResigns,
    constructiveVoteRequired: constructiveVoteRequired,
    programmeObligations: programmeObligations,
    minorityObligation: minorityObligation,
    breachConstraint: breachConstraint,
    ppsResponsible: ppsResponsible,
    overdueObligation: overdueObligation,
    liveObligation: liveObligation,
    findObligation: findObligation,
    seatsOf: seatsOf,
    majorityRequired: majorityRequired,
    ppsBound: ppsBound,
    cabinetAsOffer: cabinetAsOffer,
    commitSupport: commitSupport,
    SEGMENTS: SEGMENTS,
    ACTOR_PROFILES: ACTOR_PROFILES,
    dismissalSupportStatus: dismissalSupportStatus,
    dismissalBallot: dismissalBallot,
    decideDismissal: decideDismissal,
    voteUnansweredMotion: voteUnansweredMotion,
    ppsStance: ppsStance,
    partnerAgreement: partnerAgreement,
    ppsAgreements: ppsAgreements,
    responseCase: responseCase,
    convinceStatus: convinceStatus,
    convinceChance: convinceChance,
    convinceCabinet: convinceCabinet,
    CONVINCE_COST: CONVINCE_COST,
    responseDeadline: responseDeadline,
    responsePromises: responsePromises,
    responseBrief: responseBrief,
    extensionConditions: extensionConditions,
    againstNaczelnik: againstNaczelnik,
    AGAINST_NACZELNIK: AGAINST_NACZELNIK,
    headCandidate: headCandidate,
    supportCardAvailable: supportCardAvailable, supportCardCause: supportCardCause, tolerationOpenEnded: tolerationOpenEnded, outsiderMotionOpen: outsiderMotionOpen,
    conditionThreat: conditionThreat, supportConditionStatus: supportConditionStatus, supportCondition: supportCondition,
    supportLeverageText: supportLeverageText, reassureTargets: reassureTargets, reassureStatus: reassureStatus, reassureCabinet: reassureCabinet,
    REASSURE_RELATION: REASSURE_RELATION,
    legalCompetingDue: legalCompetingDue, legalOppositionClubs: legalOppositionClubs,
    sanacjaCabinet: sanacjaCabinet, imposedCabinet: imposedCabinet, revolutionCabinet: revolutionCabinet, pmName: pmName, cabinetPl: cabinetPl, cabinetEn: cabinetEn,
    campName: campName,
    syncCampLabel: syncCampLabel,
    coalitionCardAvailable: coalitionCardAvailable,
    concessionStatus: concessionStatus,
    coalitionConcession: coalitionConcession,
    coalitionTensionText: coalitionTensionText,
    CONCESSION_TENSION: CONCESSION_TENSION,
    CONCESSION_LEFT_DISSENT: CONCESSION_LEFT_DISSENT,
    supportProvocation: supportProvocation,
    supportReason: supportReason,
    supportOptionStatus: supportOptionStatus,
    governmentNeed: governmentNeed,
    majorityWithoutPPS: majorityWithoutPPS,
    demandEvaluators: demandEvaluators,
    supportDemand: supportDemand,
    answerThreat: answerThreat,
    withdrawSupport: withdrawSupport,
    withdrawOutcomeKind: withdrawOutcomeKind,
    withdrawOutcomeText: withdrawOutcomeText,
    maintainSupport: maintainSupport,
    extensionStatus: extensionStatus,
    requestExtension: requestExtension,
    answerMotion: answerMotion,
    brokerStatus: brokerStatus,
    brokerCoalition: brokerCoalition,
    listWindow: listWindow,
    listStatus: listStatus,
    proposeList: proposeList,
    listAgreementAvailable: listAgreementAvailable,
    listEventDue: listEventDue, listShown: listShown, anyListShown: anyListShown, LIST_SHOWN: LIST_SHOWN, relationHeld: relationHeld, RELATION_HOLD: RELATION_HOLD, defaultClaim: defaultClaim,
    deckReasons: deckReasons,
    listGoAlone: listGoAlone,
    listRetryPossible: listRetryPossible,
    listEventView: listEventView,
    alliancesFor: alliancesFor,
    fulfilledJointObligations: fulfilledJointObligations,
    agreementsDisplay: agreementsDisplay,
    describeAnswers: describeAnswers,
    recordSpeakerOutcome: recordSpeakerOutcome,
    describeParty: describeParty,
    chapterOneMemberStatus: chapterOneMemberStatus, settleRelations: settleRelations, RELATION_DRIFT: RELATION_DRIFT, skrzynskiReason: skrzynskiReason, portfolioStatusFor: portfolioStatusFor,
    historicalCabinet: historicalCabinet,
    NAME_GEN_PL: NAME_GEN_PL,
    reasonText: reasonText,
    PORTFOLIOS: PORTFOLIOS,
    PORTFOLIO_NAMES: PORTFOLIO_NAMES,
    PORTFOLIO_SHORT: PORTFOLIO_SHORT,
    PROGRAMME_ONLY_TOPICS: PROGRAMME_ONLY_TOPICS,
    CONFIGURATIONS: CONFIGURATIONS,
    PPS_CONFIGURATIONS: PPS_CONFIGURATIONS,
    slUnited: slUnited, slSplit: slSplit, peasantsUnite: peasantsUnite,
    spUnited: spUnited, spSplit: spSplit, labourUnite: labourUnite,
    CANDIDATES: CANDIDATES,
    pilsudskiPremierAgreed: pilsudskiPremierAgreed,
    beginCrisisFormation: beginCrisisFormation,
    CANDIDATE_ORDER: CANDIDATE_ORDER,
    EXPERTS: EXPERTS,
    MINORITY_TERMS: MINORITY_TERMS,
    REFORM_STANCES: REFORM_STANCES,
    reformObjections: reformObjections,
    reformObjectionText: reformObjectionText,
    applyReformObjections: applyReformObjections,
    crisisCase: crisisCase,
    crisisStatus: crisisStatus,
    crisisChoose: crisisChoose,
    crisisView: crisisView,
    crisisResult: crisisResult,
    talksStatus: talksStatus,
    coalitionTalks: coalitionTalks,
    breakCoalition: breakCoalition,
    concessionFaction: concessionFaction,
    concessionFactionName: concessionFactionName,
    partyWords: partyWords,
    inWindow: inWindow,
    crisisState: crisisState,
    candidateStatus: candidateStatus,
    expertPeriodStatus: expertPeriodStatus,
    allocatePortfolios: allocatePortfolios,
    buildCabinetOffer: buildCabinetOffer,
    npcOffer: npcOffer,
    rightBarred: rightBarred,
    programmeStance: programmeStance,
    outsideObjections: outsideObjections,
    PATIENCE_LIMIT: PATIENCE_LIMIT,
    oppositionClubs: oppositionClubs,
    applyOutsideObjections: applyOutsideObjections,
    outsideObjectionsLine: outsideObjectionsLine,
    oppositionMotionDue: oppositionMotionDue,
    openOppositionMotion: openOppositionMotion,
    noConfidenceAvailable: noConfidenceAvailable,
    noConfidenceStatus: noConfidenceStatus,
    noConfidenceView: noConfidenceView,
    noConfidenceChoose: noConfidenceChoose,
    VOTE_AGAINST_BELOW: VOTE_AGAINST_BELOW,
    forecast: forecast,
    configurationStatus: configurationStatus,
    bestAlternativeScore: bestAlternativeScore,
    evaluateOffer: evaluateOffer,
    rankOf: rankOf,
    beginFormation: beginFormation,
    setDraft: setDraft,
    draftChoiceStatus: draftChoiceStatus,
    stabilisationTermsOpen: stabilisationTermsOpen,
    grabskiNeedsPps: grabskiNeedsPps,
    stabilisationTermsStatus: stabilisationTermsStatus,
    PROTECTION_TALKS: PROTECTION_TALKS,
    protectionFinancing: protectionFinancing,
    protectionTermsAnswer: protectionTermsAnswer,
    tolerationOfferStatus: tolerationOfferStatus,
    openTolerationOffer: openTolerationOffer,
    TOLERATION_MONTHS: TOLERATION_MONTHS,
    formationView: formationView,
    MINORITY_VOTE_OPPONENTS: MINORITY_VOTE_OPPONENTS,
    POST_ELECTION_OWN_SEATS: POST_ELECTION_OWN_SEATS,
    FORMATION_WEIGHTS: FORMATION_WEIGHTS,
    FORMATION_THRESHOLD: FORMATION_THRESHOLD,
    formationScoreParts: formationScoreParts,
    evaluateCabinetPartner: evaluateCabinetPartner,
    PORTFOLIO_COSTS: PORTFOLIO_COSTS,
    influencePoints: influencePoints,
    claimCost: claimCost,
    defaultClaim: defaultClaim,
    portfolioStatus: portfolioStatus,
    portfolioLine: portfolioLine,
    chooseCoalition: chooseCoalition,
    VARIANTS: VARIANTS,
    chooseVariant: chooseVariant,
    onlyOppositionLeft: onlyOppositionLeft,
    onlyOppositionView: onlyOppositionView,
    summarySkipped: summarySkipped,
    ppsVoteDecides: ppsVoteDecides,
    variantStatus: variantStatus,
    currentVariant: currentVariant,
    formationSteps: formationSteps,
    candidateOptions: candidateOptions,
    formationIntro: formationIntro,
    offerRecap: offerRecap,
    EXPERT_STANCES: EXPERT_STANCES,
    expertStance: expertStance,
    PPS_CANDIDATES: PPS_CANDIDATES,
    FACTION_CANDIDATE_STRENGTH: FACTION_CANDIDATE_STRENGTH,
    premierPart: premierPart,
    presidentKilled: presidentKilled,
    assessDraft: assessDraft,
    fallbackCabinet: fallbackCabinet,
    coalitionLine: coalitionLine,
    oppositionLine: oppositionLine,
    roleLine: roleLine,
    candidateNote: candidateNote,
    plainParties: plainParties,
    relationsWith: relationsWith,
    courseCost: courseCost,
    courseLine: courseLine,
    courseChange: courseChange,
    reformEffectText: reformEffectText,
    candidateShown: candidateShown,
    premierPartner: premierPartner,
    submitFormation: submitFormation,
    HESITATION: HESITATION, premierHesitates: premierHesitates, hesitationStatus: hesitationStatus, hesitationView: hesitationView, hesitationChoose: hesitationChoose,
    hesitationLine: hesitationLine, premierChance: premierChance, hesitationRecord: hesitationRecord, CENTRE_RELIEF: CENTRE_RELIEF, gatesOf: gatesOf, broadOpen: broadOpen,
    openCrisis: openCrisis,
    situationChanged: situationChanged,
    beginPostElectionFormation: beginPostElectionFormation,
    initiativeAvailable: initiativeAvailable,
    submitStatus: submitStatus,
    formationDue: formationDue,
    enterFormation: enterFormation,
    formationVisible: formationVisible,
    formationPending: formationPending,
    windowExpert: windowExpert, // Z — 1.54: for the tests of the premier in chapter II
    draftPortfolioChoice: draftPortfolioChoice,
    formationResultView: formationResultView,
    describeProgramme: describeProgramme,
    writeGovernmentMirrors: writeGovernmentMirrors,
    governmentDisplay: governmentDisplay,
    governmentFragility: governmentFragility,
    TOPICS: TOPICS,
    ACTOR_PROFILES: ACTOR_PROFILES,
    actorName: actorName,
    partyWords: partyWords,
    nextReformDemand: nextReformDemand,
    reformDemandName: reformDemandName,
    PARTNERS: PARTNERS,
    OUTREACH_COOLDOWN_MONTHS: OUTREACH_COOLDOWN_MONTHS,
    pairRelation: pairRelation,
    createActorsState: createActorsState,
    createGovernmentState: createGovernmentState,
    minorityBlocRelation: minorityBlocRelation,
    writeRelationMirrors: writeRelationMirrors,
    syncRelations: syncRelations,
    relation: relation,
    changeRelation: changeRelation,
    CHURCH: CHURCH,
    ensureChurch: ensureChurch,
    churchRelation: churchRelation,
    churchFriendly: churchFriendly,
    churchHostile: churchHostile,
    churchSpill: churchSpill,
    churchWords: churchWords,
    CHURCH_LINE: CHURCH_LINE,
    churchLine: churchLine,
    churchTruce: churchTruce,
    churchFaith: churchFaith,
    truceWarning: truceWarning,
    breakChurchTruce: breakChurchTruce,
    changeCredibility: changeCredibility,
    powerRecord: powerRecord,
    programFit: programFit,
    factionReaction: factionReaction,
    factionReactions: factionReactions,
    WITHDRAW_REACTIONS: WITHDRAW_REACTIONS,
    withdrawReactions: withdrawReactions,
    cabinetPolicyReverse: cabinetPolicyReverse,
    FACTION_IDS: FACTION_IDS,
    redLineViolations: redLineViolations,
    portfolioFit: portfolioFit,
    baseScore: baseScore,
    offerScore: offerScore,
    scaledAlternative: scaledAlternative,
    needFor: needFor,
    evaluatePartner: evaluatePartner,
    leverage: leverage,
    outreachStatus: outreachStatus,
    kppContactStatus: kppContactStatus,
    outreachAvailable: outreachAvailable,
    minorityTalkStatus: minorityTalkStatus,
    minorityTalk: minorityTalk,
    groupTalkStatus: groupTalkStatus,
    campTalkView: campTalkView,
    talkNamesView: talkNamesView,
    pilsudskiDead: pilsudskiDead,
    groupTalk: groupTalk,
    TALK_GROUPS: TALK_GROUPS,
    outreach: outreach,
    kppContact: kppContact,
    kppContactDecline: kppContactDecline,
    kppContactLastDecline: kppContactLastDecline,
    KPP_CONTACT_DECLINES: KPP_CONTACT_DECLINES,
  });
}));
