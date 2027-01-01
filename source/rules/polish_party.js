// Polish chapter party: money and membership, press, TUR, cooperatives, the trade-union
// branches, Milicja PPS and AS, the PPS factions, the party's declared line and its cards
// (docs/POLISH_IMPLEMENTATION_PLAN.md, stage 5; technical reference 9.5, 10.1–10.10, 13.1–13.5, 14.1).
//
// Plain JavaScript without dependencies, like polish_rules.js, whose clock, cooldowns and transactions it
// uses. `npm run build` copies it to out/html/; the page loads it after polish_projects.js as
// `window.PolishParty`, and Node tests load it with require(). Numbers marked P in the reference are
// taken as written; they are a working balance of the approved structure, not historical statistics.
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./polish_rules.js'), require('./polish_economy.js'), require('./polish_government.js'),
      require('./polish_projects.js'), require('./polish_electorate.js'));
  } else {
    root.PolishParty = factory(root.PolishRules, root.PolishEconomy, root.PolishGovernment, root.PolishProjects, root.PolishElectorate);
  }
}(typeof self !== 'undefined' ? self : this, function (rules, economy, government, projects, electorate) {
  'use strict';

  if (!rules || !economy || !government || !projects || !electorate) {
    throw new Error('PolishParty needs polish_rules.js, polish_economy.js, polish_government.js, polish_projects.js and polish_electorate.js first');
  }

  const copy = value => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
  const clip = (value, low, high) => Math.max(low, Math.min(high, value));
  const round = (value, digits) => Math.round(value * Math.pow(10, digits)) / Math.pow(10, digits);
  // Z — 0.84 (the user's note of 24 X 2026): the party's money is kept and shown to 0.1 R.
  const MONEY_DIGITS = 1;
  const T = rules.timeOf;
  const OK = Object.freeze({available: true, reason: ''});
  const no = reason => ({available: false, reason: reason});
  // Polish version (decision 2A): the texts of this module are written in both languages and L picks the current
  // one; numbers get a decimal comma in Polish (decision 6A).
  const L = rules.L;
  // Z — 0.84 (the user's note of 24 X 2026): the numbers of the texts are shown to 0.1 at most.
  const fmt = value => {
    const text = Math.abs(value) < 0.05 ? '0' : value.toFixed(1).replace(/\.0$/, '');
    return rules.getLanguage() === 'pl' ? text.replace('.', ',') : text;
  };

  // ---- Profiles and opening values (3.2, 13.1–13.3, 14.1) ---------------------------------------------

  const PARTY_PROFILE_ID = 'party_profile_v1';
  const FACTIONS = Object.freeze(['centrum', 'lewica', 'pilsudczycy']);
  // Z — 1.98 (stage 2 of chapter III, docs/POLISH_CHAPTER3_4_OUTLINE.md §3.5): the trade unionists, a fourth faction that exists only from its
  // creation in chapter III (PolishSecurity.settleCrisisOrganisations). Every list of the factions takes it in only when it is there, so the
  // chapters I and II keep their three factions (`factionIds`).
  // Z — 2.09 (decisions F1A–F6A of 26 XII 2026): the peasants of PPS („Chłopi”), a fifth faction that exists only once PSL „Wyzwolenie” has joined
  // PPS in chapter III (PolishSecurity.peasantsChoose, createPeasants).
  const EXTRA_FACTIONS = Object.freeze(['zwiazkowcy', 'chlopi']);
  const factionIds = factions => FACTIONS.concat(EXTRA_FACTIONS.filter(id => !!(factions && factions[id])));
  const FACTION_NAMES = Object.freeze({centrum: 'Centrum PPS', lewica: 'Lewica PPS', pilsudczycy: 'Piłsudczycy', zwiazkowcy: 'Związkowcy', chlopi: 'Chłopi'});
  // Z — 1.29: the genitive for „część …” in Polish (P1 of the wording review).
  const FACTION_GEN_PL = Object.freeze({centrum: 'Centrum PPS', lewica: 'Lewicy PPS', pilsudczycy: 'piłsudczyków', zwiazkowcy: 'związkowców', chlopi: 'chłopów'});
  const FACTION_AMONG_PL = Object.freeze({centrum: 'W Centrum PPS', lewica: 'W Lewicy PPS', pilsudczycy: 'Wśród piłsudczyków', zwiazkowcy: 'Wśród związkowców',
    chlopi: 'Wśród chłopów z PPS'});
  // Z — 1.90: the people of a faction („działacze Lewicy PPS”, „piłsudczycy”) for the sentences of the splits and the return.
  const FACTION_PEOPLE_PL = Object.freeze({centrum: 'działacze Centrum PPS', lewica: 'działacze Lewicy PPS', pilsudczycy: 'piłsudczycy', zwiazkowcy: 'związkowcy',
    chlopi: 'chłopi z PPS'});
  const FACTION_PEOPLE_PL_CAP = Object.freeze({centrum: 'Działacze Centrum PPS', lewica: 'Działacze Lewicy PPS', pilsudczycy: 'Piłsudczycy', zwiazkowcy: 'Związkowcy',
    chlopi: 'Chłopi z PPS'});
  const FACTION_NAMES_PL_NOM = Object.freeze({centrum: 'Centrum PPS', lewica: 'Lewica PPS', pilsudczycy: 'piłsudczycy', zwiazkowcy: 'związkowcy', chlopi: 'chłopi'});
  // The factions named in the plural („piłsudczycy zostają”, „związkowcy zostają”).
  const PLURAL_FACTIONS = Object.freeze(['pilsudczycy', 'zwiazkowcy', 'chlopi']);
  // Z — 1.60: a Sejm dissolved before an early election of chapter II (PolishSecurity) has no clubs to join.
  const sejmDissolved = S => !!(S.chapter_two && S.chapter_two.dissolution);
  const BRANCHES = Object.freeze(['industry', 'rail', 'farm_labour']);
  const BRANCH_NAMES = Object.freeze({industry: 'Industry', rail: 'Railways', farm_labour: 'Agricultural labour'});
  const BRANCH_NAMES_PL = Object.freeze({industry: 'Przemysł', rail: 'Kolej', farm_labour: 'Robotnicy rolni'});
  const branchName = id => L(BRANCH_NAMES[id], BRANCH_NAMES_PL[id]);
  // 'branży przemysłowej' and 'branżę przemysłową': the genitive or locative and the accusative of a branch in Polish.
  const BRANCH_PL_GENITIVE = Object.freeze({industry: 'przemysłowej', rail: 'kolejowej', farm_labour: 'robotników rolnych'});
  const BRANCH_PL_ACCUSATIVE = Object.freeze({industry: 'przemysłową', rail: 'kolejową', farm_labour: 'robotników rolnych'});
  // Z — 0.86 (the user's note of 24 X 2026, P): PPS was strongest in the towns, so the agricultural labourers' union starts weaker.
  // The unions have no funds of their own since Z — 0.86; the field `fund` stays at 0 for the records of older saves.
  const BRANCH_REACH = Object.freeze({industry: 20, rail: 20, farm_labour: 10});
  const DUES_MIN = 1;
  const DUES_MAX = 4;
  // Z — 2.44 (decision D4A): TUR has five levels (TUR_LEVELS).
  const TUR_MAX = 5;
  // H — the TUR's own 1929 publication confirms its foundation in January 1923 (PL-CONTENT-1922-1926-2026-09);
  // the pace of its levels is P (13.2). Z — 0.58 (the user's decision of 5 X 2026): the date does not block the founding;
  // PPS may found TUR from the start. Z — 0.91 (decision 1A of 24 X 2026): the unused date and the cadres left the state;
  // each level of TUR adds 5% to the work of the organisers (P). Z — 1.89 (decision 13B of 13 XII 2026): TUR is founded once and opens
  // every course at once and adds nothing to the work of the organisers by itself (its levels came back in 2.44).
  const TUR_ORGANISING = 0;
  // Z — 0.91 (decision 2A): a civic course raises the trust in PPS of its classes by 4, never above 70 from the courses (P).
  const TUR_TRUST = 4;
  // Z — 2.44 (decision D4A; PL-CARDS-2.44): the levels of TUR, one a year at most: the courses, the training of union activists, the youth
  // organisation (documented in 1929), the reading rooms in the villages and its own publishing house (gameplay simplifications, TBD).
  const TUR_LEVELS = Object.freeze([
    {cost: 2, name: ['Found TUR', 'Załóż Towarzystwo Uniwersytetu Robotniczego'],
      line: ['TUR opens its first branches and runs courses, thanks to which the voters trust PPS more. Later we can develop it once a year.',
        'TUR zakłada pierwsze oddziały i prowadzi kursy, dzięki którym wyborcy bardziej ufają PPS. Później możemy go rozwijać raz w roku.']},
    {cost: 2, name: ['Training for union activists', 'Szkolenia dla działaczy związkowych'], closed: ['its training for union activists', 'szkolenia TUR dla działaczy związkowych', 'je'],
      line: ['Our people learn to organise unions and to negotiate. From now on the organising of unions gives half as much again, and strikes succeed more easily.',
        'Nasi ludzie uczą się organizować związki i prowadzić rokowania. Odtąd organizowanie związków daje o połowę więcej, a strajki łatwiej się udają.']},
    {cost: 3, name: ['The Youth Organisation of TUR', 'Organizacja Młodzieży TUR'], closed: ['its Youth Organisation', 'Organizację Młodzieży TUR', 'ją'],
      line: ['Young workers get their own circles, sports clubs and excursions. Every year we gain members (+3), and a third fewer workers go over to the communists.',
        'Młodzi robotnicy dostają własne koła, kluby sportowe i wycieczki. Co roku przybywa nam członków (+3), a do komunistów odchodzi o jedną trzecią mniej robotników.']},
    {cost: 3, name: ['Reading rooms and courses in the villages', 'Czytelnie i kursy na wsi'], closed: ['its reading rooms in the villages', 'czytelnie TUR na wsi', 'je'],
      line: ['TUR reaches the peasants and the farm labourers. Our campaigns work better in the villages, and our relations with the peasant parties improve every year (+3).',
        'TUR dociera do chłopów i robotników rolnych. Nasze kampanie mocniej działają na wsi, a stosunki z partiami chłopskimi co roku się poprawiają (+3).']},
    {cost: 4, name: ['Its own publishing house', 'Własne wydawnictwo'], closed: ['its publishing house', 'wydawnictwo TUR', 'je'],
      line: ['TUR prints cheap books and pamphlets. Robotnik gains readers (+15), confiscations harm it half as much, and the courses can win us even more trust.',
        'TUR drukuje tanie książki i broszury. „Robotnik” zyskuje czytelników (+15), konfiskaty szkodzą mu o połowę mniej, a kursy mogą zdobyć nam jeszcze większe zaufanie.']},
  ]);
  const TUR_CADRES = Object.freeze({organising: 1.5, pressure: 5}), TUR_YOUTH = Object.freeze({members: 3, communists: 2 / 3});
  const TUR_VILLAGE = Object.freeze({relation: 3, campaign: 1.25}), TUR_REST = 12;
  // The share of the workers who still go over from PPS to the communists, and the pressure the trained activists add to a strike.
  const communistPull = S => (S && S.party_orgs && S.party_orgs.tur && S.party_orgs.tur.level >= 3 ? TUR_YOUTH.communists : 1);
  const turStrikePressure = S => (S && S.party_orgs && S.party_orgs.tur && S.party_orgs.tur.level >= 2 ? TUR_CADRES.pressure : 0);
  // Z — 2.44: the courses raise the trust up to 55, with TUR's own publishing house (level 5) up to 75 (70 until 2.43; P).
  const TUR_TRUST_CAP = 55, TUR_TRUST_CAP_FULL = 75;
  const turCap = S => (S.party_orgs.tur.level >= TUR_MAX ? TUR_TRUST_CAP_FULL : TUR_TRUST_CAP);
  const TUR_IMPULSE = 1; // Z — 1.30 (decision 5A): the small gain of a civic course or the education campaign at once
  const REACH_MULTIPLIER_CAP = 1.30; // 10.6: character of the party and TUR together
  // Z — 0.92 (the user's decision of 24 X 2026): one workers' consumer cooperative; it pays half of the strike pay (P).
  const COOPERATIVE_STRIKE_SHARE = 0.5;

  // 10.5: the synthetic opening line of PPS, not a reconstruction of its programme of January 1922. Stage 8 (8f): the
  // line on the Slavic minorities is territorial autonomy, as in the PPS bill of Niedziałkowski of October 1921
  // (HISTORICAL_SOURCES.md).
  const OPENING_STRATEGY = Object.freeze({direction: 'parliamentary_socialism', main_opponent: 'nationalist_right',
    pils_influence: 'conditional', form_of_power: 'parliamentarism', electoral_base: 'workers', economic_priorities: [],
    slavic_autonomy: 'regional_autonomy', jewish_cooperation: 'labour_only', ussr_stance: 'uncommitted'});

  function createPartyState(Q) {
    const unions = {};
    for (const id of BRANCHES) {
      // Stage 6: the lines of a strike call (10.3) and the causes of the branch's dissent.
      unions[id] = {id: id, reach: BRANCH_REACH[id], readiness: 25, trust: 50, autonomy: 60, dissent: 0, fatigue: 0, fund: 0,
        alignment: {legal_institutions: 50, strike: 50, agreed_end: 50}, agreements: [], strike: null, dissent_causes: []};
    }
    return {
      party_orgs: {
        profile_id: PARTY_PROFILE_ID,
        cash: Number(Q.resources) || 0,
        dues: clip(Math.round(Number(Q.dues) || 2), DUES_MIN, DUES_MAX),
        apparatus: {level: 1, member_index: 100, worker_support0: null, union_reach0: 20},
        press: {reach: 30, credibility: 60, format: 'party_journal', popular_adopted: false, campaigns: [], restrictions: []},
        tur: {level: 0, active_build: null, active_course: null, completed_courses: []},
        cooperatives: {founded_at: null},
        arrears: {apparatus: 0, press: 0, tur: 0, cooperatives: 0},
        last_ledger: null,
        mirror_base: {},
      },
      // Z — 0.89 (decisions 1, 2A and 3A of 24 X 2026): members and training (`militancy`, five levels); the fatigue, the
      // dissent, the repression, the alignment and the militarised mark of the Milicja left the state.
      militia: {strength: Math.max(0, Math.round(Number(Q.pps_militia_strength) || 200)),
        militancy: clip(Number(Q.pps_militia_militancy) || 0.10, 0, 1), stage: Q.pps_militia_stage === 2 ? 2 : 1,
        militarized_once: false, assignments: [], banned: false},
      unions: unions,
      faction_cases: {},
    };
  }

  // The PPS actor gets its factions and its line (10.1, 10.5): stored in S.actors.pps, with the inherited
  // fields Q.<faction>_strength, Q.<faction>_dissent and Q.dissent as mirrors.
  function createPpsActor(Q) {
    const factions = {};
    for (const id of FACTIONS) {
      factions[id] = {strength: Math.max(0, Number(Q[id + '_strength']) || 0), dissent: clip(Number(Q[id + '_dissent']) || 0, 0, 99),
        seats: 0, reactions: []};
    }
    normalizeFactions(factions);
    return {factions: factions, strategy: copy(OPENING_STRATEGY), strategy_history: [], reactions: []};
  }

  // Everything a new game adds to the state tree for the party (schema 6).
  function attachPartyState(Q) {
    const S = Q.S;
    Object.assign(S, createPartyState(Q));
    const actor = createPpsActor(Q);
    Object.assign(S.actors.pps, actor);
    if (S.actors.relations.pilsudski === undefined) S.actors.relations.pilsudski = 60; // 3.2: relation PPS–Piłsudski 60
    government.ensureChurch(S); // Z — 1.79: the relation with the Church, 30 at the start
    S.actors.bund = {trust: 50, joint_actions: []}; // 5.5: an organisation, not a party
    S.actors.communist_cooperation = {trial_records: [], rules: {legal_vote: false, no_forced_merger: false, agreed_strike_end: false},
      rules_agreed: false, pps_internal_acceptance: {centrum: 50, lewica: 50, pilsudczycy: 50}, active_agreement: null};
    writeProgramme(S);
    S.party_orgs.apparatus.worker_support0 = ppsWorkerSupport(Q);
    S.party_orgs.apparatus.union_reach0 = averageUnionReach(S);
    writeMirrors(Q);
  }

  // The party state of stage 5 is there and belongs to a compatible save (19.3).
  const partyReady = Q => !!(Q && Q.S && !Q.polish_save_incompatible && Q.S.party_orgs && Q.S.militia && Q.S.unions &&
    Q.S.actors && Q.S.actors.pps && Q.S.actors.pps.factions);

  // ---- Factions: normalization, cohesion and reactions (10.1) -----------------------------------------

  function normalizeFactions(factions) {
    let total = 0;
    const ids = factionIds(factions);
    for (const id of ids) {
      factions[id].strength = Math.max(0, factions[id].strength);
      factions[id].dissent = clip(factions[id].dissent, 0, 99);
      total += factions[id].strength;
    }
    if (total > 0) for (const id of ids) factions[id].strength = 100 * factions[id].strength / total;
  }

  function factionsOf(S) {
    return S.actors.pps.factions;
  }

  // Q.dissent = min(0.95, Σ strength×dissent / 10000); cohesion = 100 × (1 − Q.dissent) (10.1).
  function partyDissent(S) {
    const f = factionsOf(S);
    // Z — 1.90: the discontent of a faction after its second split no longer counts (splinterRecord, spent).
    return Math.min(0.95, factionIds(f).reduce((n, id) => n + (f[id].spent ? 0 : f[id].strength * f[id].dissent), 0) / 10000);
  }

  function cohesion(S) {
    return 100 * (1 - partyDissent(S));
  }

  // ---- Z — 1.98 (stage 2 of chapter III, docs/POLISH_CHAPTER3_4_OUTLINE.md §3.5): the trade unionists ---------------------------------
  // A fourth faction of chapter III. It forms once the unions of PPS reach 60 or more in two of the three branches, and then it stays. It takes
  // 12 of strength: 8 from the Centre, 2 from the Left and 2 from the Piłsudczycy (at most half of a faction), with their seats in the club.
  // While it is calm (discontent below 30) the organising of the branches is a quarter stronger and a strike is surer; while it is discontented
  // (45 or more) a strike is weaker (PolishUnions.unionistsPressure). It dislikes an agreement with the KPP, the workers' councils, the
  // solidarity with the Soviet state and the cuts of a cabinet with PPS. Game values (P).
  const UNIONISTS = Object.freeze({reach: 60, branches: 2, take: Object.freeze({centrum: 8, lewica: 2, pilsudczycy: 2}), dissent: 10,
    organising: 1.25, calm: 30, kpp_agreement: 8});
  const unionistsHere = S => {
    const f = S && S.actors && S.actors.pps && S.actors.pps.factions && S.actors.pps.factions.zwiazkowcy;
    return !!f && !f.spent;
  };
  const unionistsOrganising = S => (unionistsHere(S) && S.actors.pps.factions.zwiazkowcy.dissent < UNIONISTS.calm ? UNIONISTS.organising : 1);
  function unionistsDue(S) {
    if (!S || !S.unions || !S.actors || !S.actors.pps || !S.actors.pps.factions || S.actors.pps.factions.zwiazkowcy) return false;
    return BRANCHES.filter(b => S.unions[b] && S.unions[b].reach >= UNIONISTS.reach).length >= UNIONISTS.branches;
  }
  function createUnionists(Q) {
    syncMirrors(Q);
    const S = Q.S, f = factionsOf(S);
    if (!unionistsDue(S)) return null;
    const taken = {};
    let strength = 0;
    for (const id of FACTIONS) {
      const take = Math.min(UNIONISTS.take[id], Math.max(0, f[id].strength) / 2);
      taken[id] = take;
      f[id].strength -= take;
      strength += take;
    }
    f.zwiazkowcy = {strength: strength, dissent: UNIONISTS.dissent, seats: 0, reactions: []};
    normalizeFactions(f);
    const cc = S.actors.communist_cooperation;
    if (cc && cc.pps_internal_acceptance && cc.pps_internal_acceptance.zwiazkowcy === undefined) cc.pps_internal_acceptance.zwiazkowcy = cc.pps_internal_acceptance.centrum;
    // The club: the unionists take their MPs from the factions that gave them strength, by largest remainders (ties by ID).
    const club = ppsClub(S);
    if (club && club.faction_seats) {
      const want = strength > 0 ? Math.round(club.seats * strength / 100) : 0;
      const rows = FACTIONS.map(id => ({id: id, exact: strength > 0 ? want * taken[id] / strength : 0}));
      const moved = {};
      let n = 0;
      for (const r of rows) { moved[r.id] = Math.min(club.faction_seats[r.id] || 0, Math.floor(r.exact)); n += moved[r.id]; }
      rows.sort((a, b) => (b.exact - Math.floor(b.exact)) - (a.exact - Math.floor(a.exact)) || (a.id < b.id ? -1 : 1));
      for (const r of rows) {
        if (n >= want) break;
        if ((club.faction_seats[r.id] || 0) > moved[r.id]) { moved[r.id] += 1; n += 1; }
      }
      for (const id of FACTIONS) club.faction_seats[id] = (club.faction_seats[id] || 0) - moved[id];
      club.faction_seats.zwiazkowcy = n;
    }
    if (Array.isArray(Q.factions) && Q.factions.indexOf('zwiazkowcy') < 0) Q.factions = Q.factions.concat(['zwiazkowcy']);
    S.history.reasons.push({t: Q.time, kind: 'unionists_founded', strength: round(strength, 4), taken: taken});
    writeMirrors(Q);
    return f.zwiazkowcy;
  }

  // ---- Z — 2.09 (decisions F1A–F6A of 26 XII 2026): the faction „Chłopi” -----------------------------------------------------------------
  // When PSL „Wyzwolenie” joins PPS (PolishSecurity.peasantsChoose), its MPs and activists form a fifth faction. Its strength is the share of its MPs
  // in the joint club, taken from the other factions in proportion (F2A); it starts calm. It likes the land reform, the worker-peasant line and
  // good relations with PSL „Piast”, and dislikes the communists, the Soviet model and the councils, the pact with the Lewiatan and the
  // party of the towns (F3A, PolishSecurity.peasantsMonth); while it is there it pushes the scale of the base towards the worker-peasant pole
  // (F5A). Its demand to accept the cooperation with the communists starts at the lowest of the other factions. Game values (P; PL-CARDS-2.09).
  // Z — 2.09 (the user's decision of 27 XII 2026): the strength of the peasants is at most 40 when the faction is founded.
  const PEASANTS_FACTION = Object.freeze({dissent: 10, cap: 40});
  function createPeasants(Q, seats) {
    syncMirrors(Q);
    const S = Q.S, f = factionsOf(S);
    if (f.chlopi || !(seats > 0)) return null;
    const club = ensureFactionSeats(Q);
    const before = club ? club.seats : 0;
    const strength = Math.min(PEASANTS_FACTION.cap, 100 * seats / (before + seats));
    for (const id of factionIds(f)) f[id].strength = f[id].strength * (100 - strength) / 100;
    f.chlopi = {strength: strength, dissent: PEASANTS_FACTION.dissent, seats: 0, reactions: []};
    normalizeFactions(f);
    const cc = S.actors.communist_cooperation;
    if (cc && cc.pps_internal_acceptance && cc.pps_internal_acceptance.chlopi === undefined) {
      const known = Object.keys(cc.pps_internal_acceptance).map(id => cc.pps_internal_acceptance[id]).filter(v => Number.isFinite(v));
      cc.pps_internal_acceptance.chlopi = known.length ? Math.min.apply(null, known) : 0;
    }
    if (club) {
      club.seats += seats;
      club.faction_seats.chlopi = seats;
    }
    if (Array.isArray(Q.factions) && Q.factions.indexOf('chlopi') < 0) Q.factions = Q.factions.concat(['chlopi']);
    S.history.reasons.push({t: Q.time, kind: 'peasants_faction_founded', strength: round(strength, 4), seats: seats});
    writeMirrors(Q);
    return f.chlopi;
  }
  // ---- Z — 2.10 (decision 3 of 27 XII 2026, the user's answer: they stay and only weaken): the Piłsudczycy after the death of the Marshal --
  // At the entry of chapter IV half of the strength of the Piłsudczycy goes to the Centre, with half of their MPs in the club (rounded down);
  // the faction stays in the party. Nothing when it is spent or empty. Game values (P; PL-CARDS-2.10).
  const PILSUDCZYCY_AFTER_DEATH = 0.5;
  function weakenPilsudczycy(Q) {
    syncMirrors(Q);
    const S = Q.S, f = factionsOf(S), p = f.pilsudczycy;
    if (!p || p.spent || !(p.strength > 0) || !f.centrum) return null;
    const moved = p.strength * PILSUDCZYCY_AFTER_DEATH;
    p.strength -= moved;
    f.centrum.strength += moved;
    normalizeFactions(f);
    const club = ppsClub(S);
    let seats = 0;
    if (club && club.faction_seats && club.faction_seats.pilsudczycy > 0) {
      seats = Math.floor(club.faction_seats.pilsudczycy * PILSUDCZYCY_AFTER_DEATH);
      club.faction_seats.pilsudczycy -= seats;
      club.faction_seats.centrum = (club.faction_seats.centrum || 0) + seats;
    }
    S.history.reasons.push({t: Q.time, kind: 'pilsudczycy_after_death', strength: round(moved, 4), seats: seats});
    writeMirrors(Q);
    return {strength: round(moved, 4), seats: seats};
  }
  const peasantsHere = S => {
    const f = S && S.actors && S.actors.pps && S.actors.pps.factions && S.actors.pps.factions.chlopi;
    return !!f && !f.spent;
  };
  // A slow drift of the strength of one faction (the Left in the crisis of chapter III): no discontent and no reaction, one normalization.
  function factionDrift(Q, factionId, delta, cause) {
    syncMirrors(Q);
    const S = Q.S, f = factionsOf(S)[factionId];
    if (!f || !delta) return null;
    f.strength = Math.max(0, f.strength + delta);
    normalizeFactions(factionsOf(S));
    S.history.reasons.push({t: Q.time, kind: 'faction_drift', faction: factionId, delta: delta, cause: cause});
    writeMirrors(Q);
    return f;
  }

  // One political reaction of a faction, with its cause (10.1, 10.2): the core is PolishGovernment.factionReaction,
  // shared with the projects and agreements; here the mirror fields are taken over first and written after.
  function factionReaction(Q, factionId, change, cause) {
    syncMirrors(Q);
    const f = government.factionReaction(Q, factionId, change, cause);
    writeMirrors(Q);
    return f;
  }

  // ---- Mirrors of the inherited fields -------------------------------------------------------------------

  const MIRROR_FIELDS = Object.freeze(['resources', 'dues', 'pps_militia_strength', 'pps_militia_militancy']
    .concat(FACTIONS.map(id => id + '_strength'), FACTIONS.map(id => id + '_dissent')));

  // Inherited scenes that are still reachable write the mirror fields. Their changes are taken over here,
  // so every value has one owner and nothing is lost or counted twice (as for relations in stage 3).
  function syncMirrors(Q) {
    if (!partyReady(Q)) return;
    const S = Q.S, base = S.party_orgs.mirror_base;
    if (S.actors.pps.factions) ensureFactionSeats(Q);
    if (!Object.keys(base).length) { writeMirrors(Q); return; }
    const delta = field => {
      const d = Number(Q[field]) - base[field];
      return Number.isFinite(d) && Math.abs(d) > 1e-9 ? d : 0;
    };
    const changes = [];
    const cash = delta('resources');
    if (cash) { S.party_orgs.cash = Math.max(0, S.party_orgs.cash + cash); changes.push(['resources', cash]); }
    const dues = delta('dues');
    if (dues) { S.party_orgs.dues = clip(Math.round(S.party_orgs.dues + dues), DUES_MIN, DUES_MAX); changes.push(['dues', dues]); }
    const people = delta('pps_militia_strength');
    if (people) { S.militia.strength = Math.max(0, Math.round(S.militia.strength + people)); changes.push(['pps_militia_strength', people]); }
    const militancy = delta('pps_militia_militancy');
    if (militancy) { S.militia.militancy = clip(S.militia.militancy + militancy, 0, 1); changes.push(['pps_militia_militancy', militancy]); }
    let factionsChanged = false;
    for (const id of factionIds(factionsOf(S))) {
      const s = delta(id + '_strength'), d = delta(id + '_dissent');
      if (s) { factionsOf(S)[id].strength += s; factionsChanged = true; changes.push([id + '_strength', s]); }
      // Z — 1.95: the inherited scenes cannot raise the discontent of a faction that has split twice either.
      if (d) { factionsOf(S)[id].dissent = factionsOf(S)[id].spent ? 0 : clip(factionsOf(S)[id].dissent + d, 0, 99); factionsChanged = true; changes.push([id + '_dissent', d]); }
    }
    if (factionsChanged) normalizeFactions(factionsOf(S));
    for (const [field, value] of changes) S.history.reasons.push({t: Q.time, kind: 'party_legacy_write', field: field, delta: value});
    writeMirrors(Q);
  }

  function writeMirrors(Q) {
    if (!partyReady(Q)) return;
    const S = Q.S, orgs = S.party_orgs, militia = S.militia, base = orgs.mirror_base;
    // Z — 0.78 (decision 1A): the party's cash is kept as the page shows it after every change; since Z — 0.84 (the user's
    // note of 24 X 2026) to 0.1 R.
    orgs.cash = Math.max(0, round(orgs.cash, MONEY_DIGITS));
    Q.resources = orgs.cash;
    Q.dues = orgs.dues;
    Q.pps_militia_strength = militia.strength;
    // Z — 2.43: the warning of the options that are sharp means.
    rules.sharpMirrors(Q);
    Q.pps_militia_militancy = round(militia.militancy, 4);
    Q.pps_militia_stage = militia.stage;
    // Z — 2.06: during the civil war the Milicja is the Gwardia Ludowa.
    Q.pps_militia_name = militia.people_army ? 'Gwardia Ludowa' : militia.stage === 2 ? 'Akcja Socjalistyczna' : 'Milicja PPS';
    Q.akcja_socjalistyczna_formed = militia.stage === 2 ? 1 : 0;
    Q.pps_militia_banned = militia.banned ? 1 : 0;
    Q.rb_strength = militia.strength;
    Q.rb_militancy = Q.pps_militia_militancy;
    Q.rb_strength_compat_base = Q.rb_strength;
    Q.rb_militancy_compat_base = Q.rb_militancy;
    const f = factionsOf(S);
    for (const id of factionIds(f)) {
      Q[id + '_strength'] = f[id].strength;
      Q[id + '_dissent'] = f[id].dissent;
    }
    Q.dissent = partyDissent(S);
    Q.dissent_percent = Q.dissent * 100;
    for (const field of MIRROR_FIELDS) base[field] = Number(Q[field]);
    // Z — 1.98: the mirrors of the trade unionists, only once the faction exists (the chapters I and II keep their fields).
    for (const id of EXTRA_FACTIONS) {
      if (!f[id]) continue;
      Q[id + '_present'] = f[id].spent ? 0 : 1;
      base[id + '_strength'] = Number(Q[id + '_strength']);
      base[id + '_dissent'] = Number(Q[id + '_dissent']);
    }
  }

  // ---- Money and membership (13.1) ---------------------------------------------------------------------

  function averageUnionReach(S) {
    return BRANCHES.reduce((n, id) => n + S.unions[id].reach, 0) / BRANCHES.length;
  }

  // PPS share among the workers, weighted by their mass (13.1): from the cells, or the class row before them.
  function ppsWorkerSupport(Q) {
    const S = Q.S;
    if (S && electorate.hasCells(S)) return electorate.classShare(S, 'workers', 'pps');
    const row = Q.parties.map(p => Math.max(0, Number(Q['workers_' + p]) || 0));
    const total = row.reduce((n, v) => n + v, 0);
    return total > 0 ? 100 * (Number(Q.workers_pps) || 0) / total : 0;
  }

  // Z — 0.86 (decision 6A of 24 X 2026): the unions no longer move the membership target; strong unions add to every collection
  // instead (since 2.44 to the yearly income, MONEY.unions). The half of the target that read their reach stays at its opening value.
  function memberTarget(Q) {
    const S = Q.S, apparatus = S.party_orgs.apparatus;
    const support0 = apparatus.worker_support0 || ppsWorkerSupport(Q) || 1;
    const ratio = (ppsWorkerSupport(Q) / support0 + 1) / 2;
    // Z — 1.98 (stage 2 of chapter III): in the crisis the unemployed stop paying their dues and leave the party: in chapter III the target
    // falls by 3 for each point of unemployment above 12%, by 45 at most (P; PL-CARDS-1.98).
    const crisis = rules.chapterNumber(S) >= 3 ? clip(3 * ((S.economy.unemployment || 0) - 12), 0, 45) : 0;
    // Z — 2.44 (decision D3A): the dues have no level any more.
    return clip(100 * ratio - crisis, 50, 150);
  }

  // ---- Z — 2.44 (stage 4 of the plan of repairs, approved on 1 I 2027; PL-CARDS-2.44): the money of the party ------------------------------
  // The card of the dues left the game. Every month the party gets a twelfth of its yearly income: the dues (6.5 a year with a membership of 100),
  // the unions (0.05 for each point of their average reach above 20, at most 2), the cooperative (0.5) and our people in the offices of the state
  // (1, STATE_MONEY); and it pays a twelfth of its fixed costs: „Robotnik” (0.5, a popular paper pays for itself), the Milicja (0.2 for each
  // 200 members, 0.2 more for the Akcja Socjalistyczna) and TUR (0.1 for each level). A party with less than half a unit at the end of the month
  // has an empty cash box: „Robotnik” loses a point of its reach, never below 15, and 20 people leave the Milicja, never below 200. Game values (P).
  const MONEY = Object.freeze({dues: 6.5, unions: 0.05, unions_floor: 20, unions_max: 2, cooperative: 0.5, posts: 1,
    press: 0.5, militia: 0.2, militia_unit: 200, guard: 0.2, tur: 0.1, empty: 0.5, empty_reach: 1, reach_floor: 15, empty_militia: 20, militia_floor: 200});
  function yearlyIncome(S) {
    return {dues: MONEY.dues * S.party_orgs.apparatus.member_index / 100,
      unions: clip(MONEY.unions * (averageUnionReach(S) - MONEY.unions_floor), 0, MONEY.unions_max),
      cooperative: cooperativeWorks(S) ? MONEY.cooperative : 0, posts: stateMoney(S).posts ? MONEY.posts : 0};
  }
  function yearlyCosts(S) {
    const m = S.militia, militia = m && !m.banned ? MONEY.militia * m.strength / MONEY.militia_unit + (m.stage === 2 ? MONEY.guard : 0) : 0;
    return {press: S.party_orgs.press.format === 'popular' ? 0 : MONEY.press, militia: militia, tur: MONEY.tur * S.party_orgs.tur.level};
  }
  const sumOf = o => Object.keys(o).reduce((n, k) => n + o[k], 0);
  // Z — 1.18 (decision A of 22 XI 2026): the party apparatus left the game; Z — 2.41 (A15): nothing reads its level any more
  // (S.party_orgs.apparatus stays in the state for the membership and for older saves).
  // Z — 0.78 (decision 1A of 8 X 2026): money is counted as the page shows it, so a shown "1" is really 1 and pays for an option of 1. Z — 2.44:
  // the cash box takes whole tenths (MONEY_DIGITS) and the rest waits for the next month (`money_rest`).
  function settleMoney(S, notes) {
    const orgs = S.party_orgs, m = S.militia, income = yearlyIncome(S), costs = yearlyCosts(S);
    const rest = (orgs.money_rest || 0) + (sumOf(income) - sumOf(costs)) / 12, whole = Math.trunc(round(10 * rest, 6)) / 10;
    orgs.cash = Math.max(0, round(orgs.cash + whole, 4));
    orgs.money_rest = round(rest - whole, 6);
    if (orgs.cash + 1e-9 < MONEY.empty) {
      if (orgs.press.reach > MONEY.reach_floor) orgs.press.reach = Math.max(MONEY.reach_floor, orgs.press.reach - MONEY.empty_reach);
      const leaves = !!m && !m.banned && m.strength > MONEY.militia_floor;
      if (leaves) m.strength = Math.max(MONEY.militia_floor, m.strength - MONEY.empty_militia);
      notes.push({kind: 'empty', militia: leaves});
    }
    return {income: income, costs: costs};
  }
  // The sentence of the cards: what comes in during a year and what the organisations cost.
  const INCOME_WORDS = Object.freeze({dues: ['the dues', 'składki'], unions: ['the unions', 'związki'], cooperative: ['the cooperative', 'spółdzielnia'],
    posts: ['our people in the offices', 'nasi ludzie na posadach']});
  const COST_WORDS = Object.freeze({press: ['Robotnik', '„Robotnik”'], militia: ['the Milicja', 'Milicja'], tur: ['TUR', 'TUR']});
  function moneyOfYear(S) {
    const income = yearlyIncome(S), costs = yearlyCosts(S), shown = (o, words) => Object.keys(o).filter(k => o[k] >= 0.05).map(k => L(words[k][0], words[k][1]));
    const a = shown(income, INCOME_WORDS), b = shown(costs, COST_WORDS), units = o => rules.units(round(sumOf(o), MONEY_DIGITS), 'resources', 'acc');
    return L('In a year ' + andJoin(a) + ' bring about ' + units(income), 'W ciągu roku ' + andJoin(a) + ' przynoszą ok. ' + units(income)) +
      (b.length ? L(', and ' + andJoin(b) + (b.length > 1 ? ' cost' : ' costs') + ' about ' + units(costs), ', a ' + andJoin(b) + (b.length > 1 ? ' kosztują' : ' kosztuje') + ' ok. ' + units(costs)) : '') + '.';
  }
  // Takes at most what the party has; the sum really paid.
  function payFrom(S, n) {
    const paid = Math.min(S.party_orgs.cash, n);
    S.party_orgs.cash = Math.max(0, round(S.party_orgs.cash - paid, 4));
    return paid;
  }

  // Z — 0.92: one workers' consumer cooperative, founded once (`founded_at`); an older save keeps its operating workers'
  // cooperative and loses the prepared ones and the village cooperatives.
  function cooperativeOf(S) {
    const coops = S.party_orgs.cooperatives;
    if (Array.isArray(coops.projects)) {
      const old = coops.projects.find(p => p.class_id === 'workers' && p.status === 'operating');
      S.party_orgs.cooperatives = {founded_at: old ? old.launched_at || 0 : null};
    }
    return S.party_orgs.cooperatives;
  }
  const cooperativeWorks = S => !!(S && S.party_orgs && S.party_orgs.cooperatives) && cooperativeOf(S).founded_at !== null;

  // Z — 0.90 (decision a of 24 X 2026): the party journal reaches at most 60, the popular paper 100 (with its +10).
  const PRESS_CAP = Object.freeze({party_journal: 60, popular: 100});
  const pressHit = (S, n) => (S.party_orgs.tur.level >= TUR_MAX ? n / 2 : n);
  // Z — 2.44 (decision D10): the readers of „Robotnik” follow the members and the support of PPS, half a point a month: a quarter of the
  // membership, the poll of PPS in points and 15 more with the publishing house of TUR.
  const READERS = Object.freeze({members: 0.25, step: 0.5, tur: 15});
  function settleReaders(Q) {
    const S = Q.S, press = S.party_orgs.press;
    const aim = clip(READERS.members * S.party_orgs.apparatus.member_index + 100 * (Number(Q.pps_normalized) || 0) + (S.party_orgs.tur.level >= TUR_MAX ? READERS.tur : 0), 0, 100);
    press.reach += clip(aim - press.reach, -READERS.step, READERS.step);
  }
  function pressEffective(S) {
    const press = S.party_orgs.press, t = S.turn.last_settled_time + 1;
    // Z — 2.44: with its own publishing house (level 5 of TUR) a confiscation costs „Robotnik” half of the readers.
    const penalty = pressHit(S, press.restrictions.filter(r => r.status === 'active' && t < r.expires_at).reduce((n, r) => n + r.reach_penalty, 0));
    const popular = press.format === 'popular';
    // Z — 2.42: more readers for a year once the government stops confiscating the paper (the deal before the second vote on the constitution).
    const relief = press.relief && t < press.relief.until ? press.relief.reach : 0;
    return {reach: clip(Math.min(PRESS_CAP[popular ? 'popular' : 'party_journal'], press.reach + (popular ? 10 : 0)) - penalty + relief, 0, 100),
      credibility: clip(press.credibility - (popular ? 5 : 0), 0, 100), penalty: penalty};
  }

  // One month of the party's own finances (13.1–13.4, 14.1), in step 6 of 4.2 after the economy and the flows, before the
  // agreements. Z — 0.56: only the membership moves here; the organisations work without upkeep — the press keeps its
  // reach and a build or a course of TUR advances every month.
  // Arrears of an older save are written off; Z — 0.89: so are the fields the Milicja no longer has; Z — 0.91: and those of TUR.
  function settleParty(Q, t) {
    const S = Q.S, orgs = S.party_orgs, militia = S.militia;
    // Membership approaches its target by 5% of the gap (13.1; the order of the approved M18 diagnostics).
    const apparatus = orgs.apparatus;
    const target = memberTarget(Q);
    apparatus.member_index = clip(apparatus.member_index + 0.05 * (target - apparatus.member_index), 0, 150);
    for (const key of Object.keys(orgs.arrears)) orgs.arrears[key] = 0;
    simplifyMilitia(militia);
    const press = orgs.press;
    for (const key of ['unpaid_months', 'paid_last', 'cases']) delete press[key];
    for (const key of ['cadres', 'available_from', 'prepared_campaigns']) delete orgs.tur[key];
    // Z — 0.90 (decision 5A): a confiscated issue nobody revealed costs the press credibility when the confiscation ends.
    for (const r of press.restrictions) {
      if (r.status !== 'active' || t + 1 < r.expires_at) continue;
      r.status = 'expired';
      if (r.confiscation && !r.revealed) changePressCredibility(S, PRESS_CREDIBILITY.unrevealed_confiscation);
    }
    // Z — 2.44: the income, the fixed costs, the readers, the cooperative in the crisis, the repressions of the sanacja and TUR.
    const notes = [], money = settleMoney(S, notes);
    settleReaders(Q);
    settleOrganisations(Q, t, notes);
    // Z — 1.37 (decision D2A): friendly relations with the KPP calm the Left of PPS a little every month.
    const lewica = S.actors.pps.factions && S.actors.pps.factions.lewica;
    if (lewica && !lewica.split && lewica.dissent > 0 && S.actors.relations.kpp >= KPP_CALM.relation) {
      government.factionReaction(Q, 'lewica', {dissent: -Math.min(KPP_CALM.lewica_dissent, lewica.dissent)}, {id: 'kpp_friendly:t' + t, kind: 'kpp_friendly', reverse: null});
    }
    const tur = orgs.tur;
    if (tur.active_build) {
      tur.active_build.paid_months += 1;
      if (tur.active_build.paid_months >= 2) {
        tur.level = tur.active_build.target_level;
        S.history.reasons.push({t: t, kind: 'tur_level', level: tur.level});
        tur.active_build = null;
      }
    }
    if (tur.active_course) {
      tur.active_course.paid_months += 1;
      if (tur.active_course.paid_months >= 2) completeCourse(Q, t);
    }
    cooperativeOf(S);
    settleStateMoney(Q, t);
    projects.etatismMonth(Q);
    settleSupport(Q, t, notes);
    settleSplinters(Q, t);
    // Since stage 6 the unions' own funds are settled by PolishUnions.beginMonth, before a strike draws on them
    // (14.1–14.2).
    orgs.last_ledger = {t: t, cash: round(orgs.cash, 4), member_index: round(apparatus.member_index, 4), member_target: round(target, 4),
      income: round(sumOf(money.income) / 12, 4), costs: round(sumOf(money.costs) / 12, 4)};
    return orgs.last_ledger;
  }

  // ---- Z — 2.44 (the user's order of 1 I 2027; PL-CARDS-2.44): the money of the state. Alternate history -----------------------------------
  // The card „Państwowe pieniądze” of the Government deck, once a year while PPS has ministries in a cabinet without the sanacja: the notices of
  // the ministries only in „Robotnik” (2 units, a risk of one in five), money from the discretionary fund (4 units for 1 unit of the budget, one in
  // three), people of the party in the offices (1 unit a year as long as we govern, credibility −3) or nothing. Each earlier payment raises the
  // risk by a sixth. The affair comes two to six months later, also after the cabinet: the card „Komisja śledcza”. Game values (P).
  const STATE_MONEY = Object.freeze({rest: 12, settled: 2, again: 1 / 6, delay: Object.freeze([2, 6]), notices: Object.freeze({gain: 2, risk: 0.2}),
    fund: Object.freeze({gain: 4, budget: 1, risk: 1 / 3}), posts: Object.freeze({credibility: -3}),
    admit: Object.freeze({credibility: -4}), blame: Object.freeze({credibility: -6, dissent: 3}), deny: Object.freeze({chance: 0.5, credibility: -12, partners: -5})});
  const STATE_MONEY_SCENE = 'polish_event_state_money';
  const stateMoney = S => (S.politics && S.politics.state_money) || {taken: [], posts: false, affair: null, last_t: null};
  function stateMoneyRecord(S) {
    if (!S.politics.state_money) S.politics.state_money = {taken: [], posts: false, affair: null, last_t: null};
    return S.politics.state_money;
  }
  // A cabinet with our ministers and a Sejm; never one of the sanacja, of a coup, of the revolution or of Moscow.
  function ministriesOurs(S) {
    const c = S.cabinet;
    return !!c && (c.status === 'active' || c.status === 'caretaker') && c.pps_mode === 'member' && !c.sanacja && !c.imposed && !c.trl && !c.soviet;
  }
  const sejmWorks = Q => !Q.sejm_election_in_progress && !(Q.S.chapter_two && Q.S.chapter_two.dissolution) && !(Q.S.cabinet && (Q.S.cabinet.trl || Q.S.cabinet.soviet));
  const affairOpen = S => { const r = stateMoney(S); return r.affair && !r.affair.answer ? r.affair : null; };
  const affairSum = S => stateMoney(S).taken.filter(x => !x.cleared).reduce((n, x) => n + x.amount, 0);
  function stateMoneyAvailable(Q) {
    const S = Q && Q.S;
    if (!partyReady(Q) || !S.politics || S.chapter.status === 'ended' || !ministriesOurs(S) || S.cabinet.status !== 'active' || !sejmWorks(Q) || affairOpen(S)) return false;
    const r = stateMoney(S);
    return Q.time - (S.cabinet.formed_at || 0) >= STATE_MONEY.settled && (r.last_t === null || Q.time - r.last_t >= STATE_MONEY.rest);
  }
  function stateMoneyStatus(Q, option) {
    if (!stateMoneyAvailable(Q)) return no(L('The card is closed.', 'Karta jest zamknięta.'));
    if (['notices', 'fund', 'posts'].indexOf(option) < 0) return no(L('Unknown option.', 'Nieznana opcja.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    return option === 'posts' && stateMoney(Q.S).posts ? no(L('Our people already hold the offices.', 'Nasi ludzie już zajmują te posady.')) : OK;
  }
  function stateMoneyView(Q) {
    const S = Q.S, M = STATE_MONEY;
    Q.pl_sm_again = stateMoney(S).taken.length ? 1 : 0;
    Q.pl_sm_notices_line = rules.monthCost(0) + L('The ministries pay for the printing of official notices, so the party gets ' + rules.units(M.notices.gain) + '. The risk of a scandal is small.',
      'Ministerstwa płacą za druk urzędowych ogłoszeń, więc partia dostaje ' + rules.units(M.notices.gain, 'resources', 'acc') + '. Ryzyko skandalu jest niewielkie.');
    Q.pl_sm_fund_line = rules.monthCost(M.fund.budget, 'budget') + L('The cabinet does not have to account for this fund in detail. The party gets ' + rules.units(M.fund.gain) + ', but the risk of a scandal is large.',
      'Z tego funduszu rząd nie musi się szczegółowo rozliczać. Partia dostaje ' + rules.units(M.fund.gain, 'resources', 'acc') + ', ale ryzyko skandalu jest duże.');
    Q.pl_sm_posts_line = rules.monthCost(0) + L('Our people get posts and give the party a part of their salaries, that is ' + rules.units(MONEY.posts) + ' a year, as long as we are in the cabinet. The press accuses us of handing out posts, so our credibility falls (' + signedNum(M.posts.credibility) + ').',
      'Nasi ludzie dostają posady i oddają partii część pensji, czyli ' + rules.units(MONEY.posts, 'resources', 'acc') + ' rocznie, dopóki jesteśmy w rządzie. Prasa zarzuca nam rozdawanie stanowisk, więc nasza wiarygodność spada (' + signedNum(M.posts.credibility) + ').');
    for (const option of ['notices', 'fund', 'posts']) Q['pl_sm_' + option + '_why'] = stateMoneyStatus(Q, option).reason;
  }
  function stateMoneyChoose(Q, option) {
    syncMirrors(Q);
    const status = stateMoneyStatus(Q, option);
    if (!status.available) throw new Error('stateMoneyChoose: ' + option + ': ' + status.reason);
    const S = Q.S, t = Q.time, r = stateMoneyRecord(S), M = STATE_MONEY;
    rules.commitMainAction(Q, 'government.state_money', {option: option, resource_cost: {R: 0}});
    r.last_t = t;
    let text;
    if (option === 'posts') {
      r.posts = true;
      government.changeCredibility(Q, 'state_money:posts:t' + t, M.posts.credibility, 'state_money');
      text = L('Our people take posts in the offices and give the party a part of their salaries.', 'Nasi ludzie obejmują posady w urzędach i oddają partii część pensji.');
    } else {
      const spec = M[option], chance = spec.risk + M.again * r.taken.length;
      S.party_orgs.cash = round(S.party_orgs.cash + spec.gain, 4);
      if (spec.budget) economy.changePool(S, -spec.budget, t, 'state_money', 'Money from the discretionary fund for the party', 'Pieniądze z funduszu dyspozycyjnego dla partii');
      r.taken.push({t: t, kind: option, amount: spec.gain, cleared: false});
      if (rules.roll(S, 'state_money:t' + t) < chance) {
        const months = M.delay[1] - M.delay[0] + 1;
        r.affair = {id: 'state_money:t' + t, due_at: t + M.delay[0] + Math.floor(months * rules.roll(S, 'state_money_delay:t' + t)), answer: null};
      }
      text = option === 'notices' ? L('The ministries print their notices only in Robotnik, and the party gets ' + rules.units(spec.gain) + '.',
        'Ministerstwa drukują ogłoszenia tylko w „Robotniku”, a partia dostaje ' + rules.units(spec.gain, 'resources', 'acc') + '.') :
        L('The party gets ' + rules.units(spec.gain) + ' from the discretionary fund.', 'Partia dostaje z funduszu dyspozycyjnego ' + rules.units(spec.gain, 'resources', 'acc') + '.');
    }
    S.history.reasons.push({t: t, kind: 'state_money', option: option, affair: !!affairOpen(S)});
    writeMirrors(Q);
    return result(Q, text);
  }
  // Once a month: the posts end with our place in the cabinet, and the affair is scheduled when its month comes.
  function settleStateMoney(Q, t) {
    const S = Q.S;
    if (!S.politics || !S.politics.state_money) return;
    if (S.politics.state_money.posts && !ministriesOurs(S)) S.politics.state_money.posts = false;
    const affair = affairOpen(S);
    if (affair && t + 1 >= affair.due_at) {
      S.politics.due = S.politics.due || {};
      S.politics.due[STATE_MONEY_SCENE] = affair.id;
    }
  }
  function stateAffairDue(Q) {
    const S = Q && Q.S, affair = S && S.politics ? affairOpen(S) : null;
    return !!affair && S.chapter.status !== 'ended' && Q.time >= affair.due_at && sejmWorks(Q) && !government.formationPending(Q) && !!S.politics.due && S.politics.due[STATE_MONEY_SCENE] === affair.id;
  }
  function stateAffairStatus(Q, choice) {
    if (!stateAffairDue(Q) || ['admit', 'blame', 'deny'].indexOf(choice) < 0) return no('');
    const sum = affairSum(Q.S);
    return choice === 'admit' && Q.S.party_orgs.cash + 1e-9 < sum ? no(L('Needs ' + rules.units(sum) + '.', 'Wymaga ' + rules.units(sum, 'resources', 'gen') + '.')) : OK;
  }
  const affairPartners = S => (ministriesOurs(S) ? [S.cabinet.party].concat(S.cabinet.partner_ids || []).filter((id, i, all) => id && id !== 'pps' && all.indexOf(id) === i && S.actors.relations[id] !== undefined) : []);
  function stateAffairView(Q) {
    const S = Q.S, M = STATE_MONEY, cost = n => L('Cost: ' + rules.units(n) + '. ', 'Koszt: ' + rules.units(n, 'resources', 'nom') + '. ');
    Q.pl_sa_admit_line = cost(affairSum(S)) + L('Our credibility falls (' + signedNum(M.admit.credibility) + ').', 'Nasza wiarygodność spada (' + signedNum(M.admit.credibility) + ').');
    Q.pl_sa_admit_why = stateAffairStatus(Q, 'admit').reason;
    Q.pl_sa_blame_line = cost(0) + L('The minister resigns, and the party declares that it knew nothing. Our credibility falls (' + signedNum(M.blame.credibility) + '), and the discontent of all the factions rises (' + signedNum(M.blame.dissent) + ').',
      'Minister podaje się do dymisji, a partia zapewnia, że o niczym nie wiedziała. Nasza wiarygodność spada (' + signedNum(M.blame.credibility) + '), a niezadowolenie wszystkich frakcji wzrasta (' + signedNum(M.blame.dissent) + ').');
    Q.pl_sa_deny_line = cost(0) + L('If the committee finds no evidence, the matter will die down. If it finds some, our credibility will fall sharply (' + signedNum(M.deny.credibility) + ')' + (affairPartners(S).length ? ', and our relations with the partners in the cabinet will worsen (' + signedNum(M.deny.partners) + ')' : '') + '.',
      'Jeśli komisja nie znajdzie dowodów, sprawa ucichnie. Jeśli je znajdzie, nasza wiarygodność mocno spadnie (' + signedNum(M.deny.credibility) + ')' + (affairPartners(S).length ? ', a stosunki z partnerami w rządzie się pogorszą (' + signedNum(M.deny.partners) + ')' : '') + '.');
  }
  function stateAffairChoose(Q, choice) {
    syncMirrors(Q);
    if (!stateAffairStatus(Q, choice).available) throw new Error('stateAffairChoose: ' + choice);
    const S = Q.S, t = Q.time, r = stateMoneyRecord(S), M = STATE_MONEY, affair = r.affair, cause = affair.id + ':' + choice;
    let text;
    if (choice === 'admit') {
      payFrom(S, affairSum(S));
      government.changeCredibility(Q, cause, M.admit.credibility, 'state_money');
      text = L('PPS admits what it did and returns the money. The committee ends its work, and our credibility falls (' + signedNum(M.admit.credibility) + ').',
        'PPS przyznaje się i zwraca pieniądze. Komisja kończy pracę, a nasza wiarygodność spada (' + signedNum(M.admit.credibility) + ').');
    } else if (choice === 'blame') {
      government.changeCredibility(Q, cause, M.blame.credibility, 'state_money');
      for (const id of factionIds(factionsOf(S))) government.factionReaction(Q, id, {dissent: M.blame.dissent}, {id: cause + ':' + id, kind: 'state_money', reverse: null});
      text = L('The minister resigns, and the committee stops at that. Many in the party think that he paid for a decision of the leadership.',
        'Minister podaje się do dymisji i komisja na tym poprzestaje. Wielu ludzi w partii uważa, że zapłacił za decyzję kierownictwa.');
    } else if (rules.roll(S, 'state_money_deny:' + affair.id) < M.deny.chance) {
      text = L('The committee finds no evidence, and the matter dies down.', 'Komisja nie znajduje dowodów i sprawa cichnie.');
    } else {
      government.changeCredibility(Q, cause, M.deny.credibility, 'state_money');
      const partners = affairPartners(S);
      for (const id of partners) government.changeRelation(Q, id, M.deny.partners, cause);
      text = L('The committee finds the receipts and publishes them. Our credibility falls sharply (' + signedNum(M.deny.credibility) + ')' + (partners.length ? ', and the partners in the cabinet trust us less (' + signedNum(M.deny.partners) + ')' : '') + '.',
        'Komisja znajduje pokwitowania i ogłasza je w prasie. Nasza wiarygodność mocno spada (' + signedNum(M.deny.credibility) + ')' + (partners.length ? ', a stosunki z partnerami w rządzie się pogarszają (' + signedNum(M.deny.partners) + ')' : '') + '.');
    }
    affair.answer = choice;
    affair.answered_at = t;
    for (const x of r.taken) x.cleared = true;
    S.history.reasons.push({t: t, kind: 'state_money_affair', choice: choice});
    writeMirrors(Q);
    return result(Q, text);
  }

  // ---- Z — 2.44: what happens to the organisations by itself --------------------------------------------------------------------------
  // In a January with unemployment above 20% the cooperative fails with a chance of one in eight. Every October from 1931, while the sanacja
  // governs and PPS is in opposition: fines (0.5), fewer readers (−5) and members (−4%); half as much again after a political strike or a clash
  // within a year, half as much with relations of 50 or more. When PPS goes beyond the limit of sharp means under the sanacja, the authorities
  // close the last level of TUR with a chance of one in three, never the first; it can be rebuilt at half the price. Game values (P).
  const COOPERATIVE_FALL = Object.freeze({unemployment: 20, chance: 1 / 8});
  const REPRESSION = Object.freeze({month: 10, from: rules.timeOf(1931, 10), fine: 0.5, readers: 5, members: 4, sharp: 1.5, mild: 0.5, relation: 50, months: 12});
  const TUR_CLOSING = 1 / 3;
  function settleOrganisations(Q, t, notes) {
    const S = Q.S, orgs = S.party_orgs, tur = orgs.tur, c = S.cabinet || {}, camp = !!c.sanacja && c.status !== 'ended';
    if (cooperativeWorks(S) && rules.monthOf(t + 1) === 1 && (S.economy.unemployment || 0) > COOPERATIVE_FALL.unemployment &&
        rules.roll(S, 'cooperative_fall:t' + t) < COOPERATIVE_FALL.chance) {
      cooperativeOf(S).founded_at = null;
      notes.push({kind: 'cooperative_fall'});
      S.history.reasons.push({t: t, kind: 'cooperative_fall'});
    }
    if (camp && c.pps_mode === 'opposition' && t + 1 >= REPRESSION.from && rules.monthOf(t + 1) === REPRESSION.month) {
      const sharp = (S.actors.pps.sharp_acts || []).some(a => a.points >= 2 && a.t > t - REPRESSION.months);
      const mild = !sharp && (S.actors.relations.bbwr !== undefined ? S.actors.relations.bbwr : S.actors.relations.pilsudski || 0) >= REPRESSION.relation, k = sharp ? REPRESSION.sharp : mild ? REPRESSION.mild : 1;
      const readers = Math.round(pressHit(S, REPRESSION.readers * k)), members = REPRESSION.members * k;
      orgs.press.reach = Math.max(0, orgs.press.reach - readers);
      orgs.apparatus.member_index *= 1 - members / 100;
      notes.push({kind: 'repression', readers: readers, members: members, fine: payFrom(S, REPRESSION.fine * k) > 0 ? k : 0, sharp: sharp, mild: mild});
      S.history.reasons.push({t: t, kind: 'sanacja_repression', factor: k});
    }
    if (camp && tur.level > 1 && rules.sharpOver(S, t) > 0 && rules.roll(S, 'tur_closing:t' + t) < TUR_CLOSING) {
      notes.push({kind: 'tur_closed', level: tur.level});
      tur.closed = tur.level;
      tur.level -= 1;
      S.history.reasons.push({t: t, kind: 'tur_level', level: tur.level, closed: true});
    }
    // The yearly gains of TUR, in September: new members through its youth organisation, better relations through its work in the villages.
    if (rules.monthOf(t + 1) === 9) {
      if (tur.level >= 3) orgs.apparatus.member_index = Math.min(150, orgs.apparatus.member_index + TUR_YOUTH.members);
      if (tur.level >= 4) for (const id of ['psl_wyzwolenie', 'psl_piast']) if (S.actors.relations[id] !== undefined) government.changeRelation(Q, id, TUR_VILLAGE.relation, 'tur_village');
    }
  }
  // A save from before 2.44 had TUR founded at its full level 3: it starts from the first of the five levels.
  function migrateMoney(Q) {
    const tur = Q && Q.S && Q.S.party_orgs && Q.S.party_orgs.tur;
    if (!tur || !(tur.level > 1) || tur.level_at !== undefined) return false;
    tur.level = 1;
    tur.active_build = null;
    tur.level_at = Q.time;
    return true;
  }
  const FINE_WORDS = Object.freeze({0.5: ['a quarter of a resource', 'ćwierć jednostki środków'], 1: ['half a resource', 'pół jednostki środków'], 1.5: ['three quarters of a resource', 'trzy czwarte jednostki środków']});
  const MONEY_NOTES = Object.freeze(['empty', 'cooperative_fall', 'repression', 'tur_closed']);
  function moneySentence(n) {
    if (n.kind === 'empty') return n.militia ? L('The cash box of the party is empty, so Robotnik loses readers and people leave the Milicja.', 'Kasa partii jest pusta, więc „Robotnik” traci czytelników, a z Milicji odchodzą ludzie.') :
      L('The cash box of the party is empty, so Robotnik loses readers.', 'Kasa partii jest pusta, więc „Robotnik” traci czytelników.');
    if (n.kind === 'cooperative_fall') return L('The consumer cooperative has failed, because the unemployed bought on credit and had nothing to repay it with.',
      'Spółdzielnia spożywców upadła, bo bezrobotni kupowali na kredyt i nie mieli z czego go spłacić.');
    if (n.kind === 'tur_closed') return L('After our sharp actions the authorities have closed a part of TUR: ' + TUR_LEVELS[n.level - 1].closed[0] + '. We can rebuild it at half the price.',
      'Po naszych ostrych wystąpieniach władze zamknęły ' + TUR_LEVELS[n.level - 1].closed[1] + '. Możemy ' + TUR_LEVELS[n.level - 1].closed[2] + ' odbudować za połowę ceny.');
    return (n.sharp ? L('After our sharp actions the repressions were harsher than usual. ', 'Po naszych ostrych wystąpieniach represje były surowsze niż zwykle. ') : '') +
      L('In the last year the censors confiscated Robotnik many times, its editors paid fines, and workers linked with PPS lost their jobs.',
        'W ostatnim roku cenzura wielokrotnie konfiskowała „Robotnika”, redaktorzy płacili grzywny, a robotnicy związani z PPS tracili pracę.') +
      L(' We have lost readers (−' + fmt(n.readers) + ') and members (−' + fmt(n.members) + '%)', ' Ubyło nam czytelników (−' + fmt(n.readers) + ') i członków (−' + fmt(n.members) + '%)') +
      (n.fine ? L(', and the fines cost the party ' + FINE_WORDS[n.fine][0], ', a grzywny kosztowały partię ' + FINE_WORDS[n.fine][1]) : '') + '.';
  }

  // Called once per settled month from post_event, for period t = settlement.t (4.2 step 6).
  function settleMonth(Q, settlement) {
    if (!partyReady(Q) || !settlement) return null;
    syncMirrors(Q);
    const clock = {time: Q.time, year: Q.year, month: Q.month};
    const t = settlement.t;
    Q.time = t; Q.year = rules.yearOf(t); Q.month = rules.monthOf(t);
    try {
      const ledger = settleParty(Q, t);
      settleRewards(Q, t);
      profileMonth(Q);
      // Z — 1.42: the portraits follow the composition of the Committee (Perl until III 1927, then Niedziałkowski).
      ckwPortraits(Q);
      updateFactionCases(Q, t);
      expireAdvisorEffects(Q.S, t + 1);
      return ledger;
    } finally {
      Q.time = clock.time; Q.year = clock.year; Q.month = clock.month;
      writeMirrors(Q);
    }
  }

  // ---- Expansion of reach: the character of the party and TUR (10.6, 13.2) ---------------------------

  // Environments of the character of the party: `workers` — the three branches and the workers' cells;
  // `workers_peasants` — also the peasants; `broad_democratic` — intelligentsia and petty bourgeoisie.
  function inEnvironment(S, target) {
    const base = S.actors.pps.strategy.electoral_base;
    if (target.kind === 'branch') return base === 'workers' || base === 'workers_peasants';
    const c = target.class_id;
    if (base === 'workers') return c === 'workers';
    if (base === 'workers_peasants') return c === 'workers' || c === 'rural';
    if (base === 'broad_democratic') return c === 'new_middle' || c === 'old_middle';
    return false;
  }

  function expansionMultiplier(S, target) {
    const value = 1 + (inEnvironment(S, target) ? 0.10 : 0) + TUR_ORGANISING * S.party_orgs.tur.level;
    return Math.min(REACH_MULTIPLIER_CAP, value);
  }

  // Z — 1.30 (decision 1A of 24 XI 2026, after the balance audit): an investment in a union branch adds 6 reach before the
  // multipliers instead of 15 (it was 11–15 times the organisational work of the agenda).
  const UNION_ORGANIZE_REACH = 6;
  const ORGANISED = Object.freeze({reach: 50, factor: 0.5});

  function expandBranch(S, branchId, amount) {
    const branch = S.unions[branchId];
    // Z — 1.07: unionism makes the unions grow a quarter faster. Z — 1.57 (3A): etatism makes them grow more slowly (a fifth to two fifths).
    const gain = amount * expansionMultiplier(S, {kind: 'branch', id: branchId}) * rules.profileFactor(S, 'unionism') *
      (1 - rules.profileBonus(S, 'etatism') / 2) * unionistsOrganising(S) *
      // Z — 2.44: the trained activists of TUR (level 2) organise half as well again, and a union that already reaches half of its branch grows half as fast.
      (S.party_orgs.tur.level >= 2 ? TUR_CADRES.organising : 1) * (branch.reach >= ORGANISED.reach ? ORGANISED.factor : 1);
    branch.reach = Math.min(100, branch.reach + gain);
    return gain;
  }

  // ---- Organisations of PPS: up to two investments in one action (13.5; card 5.1) --------------------

  const PACKAGES = Object.freeze({
    union_organize_industry: {org: 'unions', cost: 1, branch: 'industry', kind: 'organize'},
    union_organize_rail: {org: 'unions', cost: 1, branch: 'rail', kind: 'organize'},
    union_organize_farm_labour: {org: 'unions', cost: 1, branch: 'farm_labour', kind: 'organize'},
    // Z — 1.91 (decision 1C of 13 XII 2026, the user's note „Co nam to realnie daje?” and „nie widzę tradeoffu w rozwijaniu prasy i
    // założeniu TURu”): the distribution of the press left the card „Organizacje PPS”; the reach of the press changes only with the
    // format of „Robotnik” and with confiscations.
    tur: {org: 'tur', cost: 2, kind: 'build'},
    militia_recruit: {org: 'militia', cost: 1, kind: 'recruit'},
    militia_militarize: {org: 'militia', cost: 1, kind: 'militarize'},
    cooperative_workers: {org: 'cooperatives', cost: 2, kind: 'found'},
    // Z — 1.34 (the pair of unionism and the worker-peasant alliance): the farm labourers organised together with the peasant parties.
    union_organize_farm_joint: {org: 'unions', cost: 1, branch: 'farm_labour', kind: 'organize', joint: true},
  });
  // The joint organising reaches half as far again and improves the relations with both PSL by 2 (up to 75).
  const JOINT_ORGANIZE = Object.freeze({reach: 1.5, relation: 2, ceiling: 75});
  const PACKAGE_ORDER = Object.freeze(Object.keys(PACKAGES));
  // Z — 0.56 (item 4 of 5 X 2026): the union packages have a card of their own, party.union_investments; the other packages
  // stay in party.organizations. Unions are one organisation, so their card takes one package in one action.
  const UNION_CARD = 'party.union_investments', ORGANIZATIONS_CARD = 'party.organizations';
  const cardOfPackage = id => (PACKAGES[id].org === 'unions' ? UNION_CARD : ORGANIZATIONS_CARD);
  const ORG_NAMES = Object.freeze({unions: 'trade unions', press: 'the press', tur: 'TUR', militia: 'Milicja', cooperatives: 'a cooperative'});
  const ORG_NAMES_PL_ACCUSATIVE = Object.freeze({unions: 'związki zawodowe', press: 'prasę', tur: 'Towarzystwo Uniwersytetu Robotniczego', militia: 'Milicję', cooperatives: 'spółdzielnię'});
  const ORGANIZATIONS_COOLDOWN = 2;
  const SUBACTION_COOLDOWNS = Object.freeze({organize: 3, recruit: 2, militarize: 2});

  function packageCooldownKey(id) {
    const p = PACKAGES[id];
    if (p.kind === 'organize') return 'union.organize.' + p.branch;
    if (p.kind === 'recruit') return 'militia.recruit';
    if (p.kind === 'militarize') return 'militia.militarize';
    return null;
  }

  function waitReason(Q, key) {
    const wait = key ? rules.cooldownRemaining(Q, key) : 0;
    return wait > 0 ? L('Available again in ' + wait + (wait === 1 ? ' month.' : ' months.'),
      'Znów dostępne za ' + wait + ' ' + rules.plural(wait, 'miesiąc', 'miesiące', 'miesięcy') + '.') : '';
  }

  // One package on the state before the transaction; `spent` is what the other package of the same card
  // costs, so the reserve of Milicja is checked after all one-off expenses (13.5).
  function packageStatus(Q, id, spent) {
    const S = Q.S, p = PACKAGES[id];
    if (!p) return no(L('Unknown package.', 'Nieznany pakiet.'));
    const cash = S.party_orgs.cash - (spent || 0);
    const wait = waitReason(Q, packageCooldownKey(id));
    if (wait) return no(wait);
    // Z — 1.89 (decision 13B): TUR is founded once, without stages to build.
    if (p.org === 'tur' && (S.party_orgs.tur.level >= 1 || S.party_orgs.tur.active_build)) {
      return no(L('TUR already works.', 'Towarzystwo Uniwersytetu Robotniczego już działa.'));
    }
    if (cash + 1e-9 < p.cost) return no(L('Needs ' + rules.units(p.cost) + '.', 'Wymaga ' + rules.units(p.cost, 'resources', 'gen') + '.'));
    if (p.joint && !rules.pairActive(S, 'unionism', 'worker_peasant')) {
      return no(L('Only with the characteristics Unionism and the worker-peasant alliance.', 'Tylko przy charakterystykach „Uzwiązkowienie” i „Sojusz robotniczo-włościański”.'));
    }
    if (p.org === 'militia') {
      const m = S.militia;
      if (m.banned) return no(L('Milicja is banned.', 'Milicja jest zakazana.'));
      if (p.kind === 'militarize' && militiaLevel(m) >= MILITIA_LEVELS.length) return no(L('Its training is at the highest level, 5.', 'Jej wyszkolenie jest na najwyższym poziomie, 5.'));
      if (p.kind === 'recruit' && m.strength >= MILITIA_MAX) return no(L('Milicja has ' + MILITIA_MAX + ' members; the party cannot organise more.', 'Milicja ma ' + MILITIA_MAX + ' członków; więcej partia nie zorganizuje.'));
    }
    if (p.org === 'cooperatives' && cooperativeWorks(S)) return no(L('The cooperative already works.', 'Spółdzielnia już działa.'));
    return OK;
  }

  // Z — 1.87 (the user's note and decision 4A of 13 XII 2026): the card leaves the hand while none of its investments can be made at all —
  // TUR founded or building, the cooperative working; a lack of resources does not hide it. Z — 1.91 (decision 1C): the press is gone.
  function organizationsOpen(S) {
    const tur = S.party_orgs.tur;
    return (tur.level < 1 && !tur.active_build) || !cooperativeWorks(S);
  }
  // Z — 1.90 (decision 3A of 13 XII 2026): the Milicja is on this card too; the card stays while the Milicja can still grow or change.
  function organizationsAvailable(Q) {
    if (!partyReady(Q) || Q.S.chapter.status === 'ended') return false;
    if (rules.cooldownRemaining(Q, ORGANIZATIONS_CARD) > 0) return false;
    return organizationsOpen(Q.S) || militiaOpen(Q);
  }

  function unionInvestmentsAvailable(Q) {
    if (!partyReady(Q) || Q.S.chapter.status === 'ended') return false;
    return rules.cooldownRemaining(Q, UNION_CARD) === 0;
  }

  function selectionStatus(Q, ids, card) {
    const S = Q.S, owner = card || ORGANIZATIONS_CARD;
    if (ids.some(id => !PACKAGES[id] || cardOfPackage(id) !== owner)) return no(L('Unknown package.', 'Nieznany pakiet.'));
    if (owner === UNION_CARD && ids.length !== 1) return no(L('Choose one investment for the unions.', 'Wybierz jedną inwestycję w związki.'));
    if (!ids.length || ids.length > 2) return no(L('Choose one or two organisations.', 'Wybierz jedną albo dwie organizacje.'));
    if (ids.length === 2 && PACKAGES[ids[0]].org === PACKAGES[ids[1]].org) return no(L('The two packages must be for different organisations.', 'Oba pakiety muszą dotyczyć różnych organizacji.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    const total = ids.reduce((n, id) => n + PACKAGES[id].cost, 0);
    if (S.party_orgs.cash + 1e-9 < total) {
      return no(L('Needs ' + rules.units(total) + '; the party has ' + fmt(S.party_orgs.cash) + '.',
        'Wymaga ' + rules.units(total, 'resources', 'gen') + '; partia ma ' + fmt(S.party_orgs.cash) + '.'));
    }
    for (let i = 0; i < ids.length; i++) {
      const spent = ids.filter((other, j) => j !== i).reduce((n, other) => n + PACKAGES[other].cost, 0);
      const status = packageStatus(Q, ids[i], spent);
      if (!status.available) return status;
    }
    return OK;
  }

  // Z — 2.45 (point 3 of the approved proposal of 1 I 2027; P): the organising of the unions strengthens unionism once in twelve months, so that it
  // does not push etatism off the same scale month after month.
  const UNION_SEED_GAP = 12;
  function unionSeed(Q, points, cause) {
    const pps = Q.S.actors.pps, last = pps.union_seed_t;
    if (typeof last === 'number' && Q.time > last && Q.time - last < UNION_SEED_GAP) return 0;
    pps.union_seed_t = Q.time;
    return rules.seedProfile(Q, 'unionism', points, cause);
  }
  function applyPackage(Q, id) {
    const S = Q.S, p = PACKAGES[id], t = Q.time;
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - p.cost);
    const key = packageCooldownKey(id);
    if (key) S.cooldowns[key] = t + (p.kind === 'militarize' && S.militia.districts_at >= 0 ? 1 : SUBACTION_COOLDOWNS[p.kind]);
    // Z — 1.07: building the unions and the Milicja builds the characteristics of the party. Militarism grows more slowly (the
    // user's note: a steady building of the Milicja makes it ready in about a year, not in a few months).
    if (p.kind === 'organize') unionSeed(Q, 2, 'organize:' + p.branch);
    // Z — 1.57 (2A): the unions of industry are the unions of the towns.
    if (p.kind === 'organize' && p.branch === 'industry') rules.seedProfile(Q, 'urban', 1, 'organize:' + p.branch);
    if (p.kind === 'recruit') rules.seedProfile(Q, 'militarism', 0.5, 'militia_recruit');
    if (p.kind === 'militarize') rules.seedProfile(Q, 'militarism', 1.5, 'militia_training');
    if (p.kind === 'organize') {
      // Z — 1.69 (decision 5A of 9 XII 2026): the result names the strength of the organisation before and after, in words.
      const before = S.unions[p.branch].reach;
      expandBranch(S, p.branch, UNION_ORGANIZE_REACH * (p.joint ? JOINT_ORGANIZE.reach : 1));
      const change = strengthChange(before, S.unions[p.branch].reach);
      if (p.joint) {
        for (const party of ['psl_wyzwolenie', 'psl_piast']) {
          const up = Math.min(JOINT_ORGANIZE.relation, Math.max(0, JOINT_ORGANIZE.ceiling - S.actors.relations[party]));
          if (up > 0) government.changeRelation(Q, party, up, 'joint_organize');
        }
        return L('together with the peasant parties the organisation of the farm labour branch ' + change + ', and our relations with both PSL improve',
          'razem z ludowcami siła organizacji branży robotników rolnych ' + change + ', a stosunki z oboma PSL się poprawiają');
      }
      return L('the organisation of the ' + BRANCH_NAMES[p.branch].toLowerCase() + ' branch ' + change, 'siła organizacji branży ' + BRANCH_PL_GENITIVE[p.branch] + ' ' + change);
    }
    if (p.kind === 'build') {
      // Z — 1.69 (decision 1A of 9 XII 2026): TUR is founded, and each next level reached, at once — no two months of building.
      // An unfinished build of an older save still ends in the settlement of the month.
      // Z — 1.89 (decision 13B of 13 XII 2026): every course is open at once. Z — 2.44 (decision D4A): the first of five levels.
      const tur = S.party_orgs.tur;
      tur.level = 1;
      tur.level_at = t;
      S.history.reasons.push({t: t, kind: 'tur_level', level: tur.level});
      return L('TUR opens its first branches and can run its first courses', 'Towarzystwo Uniwersytetu Robotniczego zakłada pierwsze oddziały i może prowadzić pierwsze kursy');
    }
    if (p.kind === 'recruit') return recruit(Q);
    if (p.kind === 'militarize') return militarize(Q);
    if (p.kind === 'found') {
      cooperativeOf(S).founded_at = t;
      return L('the workers’ consumer cooperative starts work; from now on it pays half of the strike pay and gives the party a part of its profits',
        'robotnicza spółdzielnia spożywców zaczyna działać; odtąd płaci połowę zasiłku strajkowego i oddaje partii część zysków');
    }
    throw new Error('applyPackage: unknown package ' + id);
  }

  // The whole package is checked first, then the sum of R and 1 T are taken, then the effects and the
  // cooldowns are written; a missing R blocks the whole package, never half of it (13.5).
  function organizationsChoose(Q, ids, card) {
    syncMirrors(Q);
    const owner = card || ORGANIZATIONS_CARD;
    const status = selectionStatus(Q, ids, owner);
    if (!status.available) throw new Error('organizationsChoose: ' + status.reason);
    rules.commitMainAction(Q, owner, {selected_options: ids.slice(), resource_cost: {R: ids.reduce((n, id) => n + PACKAGES[id].cost, 0)}});
    const results = ids.map(id => applyPackage(Q, id));
    Q.S.cooldowns[owner] = Q.time + ORGANIZATIONS_COOLDOWN;
    writeMirrors(Q);
    // Z — 2.41 (R2 U38): the result says what happened, without „PPS inwestuje w …”.
    return result(Q, results.map(text => text.charAt(0).toUpperCase() + text.slice(1) + '.').join(' '));
  }

  // ---- Milicja PPS and AS (13.3–13.4; card 5.2) --------------------------------------------------------

  // Z — 0.89 (decisions 2A and 3A of 24 X 2026): the Milicja has members and a training of five levels; its force is
  // members ÷ 100 × training, × 1.2 as Akcja Socjalistyczna. A recruitment brings 150 members, a training (1 R, two months'
  // wait) one level, up to 800 members (the maximum of the approved table: 800 × 0.70 × 1.2 ≈ 6.7 F); AS needs 500 members and
  // level 3. Every free member answers a call; the discipline that lowers the
  // risk of a clash is fixed — 0.80 for the Milicja, 0.95 for AS (the hidden compliance of 10.3 left the Milicja).
  const MILITIA_LEVELS = Object.freeze([0.10, 0.25, 0.40, 0.55, 0.70]);
  const MILITIA_RECRUITS = 150, MILITIA_MAX = 800;
  // Z — 1.89 (decision 12A of 13 XII 2026): one expansion of the Milicja does what a recruitment and a training did together — 150 members
  // and one level of training — for 2 resources, the cost of both; the next one in two months (one month after the guard in the districts).
  const MILITIA_EXPAND = Object.freeze({cost: 2, cooldown: 2});
  const AS_LEVEL = 3, AS_MEMBERS = 500, AS_FACTOR = 1.2;
  // Z — 1.33 (militarism; the user's decision of 25 XI 2026): a one-off recruitment of former soldiers — 300 members at once, even
  // beyond the 800 of the ordinary recruitment (up to 1000), already trained (one level of training more); the Centre is uneasy
  // (+3) and the army grows suspicious (the pressure towards a coup +2). Cost 1.
  const VETERANS = Object.freeze({members: 300, max: 1000, cost: 1, centrum: 3, pressure: 2});
  // Z — 1.34 (the pair of militarism and radicalism): a joint self-defence with the communists — 200 members at once (up to 1000), the
  // relations with the KPP +5, the Centre +5 and the right +5; and a guard in the workers' districts — the workers of every branch are
  // readier to fight (+8) and from then on a training of the Milicja waits one month, not two. Each once, cost 1.
  const RED_GUARD = Object.freeze({members: 200, kpp: 5, centrum: 5, right: 5, cost: 1});
  const DISTRICTS = Object.freeze({readiness: 8, cost: 1});
  // Z — 1.59 (the pairs of the new poles of the scales; decision 1A of 4 XII 2026 and the three pairs the user added). Each once in the
  // game, for 1 resource and the month's action; the values are devices of the game (HISTORICAL_SOURCES: PL-PAIRS-1.59).
  // Nationalism and militarism: a joint training with Związek Strzelecki — one level of training at once, the Piłsudczycy calmer (−5)
  // and Piłsudski closer (+3), the Left of PPS angered (+4) and the clubs of the minorities further away (−3).
  const STRZELEC = Object.freeze({cost: 1, pilsudczycy: -5, pilsudski: 3, lewica: 4, minorities: -3});
  // The party of the towns and multinationality: joint actions with the Bund in the towns — the Jewish workers come closer (an impulse
  // one and a half times a TUR course), the Jewish club too (+5), and the national democrats move away (−5).
  // Radicalism and multinationality: a joint front with the Hromada and the communists for the self-determination of nations — the
  // Ukrainian and Belarusian peasants come closer (the same impulse), the KPP and the club of the other minorities too (+5); the right is
  // stirred (+5), the Piłsudczycy (+5) and the Centre (+3) are angered and Piłsudski moves away (−5); one time in three the police break
  // up the joint meetings (democracy −2, the Centre +3 more).
  // The party of the towns and unionism: union men on the boards of the kasy chorych — the reach of the industrial union rises (+5) and
  // its trust in PPS (+3), the workers come closer (the same impulse), and the industrialists press harder (+5).
  const PAIR_ACTIONS = Object.freeze({
    sick_funds: Object.freeze({poles: ['urban', 'unionism'], cost: 1, impulse: 1.5, relations: {}, reach: 5, trust: 3, business: 5}),
    bund: Object.freeze({poles: ['urban', 'federalism'], cost: 1, impulse: 1.5, relations: {jewish_rep: 5, zln: -5}}),
    slavic_front: Object.freeze({poles: ['radicalism', 'federalism'], cost: 1, impulse: 1.5, relations: {kpp: 5, other_minorities_rep: 5, pilsudski: -5},
      right: 5, pilsudczycy: 5, centrum: 3, repression: 1 / 3, democracy: -2, centrum_repression: 3}),
  });
  const MILITIA_DISCIPLINE = Object.freeze({1: 0.80, 2: 0.95});

  // The level of the training: the nearest of the five values (an older save may hold another number).
  function militiaLevel(m) {
    let best = 0;
    for (let i = 1; i < MILITIA_LEVELS.length; i++) if (Math.abs(m.militancy - MILITIA_LEVELS[i]) < Math.abs(m.militancy - MILITIA_LEVELS[best]) - 1e-9) best = i;
    return best + 1;
  }
  const militiaDiscipline = S => MILITIA_DISCIPLINE[S.militia.stage === 2 ? 2 : 1];

  // An older save: the fields the Milicja no longer has are removed and the training takes its level's value.
  function simplifyMilitia(m) {
    if (m.militarized && !m.militarized_once) m.militarized_once = true;
    for (const key of ['fatigue', 'dissent', 'repressed', 'alignment', 'militarized', 'arrears', 'unpaid_last']) delete m[key];
    m.militancy = MILITIA_LEVELS[militiaLevel(m) - 1];
  }

  // The state of the Milicja in one plain sentence for its card (Z — 0.89).
  // Z — 2.41 (R2 U41): the training in a word, with the level in brackets.
  const TRAINED_WORDS = Object.freeze([['very poorly', 'bardzo słabo wyszkoleni'], ['poorly', 'słabo wyszkoleni'], ['fairly', 'średnio wyszkoleni'],
    ['well', 'dobrze wyszkoleni'], ['very well', 'bardzo dobrze wyszkoleni']]);
  function militiaCardLine(Q) {
    const m = Q.S.militia, name = m.stage === 2 ? 'Akcja Socjalistyczna' : 'Milicja', level = Math.max(1, Math.min(5, militiaLevel(m)));
    return L(name + ' has ' + m.strength + ' members, ' + TRAINED_WORDS[level - 1][0] + ' trained (level ' + level + ' of 5).',
      name + ' ma ' + m.strength + ' ' + rules.plural(m.strength, 'członka', 'członków', 'członków') + '; ' +
      (m.strength === 1 ? 'jest ' : 'są ') + TRAINED_WORDS[level - 1][1] + ' (poziom ' + level + ' z 5).');
  }

  function recruit(Q) {
    const m = Q.S.militia, gain = Math.max(0, Math.min(MILITIA_RECRUITS, MILITIA_MAX - m.strength));
    m.strength += gain;
    return L('Milicja gains ' + gain + ' members', 'Milicja zyskuje ' + gain + ' ' + rules.plural(gain, 'członka', 'członków', 'członków'));
  }

  function militarize(Q) {
    const S = Q.S, m = S.militia;
    const level = Math.min(MILITIA_LEVELS.length, militiaLevel(m) + 1);
    m.militancy = MILITIA_LEVELS[level - 1];
    if (!m.militarized_once) {
      m.militarized_once = true;
      // Z — 0.34: the Centre fears an uncontrolled militarisation; the Left gets no bonus (13.3).
      factionReaction(Q, 'centrum', {dissent: 3}, {id: 'militia.militarize', kind: 'militarization', reverse: null});
    }
    return L('Milicja trains its members: training level ' + level + ' of 5', 'Milicja szkoli członków: wyszkolenie na poziomie ' + level + ' z 5');
  }

  function canFormAS(S) {
    const m = S.militia;
    return m.stage === 1 && militiaLevel(m) >= AS_LEVEL && m.strength >= AS_MEMBERS && !m.banned && S.party_orgs.cash + 1e-9 >= 2;
  }

  function militiaStatus(Q, option) {
    const S = Q.S, m = S.militia;
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    if (m.banned) return no(L('Milicja is banned.', 'Milicja jest zakazana.'));
    if (option === 'recruit') return packageStatus(Q, 'militia_recruit', 0);
    if (option === 'militarize') return packageStatus(Q, 'militia_militarize', 0);
    if (option === 'expand') {
      const wait = waitReason(Q, 'militia.expand');
      if (wait) return no(wait);
      if (m.strength >= MILITIA_MAX && militiaLevel(m) >= MILITIA_LEVELS.length) {
        return no(L('Milicja has ' + MILITIA_MAX + ' members and the highest training.', 'Milicja ma ' + MILITIA_MAX + ' członków i najwyższe wyszkolenie.'));
      }
      if (S.party_orgs.cash + 1e-9 < MILITIA_EXPAND.cost) return no(L('Needs ' + rules.units(MILITIA_EXPAND.cost) + '.', 'Wymaga ' + rules.units(MILITIA_EXPAND.cost, 'resources', 'gen') + '.'));
      return OK;
    }
    if (option === 'strzelec') {
      if (!rules.pairActive(S, 'nationalism', 'militarism')) return no(L('Only with the characteristics Nationalism and Militarism.', 'Tylko przy charakterystykach „Nacjonalizm” i „Militaryzm”.'));
      if (m.strzelec_at >= 0) return no(L('Done already.', 'To już się stało.'));
      if (militiaLevel(m) >= MILITIA_LEVELS.length) return no(L('The Milicja already has the highest training.', 'Milicja ma już najwyższe wyszkolenie.'));
      if (S.party_orgs.cash + 1e-9 < STRZELEC.cost) return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
      return OK;
    }
    if (option === 'communists' || option === 'districts') {
      if (!rules.pairActive(S, 'militarism', 'radicalism')) return no(L('Only with the characteristics Militarism and Radicalism.', 'Tylko przy charakterystykach „Militaryzm” i „Radykalizm”.'));
      if (m[option + '_at'] >= 0) return no(L('Done already.', 'To już się stało.'));
      if (option === 'communists' && m.strength >= VETERANS.max) return no(L('Milicja has ' + VETERANS.max + ' members.', 'Milicja ma ' + VETERANS.max + ' członków.'));
      if (S.party_orgs.cash + 1e-9 < 1) return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
      return OK;
    }
    if (option === 'veterans') {
      if (!rules.profileActive(S, 'militarism')) return no(L('Only with the characteristic Militarism.', 'Tylko przy charakterystyce „Militaryzm”.'));
      if (m.veterans_at !== null && m.veterans_at !== undefined) return no(L('The former soldiers have already joined.', 'Byli żołnierze już wstąpili do Milicji.'));
      if (m.strength >= VETERANS.max) return no(L('Milicja has ' + VETERANS.max + ' members.', 'Milicja ma ' + VETERANS.max + ' członków.'));
      if (S.party_orgs.cash + 1e-9 < VETERANS.cost) return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
      return OK;
    }
    if (option === 'as') {
      if (m.stage === 2) return no(L('Akcja Socjalistyczna is already formed.', 'Akcja Socjalistyczna już istnieje.'));
      // Z — 1.92 (the user's note 4 of 13 XII 2026): both requirements and the present state in one line.
      if (militiaLevel(m) < AS_LEVEL || m.strength < AS_MEMBERS) {
        return no(L('Needs at least ' + AS_MEMBERS + ' members and training at level ' + AS_LEVEL + '; now ' + m.strength + ' members and level ' + militiaLevel(m) + '.',
          'Wymaga co najmniej ' + AS_MEMBERS + ' członków i wyszkolenia na poziomie ' + AS_LEVEL + '; teraz ' + m.strength + ' ' +
          rules.plural(m.strength, 'członek', 'członków', 'członków') + ' i poziom ' + militiaLevel(m) + '.'));
      }
      // Z — 0.56: 2 for the change, with no reserve for upkeep.
      if (S.party_orgs.cash + 1e-9 < 2) return no(L('Needs 2 resources.', 'Wymaga 2 jednostek środków.'));
      return OK;
    }
    return no(L('Unknown option.', 'Nieznana opcja.'));
  }

  const pairMilitiaShown = (Q, option) => !!(Q.S && rules.pairActive(Q.S, option === 'strzelec' ? 'nationalism' : 'militarism',
    option === 'strzelec' ? 'militarism' : 'radicalism') && !(Q.S.militia[option + '_at'] >= 0));
  const veteransShown = Q => !!(Q.S && rules.profileActive(Q.S, 'militarism') && (Q.S.militia.veterans_at === null || Q.S.militia.veterans_at === undefined));
  function militiaAvailable(Q) {
    return partyReady(Q) && Q.S.chapter.status !== 'ended' && !Q.S.militia.banned;
  }
  // Z — 1.90 (decision 3A of 13 XII 2026): the options of the Milicja on the card „Organizacje PPS”. An option already carried out leaves the
  // card: the expansion at 800 members with the highest training, Akcja Socjalistyczna once formed, and the one-off options once taken.
  const militiaExpandShown = Q => !!(Q.S && !Q.S.militia.banned && (Q.S.militia.strength < MILITIA_MAX || militiaLevel(Q.S.militia) < MILITIA_LEVELS.length));
  const militiaAsShown = Q => !!(Q.S && !Q.S.militia.banned && Q.S.militia.stage !== 2);
  function militiaOpen(Q) {
    if (!militiaAvailable(Q)) return false;
    return militiaExpandShown(Q) || militiaAsShown(Q) || veteransShown(Q) ||
      ['communists', 'districts', 'strzelec'].some(option => pairMilitiaShown(Q, option));
  }
  // The mirrors of the options of the Milicja, for the card of the organisations (and the old card of the Milicja).
  function militiaView(Q) {
    Q.pl_mil_state = militiaCardLine(Q);
    Q.pl_mil_shown = militiaAvailable(Q) ? 1 : 0;
    // Z — 1.92 (the user's note 3 of 13 XII 2026): the Centre objects only to the first training, so the sentence is shown until then.
    Q.pl_mil_first_training = Q.S.militia.militarized_once ? 0 : 1;
    for (const option of ['expand', 'as', 'veterans', 'communists', 'districts', 'strzelec']) Q['pl_mil_' + option + '_why'] = militiaStatus(Q, option).reason;
  }

  function militiaChoose(Q, option) {
    syncMirrors(Q);
    const status = militiaStatus(Q, option);
    if (!status.available) throw new Error('militiaChoose: ' + status.reason);
    const S = Q.S, t = Q.time;
    let text;
    if (option === 'expand') {
      rules.commitMainAction(Q, 'militia.expand', {resource_cost: {R: MILITIA_EXPAND.cost}});
      S.party_orgs.cash = Math.max(0, S.party_orgs.cash - MILITIA_EXPAND.cost);
      S.cooldowns['militia.expand'] = t + (S.militia.districts_at >= 0 ? 1 : MILITIA_EXPAND.cooldown);
      // The characteristic grows as after a recruitment and a training (0.5 + 1.5).
      rules.seedProfile(Q, 'militarism', 2, 'militia_expand');
      const m = S.militia, gain = Math.max(0, Math.min(MILITIA_RECRUITS, MILITIA_MAX - m.strength));
      m.strength += gain;
      const trained = militiaLevel(m) < MILITIA_LEVELS.length;
      if (trained) militarize(Q);
      const level = militiaLevel(m);
      const members = gain > 0 ? L('Milicja gains ' + gain + ' members', 'Milicja zyskuje ' + gain + ' ' + rules.plural(gain, 'członka', 'członków', 'członków')) :
        L('Milicja has its ' + MILITIA_MAX + ' members', 'Milicja ma już ' + MILITIA_MAX + ' członków');
      text = members + (trained ? L(' and trains them: training level ' + level + ' of 5.', ' i szkoli ich: wyszkolenie na poziomie ' + level + ' z 5.') :
        L('; its training stays at the highest level, 5.', '; jej wyszkolenie zostaje na najwyższym poziomie, 5.'));
    } else if (option === 'communists') {
      rules.commitMainAction(Q, 'militia.communists', {resource_cost: {R: RED_GUARD.cost}});
      S.party_orgs.cash = Math.max(0, S.party_orgs.cash - RED_GUARD.cost);
      const m = S.militia, gain = Math.max(0, Math.min(RED_GUARD.members, VETERANS.max - m.strength));
      m.strength += gain;
      m.communists_at = t;
      government.changeRelation(Q, 'kpp', RED_GUARD.kpp, 'militia_communists');
      factionReaction(Q, 'centrum', {dissent: RED_GUARD.centrum}, {id: 'militia.communists', kind: 'militarization', reverse: null});
      const politics = globalThis.PolishPolitics;
      if (politics && politics.rightMobilise) politics.rightMobilise(Q, RED_GUARD.right, 'militia_communists');
      text = L('Communist fighters join the Milicja: ' + gain + ' members more. Our relations with the KPP improve (+' + RED_GUARD.kpp + '), but the discontent of the Centre of PPS (+' + RED_GUARD.centrum + ') and the agitation of the right (+' + RED_GUARD.right + ') rise.',
        'Członkowie oddziałów KPP wstępują do Milicji: ' + gain + ' ' + rules.plural(gain, 'członek', 'członków', 'członków') +
        ' więcej. Stosunki z KPP się poprawiają (+' + RED_GUARD.kpp + '), ale niezadowolenie Centrum PPS (+' + RED_GUARD.centrum + ') i wzburzenie prawicy (+' + RED_GUARD.right + ') wzrasta.');
    } else if (option === 'strzelec') {
      rules.commitMainAction(Q, 'militia.strzelec', {resource_cost: {R: STRZELEC.cost}});
      S.party_orgs.cash = Math.max(0, S.party_orgs.cash - STRZELEC.cost);
      const m = S.militia, level = Math.min(MILITIA_LEVELS.length, militiaLevel(m) + 1);
      m.militancy = MILITIA_LEVELS[level - 1];
      m.strzelec_at = t;
      government.changeRelation(Q, 'pilsudski', STRZELEC.pilsudski, 'militia_strzelec');
      for (const club of ['jewish_rep', 'other_minorities_rep']) government.changeRelation(Q, club, STRZELEC.minorities, 'militia_strzelec');
      factionReaction(Q, 'pilsudczycy', {dissent: STRZELEC.pilsudczycy}, {id: 'militia.strzelec', kind: 'militarization', reverse: null});
      factionReaction(Q, 'lewica', {dissent: STRZELEC.lewica}, {id: 'militia.strzelec', kind: 'militarization', reverse: null});
      text = L('The Milicja trains together with Związek Strzelecki: training level ' + level + ' of 5. The discontent of the Piłsudczycy falls and our relations with Piłsudski improve, but the discontent of the Left of PPS rises and our relations with ' +
        'the clubs of the minorities worsen.',
        'Milicja szkoli się razem ze Związkiem Strzeleckim: wyszkolenie na poziomie ' + level + ' z 5. Niezadowolenie piłsudczyków spada, a stosunki z Piłsudskim się poprawiają, ale niezadowolenie Lewicy PPS wzrasta, a stosunki z klubami ' +
        'mniejszości się pogarszają.');
    } else if (option === 'districts') {
      rules.commitMainAction(Q, 'militia.districts', {resource_cost: {R: DISTRICTS.cost}});
      S.party_orgs.cash = Math.max(0, S.party_orgs.cash - DISTRICTS.cost);
      S.militia.districts_at = t;
      for (const b of BRANCHES) S.unions[b].readiness = clip(S.unions[b].readiness + DISTRICTS.readiness, 0, 100);
      text = L('The Milicja keeps guard in the workers’ districts: the workers are readier to fight, and from now on its expansion waits one month, not two.',
        'Milicja trzyma straż w dzielnicach robotniczych: robotnicy są bardziej gotowi do walki, a jej szeregi można odtąd powiększać co miesiąc, nie co dwa.');
    } else if (option === 'veterans') {
      rules.commitMainAction(Q, 'militia.veterans', {resource_cost: {R: VETERANS.cost}});
      S.party_orgs.cash = Math.max(0, S.party_orgs.cash - VETERANS.cost);
      const m = S.militia, gain = Math.max(0, Math.min(VETERANS.members, VETERANS.max - m.strength));
      m.strength += gain;
      m.veterans_at = t;
      const level = Math.min(MILITIA_LEVELS.length, militiaLevel(m) + 1);
      m.militancy = MILITIA_LEVELS[level - 1];
      factionReaction(Q, 'centrum', {dissent: VETERANS.centrum}, {id: 'militia.veterans', kind: 'militarization', reverse: null});
      const politics = globalThis.PolishPolitics;
      if (politics && politics.applyImpulse) politics.applyImpulse(Q, 'militia_veterans', VETERANS.pressure, 'militia_veterans');
      text = L('Former soldiers join the Milicja: ' + gain + ' members, training level ' + level + ' of 5. The discontent of the Centre of PPS rises (+' + VETERANS.centrum + '), and the army watches it with suspicion.',
        'Byli żołnierze wstępują do Milicji: ' + gain + ' ' + rules.plural(gain, 'członek', 'członków', 'członków') + ', wyszkolenie na poziomie ' + level +
        ' z 5. Niezadowolenie Centrum PPS wzrasta (+' + VETERANS.centrum + '), a wojsko odnosi się do tego podejrzliwie.');
    } else if (option === 'as') {
      rules.commitMainAction(Q, 'militia.as', {resource_cost: {R: 2}});
      S.party_orgs.cash = Math.max(0, S.party_orgs.cash - 2);
      S.militia.stage = 2;
      rules.seedProfile(Q, 'militarism', 3, 'militia_as');
      // Z — 1.92 (the user's decision 4A of 13 XII 2026): no limit of the matters protected at once; the result says what Akcja gives.
      text = L('Milicja becomes Akcja Socjalistyczna: it is stronger and more disciplined, and in a coup it can join the fighting on the side the party chooses.',
        'Milicja staje się Akcją Socjalistyczną: jest silniejsza i bardziej zdyscyplinowana, a w razie zamachu stanu może stanąć do walki po stronie, którą wybierze partia.');
    } else {
      const id = option === 'recruit' ? 'militia_recruit' : 'militia_militarize';
      rules.commitMainAction(Q, 'militia.' + option, {resource_cost: {R: PACKAGES[id].cost}});
      text = applyPackage(Q, id) + '.';
      text = text.charAt(0).toUpperCase() + text.slice(1);
    }
    S.history.reasons.push({t: t, kind: 'militia', option: option});
    writeMirrors(Q);
    return result(Q, text);
  }

  // 10.3: compliance with one concrete call; AS adds 0.15 (M15).
  function compliance(alignment, cohesionValue, organizationDissent) {
    return clip(0.35 + 0.004 * alignment + 0.003 * cohesionValue - 0.003 * (organizationDissent || 0), 0, 1);
  }

  // Z — 0.89: the force of the free members — members ÷ 100 × training, × 1.2 as AS.
  function militiaForce(S, options) {
    const m = S.militia, o = options || {};
    const people = Math.max(0, m.strength - (o.committed || 0) - (o.unavailable || 0));
    return {people: people, level: militiaLevel(m), discipline: militiaDiscipline(S),
      force: (people / 100) * m.militancy * (m.stage === 2 ? AS_FACTOR : 1) * (m.trained ? MILITIA_TRAINED : 1) * (m.austrian ? MILITIA_AUSTRIAN : 1)};
  }
  // Z — 2.05 (decision 15A of 20 XII 2026): fighters trained in the USSR make the Milicja fight half as well again in every clash
  // (PolishSecurity.trainingChoose sets S.militia.trained). P: a game value.
  const MILITIA_TRAINED = 1.5;
  // Z — 2.07 (M3): the lesson of the Austrian socialists makes the Milicja fight a tenth better (PolishSecurity.lsiCardChoose). P.
  const MILITIA_AUSTRIAN = 1.1;

  // 13.4 (M15): each case receives force up to the full protection of 16.5 (40% at 4 F), the rest goes on, and the last case takes all
  // that is left. Z — 1.92 (the user's decision 4A of 13 XII 2026): the Milicja and Akcja Socjalistyczna protect any number of matters at
  // once (before: one, and three as Akcja); `stage` is kept for the callers.
  function allocateProtection(stage, force, cases) {
    const out = [];
    let left = force;
    for (let i = 0; i < cases; i++) {
      const assigned = i === cases - 1 ? left : Math.min(4, left);
      left -= assigned;
      out.push({force: assigned, protection: Math.min(0.40, 0.10 * assigned)});
    }
    return out;
  }

  // ---- Organisational work without money (4.4; card 5.7) ---------------------------------------------

  const ORGANIZE_CLASSES = Object.freeze(['workers', 'rural', 'new_middle', 'old_middle', 'bourgeois_landowners']);

  function organizeStatus(Q, target) {
    const isBranch = target.indexOf('branch:') === 0, isClass = target.indexOf('class:') === 0;
    if (!isBranch && !isClass) return no(L('Organisational work reaches a union branch or the cells of one class, not the press or TUR.', 'Praca organizacyjna obejmuje branżę związkową albo grupy wyborców jednej klasy, a nie prasę ani Towarzystwo Uniwersytetu Robotniczego.'));
    if (isBranch && BRANCHES.indexOf(target.slice(7)) < 0) return no(L('Unknown branch.', 'Nieznana branża.'));
    if (isClass && ORGANIZE_CLASSES.indexOf(target.slice(6)) < 0) return no(L('Unknown class.', 'Nieznana klasa.'));
    if (isClass && !electorate.hasCells(Q.S)) return no(L('The cells of the electorate are not recorded.', 'Ta decyzja nie jest teraz dostępna.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    return OK;
  }

  // Free of money but weak: +2 reach of one branch or +2 base reach of PPS in the cells of one class, with
  // the multiplier of the party's character and TUR (Z — 0.34).
  function organizeWithoutFunds(Q, target) {
    syncMirrors(Q);
    const status = organizeStatus(Q, target);
    if (!status.available) throw new Error('organizeWithoutFunds: ' + status.reason);
    const S = Q.S;
    rules.commitMainAction(Q, 'party.organize_without_funds', {target: target});
    let text;
    if (target.indexOf('branch:') === 0) {
      const id = target.slice(7);
      const gain = fmt(expandBranch(S, id, 2));
      text = L('Organisers work in the ' + BRANCH_NAMES[id].toLowerCase() + ' branch: reach +' + gain + '.',
        'Organizatorzy pracują w branży ' + BRANCH_PL_GENITIVE[id] + ': zasięg +' + gain + '.');
    } else {
      const classId = target.slice(6);
      const gain = 2 * expansionMultiplier(S, {kind: 'class', class_id: classId});
      electorate.addBaseReach(S, cell => cell.class_id === classId, gain);
      text = L('Organisers work among ' + electorate.CLASS_NAMES[classId] + ': the base reach of PPS there +' + fmt(gain) + '.',
        'Organizatorzy pracują wśród ' + electorate.CLASS_NAMES_PL_GENITIVE[classId] + ': bazowy zasięg PPS w tej grupie +' + fmt(gain) + '.');
    }
    writeMirrors(Q);
    return result(Q, text);
  }

  // Z — 0.78 (decision 4A of 8 X 2026): two kinds of organisational work straight on the agenda, the target picked by the game —
  // in the unions the branch with the smallest reach; among our voters the groups of the character of the party (P: the
  // workers; with a party of workers and peasants also the peasants; a broad democratic party the intelligentsia and the
  // petty bourgeoisie), each by the same +2 as before, with the same multipliers.
  const CHARACTER_CLASSES = Object.freeze({workers: Object.freeze(['workers']), workers_peasants: Object.freeze(['workers', 'rural']),
    broad_democratic: Object.freeze(['new_middle', 'old_middle'])});

  function weakestBranch(S) {
    return BRANCHES.slice().sort((a, b) => S.unions[a].reach - S.unions[b].reach)[0];
  }

  function characterClasses(S) {
    return (CHARACTER_CLASSES[S.actors.pps.strategy.electoral_base] || CHARACTER_CLASSES.workers).slice();
  }

  function baseReachOf(S, classId) {
    const cells = S.society.cells.filter(cell => cell.class_id === classId);
    const mass = cells.reduce((n, cell) => n + cell.mass, 0);
    return mass > 0 ? cells.reduce((n, cell) => n + cell.mass * cell.base_reach_pps, 0) / mass : 0;
  }

  // Z — 1.08 (the user's note): the strength of a reach in a word instead of numbers; since 1.69 the words of strengthWords.
  // Z — 1.69 (decision 5A of 9 XII 2026, with the user's word „siła”): the union cards speak of the strength of the organisation of a branch,
  // with the same five bands as the reach: [English, Polish nominative, Polish genitive].
  const strengthWords = r => (r < 20 ? ['very weak', 'bardzo słaba', 'bardzo słabej'] : r < 40 ? ['weak', 'słaba', 'słabej'] :
    r < 60 ? ['medium', 'średnia', 'średniej'] : r < 80 ? ['strong', 'mocna', 'mocnej'] : ['very strong', 'bardzo mocna', 'bardzo mocnej']);
  // The change after organising a branch, in words: „wzrosła, ale nadal jest słaba” or „wzrosła ze słabej do średniej”.
  function strengthChange(before, after) {
    const a = strengthWords(before), b = strengthWords(after);
    if (a[0] === b[0]) return before >= 60 ? L('grows and stays ' + b[0], 'wzrosła i pozostaje ' + b[1]) : L('grows but stays ' + b[0], 'wzrosła, ale nadal jest ' + b[1]);
    return L('grows from ' + a[0] + ' to ' + b[0], 'wzrosła ' + (/^s/.test(a[2]) ? 'ze ' : 'z ') + a[2] + ' do ' + b[2]);
  }
  const BRANCH_PL_GENITIVE_NAME = id => ({industry: 'robotników przemysłu', rail: 'kolejarzy', farm_labour: 'robotników rolnych'})[id] || id;

  // Z — 1.19 (decisions 1A, 3A and 4A of 22 XI 2026): the party agenda offers six kinds of work, each for this month's action and
  // without money, and each builds a characteristic of the party (rules.seedProfile). The unions grow all three at once by half of
  // the old gain; the work in the villages, among the minorities, in the town councils and the factory rallies reach their groups
  // of voters; the cooperation with the communists improves the relation with the KPP and angers the Centre (Z — 1.37: no longer a
  // way to the cabinets with the KPP, which chapter I does not form). The sizes of the gains are devices of the game.
  // Z — 1.61 (decision 11A of 5 XII 2026): four kinds of work on the card Party Work — the work in the factories and the unions took in the
  // factory rallies — and the cooperation with the communists moved to the card Talks with Other Parties, which calls the kind 'kpp'.
  const AGENDA_WORK = Object.freeze({
    unions: Object.freeze({unionism: 1.5}),
    rural: Object.freeze({worker_peasant: 1.5}),
    minorities: Object.freeze({federalism: 1.5}),
    councils: Object.freeze({reformism: 1, parliamentarism: 1}),
    kpp: Object.freeze({radicalism: 2}),
  });
  const AGENDA_KINDS = Object.freeze(Object.keys(AGENDA_WORK));
  // Z — 1.37 (decisions D2A and D3A of 25 XI 2026): the work raises the relation up to 75 (very friendly), as the campaigns since 1.33;
  // above it only joint action counts (the strikes with the communists). While the relation is friendly (65 or more), the Left of PPS
  // is a little calmer every month — the mirror of the cost in the Centre, a device of the game.
  // Z — 1.61 (decision 11A): the work also makes each current of PPS accept the cooperation a little more (+5, up to 100), which the common
  // line on the card Unity and Leadership did before (+15 every six months).
  const KPP_WORK = Object.freeze({relation: 5, centrum_dissent: 3, ceiling: 75, acceptance: 5});
  const KPP_CALM = Object.freeze({relation: 65, lewica_dissent: 1});
  const RALLY_READINESS = 5;
  // Z — 1.30 (decision 4A of 24 XI 2026): the tangible effects of three works of the agenda.
  // The gains differ by the size of the groups: about 0.15 points of support for each use, as the agenda never rests.
  const AGENDA_IMPULSE = Object.freeze({rural: 0.3, minorities: 0.6, councils: 1}), AGENDA_MINORITY_RELATION = 2;
  const minorityCell = cell => cell.identity_id !== 'polish';
  const classGain = (S, classId, amount) => amount * expansionMultiplier(S, {kind: 'class', class_id: classId});

  function agendaWorkStatus(Q, kind) {
    if (!AGENDA_WORK[kind]) return no(L('Unknown work.', 'Nieznana praca.'));
    if (kind !== 'unions' && kind !== 'kpp' && !electorate.hasCells(Q.S)) return no(L('The cells of the electorate are not recorded.', 'Ta decyzja nie jest teraz dostępna.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    return OK;
  }

  const AGENDA_RESULTS = Object.freeze({
    unions: ['The activists work in the factories and in all three unions: the workers join the unions more readily, listen to PPS and are more ready to fight.',
      'Działacze pracują w fabrykach i we wszystkich trzech związkach: robotnicy chętniej wstępują do związków, słuchają PPS i są bardziej gotowi do walki.'],
    rural: ['The activists go to the villages: the peasants listen to PPS more readily, and the union of the farm workers grows.',
      'Działacze jeżdżą na wieś: chłopi chętniej słuchają PPS i trochę przychylniej na nią patrzą, a związek robotników rolnych rośnie.'],
    minorities: ['The activists reach the voters of the national minorities, who listen to PPS more readily.',
      'Działacze docierają do wyborców mniejszości narodowych, którzy chętniej słuchają PPS; stosunki z klubami mniejszości się poprawiają (+2).'],
    councils: ['The councillors of PPS deal with the everyday matters of the towns, and the workers and the intelligentsia notice it.',
      'Radni PPS zajmują się codziennymi sprawami miast, co zauważają robotnicy i inteligencja; w wielkich miastach PPS trochę zyskuje.'],
    kpp: ['PPS seeks an understanding with the communists on workers’ matters: our relations with the KPP improve, and the party gets used to the cooperation, but the Centre of the party is displeased.',
      'PPS szuka porozumienia z komunistami w sprawach robotniczych: nasze stosunki z KPP się poprawiają, a partia oswaja się ze współpracą, choć Centrum partii jest niezadowolone.'],
  });

  const KPP_CAPPED_RESULT = Object.freeze(['PPS works with the communists on workers’ matters; our relations with the KPP are already as good as this work can make them, but the party gets used to the cooperation, and the Centre of the party is displeased.',
    'PPS współpracuje z komunistami w sprawach robotniczych; stosunki z KPP są już tak dobre, jak może je uczynić ta praca, ale partia oswaja się ze współpracą, a Centrum partii jest niezadowolone.']);

  function agendaWork(Q, kind) {
    syncMirrors(Q);
    const status = agendaWorkStatus(Q, kind);
    if (!status.available) throw new Error('agendaWork: ' + status.reason);
    const S = Q.S, t = Q.time;
    let kppCapped = false;
    rules.commitMainAction(Q, 'party.agenda.' + kind, {});
    if (kind === 'unions') {
      for (const id of BRANCHES) expandBranch(S, id, 1);
      // Z — 1.61 (decision 11A): the factory rallies are part of this work — the workers listen to PPS and are more ready to strike.
      electorate.addBaseReach(S, cell => cell.class_id === 'workers', classGain(S, 'workers', 1.5));
      const branch = S.unions.industry;
      branch.readiness = clip(branch.readiness + RALLY_READINESS * rules.profileFactor(S, 'strike_action'), 0, 100);
    } else if (kind === 'rural') {
      electorate.addBaseReach(S, cell => cell.class_id === 'rural', classGain(S, 'rural', 2));
      expandBranch(S, 'farm_labour', 1);
      // Z — 1.30 (decision 4A): the work in the villages also wins the peasants a little at once.
      impulse(Q, cell => cell.class_id === 'rural', AGENDA_IMPULSE.rural);
    } else if (kind === 'minorities') {
      electorate.addBaseReach(S, minorityCell, classGain(S, 'minorities', 2));
      // Z — 1.30 (decision 4A): better relations with both clubs of the minorities and a little support among them at once.
      for (const id of ['jewish_rep', 'other_minorities_rep']) government.changeRelation(Q, id, AGENDA_MINORITY_RELATION, 'party.agenda.minorities');
      impulse(Q, minorityCell, AGENDA_IMPULSE.minorities);
    } else if (kind === 'councils') {
      for (const c of ['workers', 'new_middle']) electorate.addBaseReach(S, cell => cell.class_id === c, classGain(S, c, 1));
      // Z — 1.30 (decision 4A): the work in the town councils wins a little support in the large cities at once.
      impulse(Q, cell => cell.settlement === 'major_city', AGENDA_IMPULSE.councils);
    } else {
      const gain = Math.max(0, Math.min(KPP_WORK.relation, KPP_WORK.ceiling - S.actors.relations.kpp));
      if (gain > 0) government.changeRelation(Q, 'kpp', gain, 'party.agenda.kpp');
      else kppCapped = true;
      const acceptance = S.actors.communist_cooperation.pps_internal_acceptance;
      for (const id of factionIds(factionsOf(S))) acceptance[id] = Math.min(100, (acceptance[id] || 0) + KPP_WORK.acceptance);
      government.factionReaction(Q, 'centrum', {dissent: KPP_WORK.centrum_dissent},
        {id: 'line_contrary:agenda.kpp:t' + t, kind: 'line_contrary', reverse: null});
    }
    for (const id of Object.keys(AGENDA_WORK[kind])) {
      if (id === 'unionism') unionSeed(Q, AGENDA_WORK[kind][id], 'agenda.' + kind);
      else rules.seedProfile(Q, id, AGENDA_WORK[kind][id], 'agenda.' + kind);
    }
    writeMirrors(Q);
    if (kppCapped) return result(Q, L(KPP_CAPPED_RESULT[0], KPP_CAPPED_RESULT[1]));
    return result(Q, L(AGENDA_RESULTS[kind][0], AGENDA_RESULTS[kind][1]));
  }


  // The older names of the agenda's work (Z — 0.78), kept for the tests and older saves.
  function organizeStatusOf(Q, kind) {
    return agendaWorkStatus(Q, kind === 'voters' ? 'councils' : kind);
  }

  function organizeUnions(Q) {
    return agendaWork(Q, 'unions');
  }

  // ---- TUR: levels and courses (13.2; cards 5.1 and 5.8) ----------------------------------------------

  // Z — 0.91 (decisions 3A and 4A of 24 X 2026): three courses — the civic course, the course for trade unionists and the
  // national education campaign; the preparation of a reform left the card.
  const COURSES = Object.freeze({
    civil_rights: {level: 1, name: 'A civic course', audience: 'class'},
    union_cadres: {level: 2, name: 'A course for trade unionists', audience: 'branch'},
    national_education: {level: 3, name: 'A national education campaign', audience: 'classes'},
    // Z — 1.59 (the pair of the party of the towns and reformism): a course for the white-collar workers — the intelligentsia comes
    // closer at once twice as much as with a civic course, and its trust in PPS rises by 6 instead of 4 when the course ends.
    white_collar: {level: 1, name: 'A course for white-collar workers', audience: 'class', pair: ['urban', 'reformism']},
  });
  const COURSE_NAMES_PL = Object.freeze({civil_rights: 'Kurs obywatelski', union_cadres: 'Kurs dla związkowców',
    national_education: 'Ogólnokrajowa kampania oświatowa', white_collar: 'Kurs dla pracowników umysłowych'});
  const WHITE_COLLAR = Object.freeze({impulse: 2, trust: 6});
  // A running preparation of a reform of an older save keeps its name until it ends without an effect.
  const courseName = id => COURSES[id] ? L(COURSES[id].name, COURSE_NAMES_PL[id]) : L('Preparation of a social reform', 'Przygotowanie reformy społecznej');

  // The classes of a civic course: one for the civic course, three for the national campaign.
  function courseClasses(courseId, target) {
    return String(target || 'workers').split(',').filter(Boolean).slice(0, courseId === 'civil_rights' ? 1 : 3);
  }

  // A civic course has work to do while some cell of its classes trusts PPS less than the ceiling of the courses.
  function trustRoom(S, classes) {
    return !electorate.hasCells(S) || S.society.cells.some(c => classes.indexOf(c.class_id) >= 0 && (c.trust_pps || 0) < turCap(S));
  }

  function courseStatus(Q, courseId, target) {
    const S = Q.S, tur = S.party_orgs.tur, course = COURSES[courseId];
    if (!course) return no(L('Unknown course.', 'Nieznany kurs.'));
    if (course.pair && !rules.pairActive(S, course.pair[0], course.pair[1])) {
      return no(L('Only with the characteristics The party of the towns and Reformism.', 'Tylko przy charakterystykach „Partia miast” i „Reformizm”.'));
    }
    // Z — 1.89 (decision 13B): a working TUR opens every course; the levels of the courses are no longer used.
    if (tur.level < 1) return no(L('Needs a working TUR.', 'Wymaga działającego Towarzystwa Uniwersytetu Robotniczego.'));
    if (tur.active_course) return no(L('A course is already running.', 'Kurs już trwa.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    const wait = waitReason(Q, 'party.tur_course');
    if (wait) return no(wait);
    if (S.party_orgs.cash + 1e-9 < 1) return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
    if (target !== undefined && course.audience === 'branch' && BRANCHES.indexOf(target) < 0) return no(L('Choose a union branch.', 'Wybierz branżę związkową.'));
    if (course.audience !== 'branch' && !trustRoom(S, courseClasses(courseId, target === undefined ? courseTarget(Q, courseId) : target))) {
      return no(L('Trust in PPS there is already as high as a course can raise it.', 'Zaufanie do PPS jest tam już tak wysokie, jak może je podnieść kurs.'));
    }
    return OK;
  }

  // Z — 0.78 (decision 5A of 8 X 2026): the TUR courses have a card of their own, one click each; the game picks the target —
  // the civic course for the first group of the character of the party (P), the course for trade unionists for the branch
  // that trusts PPS least, the national campaign for its three classes.
  const CHARACTER_CLASS = Object.freeze({workers: 'workers', workers_peasants: 'workers', broad_democratic: 'new_middle'});

  function courseTarget(Q, courseId) {
    const S = Q.S;
    if (courseId === 'civil_rights') return CHARACTER_CLASS[S.actors.pps.strategy.electoral_base] || 'workers';
    if (courseId === 'union_cadres') return BRANCHES.slice().sort((a, b) => S.unions[a].trust - S.unions[b].trust)[0];
    if (courseId === 'national_education') return 'workers,rural,new_middle';
    if (courseId === 'white_collar') return 'new_middle';
    return undefined;
  }

  function courseTargetText(Q, courseId) {
    const target = courseTarget(Q, courseId);
    if (courseId === 'civil_rights') return L('For ' + electorate.CLASS_NAMES[target] + '.', 'Dla ' + electorate.CLASS_NAMES_PL_GENITIVE[target] + '.');
    if (courseId === 'union_cadres') return L('For the ' + BRANCH_NAMES[target].toLowerCase() + ' branch, which trusts the party least.',
      'Dla branży ' + BRANCH_PL_GENITIVE[target] + ', która najmniej ufa partii.');
    if (courseId === 'white_collar') return L('For the clerks, teachers and other white-collar workers.', 'Dla urzędników, nauczycieli i innych pracowników umysłowych.');
    return L('For the workers, the peasants and the intelligentsia.', 'Dla robotników, chłopów i inteligencji.');
  }
  const turCourseShown = (Q, courseId) => !COURSES[courseId].pair || !!(Q.S && rules.pairActive(Q.S, COURSES[courseId].pair[0], COURSES[courseId].pair[1]));

  function turCardAvailable(Q) {
    return partyReady(Q) && Q.S.chapter.status !== 'ended' && Q.S.party_orgs.tur.level >= 1;
  }

  function turCardView(Q) {
    syncMirrors(Q);
    partyDisplay(Q);
    for (const id of Object.keys(COURSES)) {
      Q['pl_tur_' + id + '_why'] = courseStatus(Q, id, courseTarget(Q, id)).reason;
      Q['pl_tur_' + id + '_target'] = courseTargetText(Q, id);
    }
    turLevelView(Q);
  }

  // ---- Z — 2.44 (decision D4A): the next level of TUR on its card, at most one a year; a closed level can be rebuilt at once at half the price.
  const turNext = S => (S.party_orgs.tur.level >= 1 && S.party_orgs.tur.level < TUR_MAX ? S.party_orgs.tur.level + 1 : null);
  const turLevelCost = (S, n) => TUR_LEVELS[n - 1].cost / (S.party_orgs.tur.closed === n ? 2 : 1);
  function turLevelStatus(Q) {
    const S = Q.S, n = turNext(S), tur = S.party_orgs.tur;
    if (!n) return no(L('TUR has everything it can have.', 'TUR ma już wszystko, co może mieć.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    const wait = tur.closed === n ? 0 : (tur.level_at === undefined || tur.level_at === null ? 0 : tur.level_at + TUR_REST - Q.time);
    if (wait > 0) return no(L('TUR can be developed once a year, again in ' + wait + (wait === 1 ? ' month.' : ' months.'),
      'TUR można rozwijać raz w roku, znów za ' + wait + ' ' + rules.plural(wait, 'miesiąc', 'miesiące', 'miesięcy') + '.'));
    const cost = turLevelCost(S, n);
    return S.party_orgs.cash + 1e-9 < cost ? no(L('Needs ' + rules.units(cost) + '.', 'Wymaga ' + rules.units(cost, 'resources', 'gen') + '.')) : OK;
  }
  function turLevelView(Q) {
    const S = Q.S, n = turNext(S), spec = n ? TUR_LEVELS[n - 1] : null;
    Q.pl_tur_next = n || 0;
    Q.pl_tur_next_title = spec ? L(spec.name[0], spec.name[1]) : '';
    Q.pl_tur_next_line = spec ? rules.monthCost(turLevelCost(S, n)) + L(spec.line[0], spec.line[1]) : '';
    Q.pl_tur_next_why = turLevelStatus(Q).reason;
  }
  function turLevelChoose(Q) {
    syncMirrors(Q);
    const status = turLevelStatus(Q);
    if (!status.available) throw new Error('turLevelChoose: ' + status.reason);
    const S = Q.S, tur = S.party_orgs.tur, n = turNext(S), cost = turLevelCost(S, n), rebuilt = tur.closed === n;
    rules.commitMainAction(Q, 'party.tur_level', {level: n, resource_cost: {R: cost}});
    payFrom(S, cost);
    tur.level = n;
    tur.level_at = Q.time;
    tur.closed = null;
    if (n === TUR_MAX) S.party_orgs.press.reach = Math.min(100, S.party_orgs.press.reach + READERS.tur);
    S.history.reasons.push({t: Q.time, kind: 'tur_level', level: n, rebuilt: rebuilt});
    writeMirrors(Q);
    return result(Q, L(TUR_LEVELS[n - 1].line[0], TUR_LEVELS[n - 1].line[1]));
  }

  function turCardCourse(Q, courseId) {
    return turCourse(Q, courseId, courseTarget(Q, courseId));
  }

  function turCourse(Q, courseId, target) {
    syncMirrors(Q);
    const status = courseStatus(Q, courseId, target);
    if (!status.available) throw new Error('turCourse: ' + status.reason);
    const S = Q.S, tur = S.party_orgs.tur, t = Q.time;
    rules.commitMainAction(Q, 'party.tur_course', {course: courseId, target: target || null, resource_cost: {R: 1}});
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - 1);
    tur.active_course = {course: courseId, target: target || null, started_at: t, paid_months: 0, effect_id: 'tur:' + courseId + ':t' + t};
    if (courseId === 'union_cadres') rules.seedProfile(Q, 'unionism', 2, 'tur_union_cadres');
    if (courseId === 'white_collar') rules.seedProfile(Q, 'urban', 1, 'tur_white_collar');
    // Z — 1.30 (decision 5A of 24 XI 2026): a civic course or the education campaign wins its groups a little at once; the trust
    // that strengthens later campaigns still comes when the course ends.
    if ((courseId === 'civil_rights' || courseId === 'national_education' || courseId === 'white_collar') && electorate.hasCells(S)) {
      const classes = courseClasses(courseId, target || null);
      impulse(Q, cell => classes.indexOf(cell.class_id) >= 0, courseId === 'white_collar' ? TUR_IMPULSE * WHITE_COLLAR.impulse : TUR_IMPULSE);
    }
    S.cooldowns['party.tur_course'] = t + 4;
    writeMirrors(Q);
    return result(Q, courseName(courseId) + L(' begins and runs for two months.', ' trwa dwa miesiące i zaczyna się od razu.'));
  }

  // Its effect only after two months of work (13.2). Z — 0.91 (decision 2A of 24 X 2026): a civic course raises the trust in
  // PPS of its classes (+4, up to 70); the preparation of a reform of an older save ends without an effect.
  function completeCourse(Q, t) {
    const S = Q.S, tur = S.party_orgs.tur, run = tur.active_course;
    tur.active_course = null;
    tur.completed_courses.push({course: run.course, target: run.target, completed_at: t, effect_id: run.effect_id});
    if (run.course === 'union_cadres' && S.unions[run.target]) {
      S.unions[run.target].trust = Math.min(100, S.unions[run.target].trust + 3);
      S.unions[run.target].dissent = Math.max(0, S.unions[run.target].dissent - 4);
    } else if ((run.course === 'civil_rights' || run.course === 'national_education' || run.course === 'white_collar') && electorate.hasCells(S)) {
      const classes = courseClasses(run.course, run.target);
      const gain = run.course === 'white_collar' ? WHITE_COLLAR.trust : TUR_TRUST;
      for (const cell of S.society.cells) {
        if (classes.indexOf(cell.class_id) >= 0 && cell.trust_pps < turCap(S)) cell.trust_pps = Math.min(turCap(S), cell.trust_pps + gain);
      }
    }
    S.history.reasons.push({t: t, kind: 'tur_course', course: run.course, target: run.target});
  }

  // ---- Z — 1.59: the pair actions on the cards of the line (joint actions with the Bund, the front with the Hromada) ----------------
  const pairActionDone = (S, id) => !!(S.actors.pps.pair_actions && S.actors.pps.pair_actions[id] !== undefined);
  const PAIR_ACTION_NAMES = Object.freeze({sick_funds: ['The party of the towns and Unionism', '„Partia miast” i „Uzwiązkowienie”'], bund: ['The party of the towns and Multinationality', '„Partia miast” i „Wielonarodowość”'],
    slavic_front: ['Radicalism and Multinationality', '„Radykalizm” i „Wielonarodowość”']});
  function pairActionStatus(Q, id) {
    const S = Q.S, a = PAIR_ACTIONS[id];
    if (!a) return no(L('Unknown option.', 'Nieznana opcja.'));
    if (!rules.pairActive(S, a.poles[0], a.poles[1])) return no(L('Only with the characteristics ' + PAIR_ACTION_NAMES[id][0] + '.', 'Tylko przy charakterystykach ' + PAIR_ACTION_NAMES[id][1] + '.'));
    if (pairActionDone(S, id)) return no(L('Done already.', 'To już się stało.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    if (S.party_orgs.cash + 1e-9 < a.cost) return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
    return OK;
  }
  const pairActionShown = (Q, id) => !!(Q.S && PAIR_ACTIONS[id] && rules.pairActive(Q.S, PAIR_ACTIONS[id].poles[0], PAIR_ACTIONS[id].poles[1]) &&
    !pairActionDone(Q.S, id));
  function pairActionChoose(Q, id) {
    syncMirrors(Q);
    const status = pairActionStatus(Q, id);
    if (!status.available) throw new Error('pairActionChoose: ' + status.reason);
    const S = Q.S, t = Q.time, a = PAIR_ACTIONS[id], cause = 'pair_action:' + id;
    rules.commitMainAction(Q, 'party.pair.' + id, {resource_cost: {R: a.cost}});
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - a.cost);
    S.actors.pps.pair_actions = S.actors.pps.pair_actions || {};
    S.actors.pps.pair_actions[id] = t;
    for (const party of Object.keys(a.relations).sort()) government.changeRelation(Q, party, a.relations[party], cause);
    let text;
    if (id === 'sick_funds') {
      const union = S.unions.industry;
      union.reach = Math.min(100, union.reach + a.reach);
      union.trust = Math.min(100, union.trust + a.trust);
      if (electorate.hasCells(S)) impulse(Q, cell => cell.class_id === 'workers', a.impulse);
      economy.changeBusinessPressure(S, a.business, cause + ':t' + t, t, 'pair_sick_funds');
      rules.seedProfile(Q, 'unionism', 1, cause);
      text = L('Union men of PPS sit on the boards of the sick funds. The industrial union reaches more workers and trusts PPS more, and the workers ' +
        'come closer to the party, but the industrialists are displeased.', 'Związkowcy PPS zasiadają w zarządach kas chorych. Związek w przemyśle ' +
        'dociera do większej liczby robotników i bardziej ufa PPS, a robotnicy zbliżają się do partii, ale przemysłowcy są niezadowoleni.');
    } else if (id === 'bund') {
      if (electorate.hasCells(S)) impulse(Q, cell => cell.identity_id === 'jewish' && cell.class_id === 'workers', a.impulse);
      // Z — 2.00 (the user's answer of 18 XII 2026): the joint meetings and marches are a joint action with the Bund, like a joint strike.
      bundJointAction(Q, {id: cause, result: 'success'});
      text = L('PPS and the Bund hold joint meetings and May Day marches in the towns. The Jewish workers come closer to PPS, and so does the Jewish club, ' +
        'but the national democrats move away.', 'PPS i Bund organizują w miastach wspólne wiece i pochody pierwszomajowe. Robotnicy żydowscy zbliżają się do PPS, ' +
        'Koło Żydowskie także, ale endecja się od nas oddala.');
    } else {
      if (electorate.hasCells(S)) impulse(Q, cell => cell.identity_id === 'other_minorities' && cell.class_id === 'rural', a.impulse);
      const politics = globalThis.PolishPolitics;
      if (politics && politics.rightMobilise) politics.rightMobilise(Q, a.right, cause);
      factionReaction(Q, 'pilsudczycy', {dissent: a.pilsudczycy}, {id: cause, kind: 'stance', reverse: null});
      const raided = rules.roll(S, cause + ':t' + t + ':repression') < a.repression;
      factionReaction(Q, 'centrum', {dissent: a.centrum + (raided ? a.centrum_repression : 0)}, {id: cause, kind: 'stance', reverse: null});
      if (raided && politics && politics.democracyEffect) politics.democracyEffect(Q, cause + ':repression', a.democracy, 'pair_repression');
      text = L('PPS, the Hromada and the communists call together for the self-determination of nations. The Ukrainian and Belarusian peasants and the KPP ' +
        'come closer, but the right is stirred, Piłsudski and the Piłsudczycy are angered and the Centre of PPS protests.',
        'PPS, Hromada i komuniści wspólnie wzywają do samostanowienia narodów. Chłopi ukraińscy i białoruscy oraz KPP zbliżają się do nas, ale wzburzenie prawicy ' +
        'wzrasta, stosunki z Piłsudskim się pogarszają, a niezadowolenie piłsudczyków i Centrum PPS wzrasta.') +
        (raided ? L(' The police break up our joint meetings, and democracy weakens.', ' Policja rozpędza nasze wspólne wiece, a demokracja słabnie.') : '');
    }
    S.history.reasons.push({t: t, kind: 'pair_action', id: id});
    writeMirrors(Q);
    return result(Q, text);
  }

  // ---- The workers' consumer cooperative (13.2; card 5.1) ------------------------------------------------

  // Z — 0.92: the share of the strike pay the party itself pays — half while the cooperative works.
  // Z — 1.33 (the user's decision of 25 XI 2026): with unionism adopted the unions carry half of the strike pay, so a strike costs
  // the party half as much; with the cooperative as well, a quarter.
  const UNIONISM_STRIKE_SHARE = 0.5;
  const strikePayShare = S => (cooperativeWorks(S) ? 1 - COOPERATIVE_STRIKE_SHARE : 1) * (rules.profileActive(S, 'unionism') ? UNIONISM_STRIKE_SHARE : 1);

  // ---- The press (13.2): format and restrictions -------------------------------------------------------

  function pressFormatStatus(Q) {
    const S = Q.S;
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    const wait = waitReason(Q, 'party.press_format');
    if (wait) return no(wait);
    if (S.party_orgs.cash + 1e-9 < 1) return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
    return OK;
  }

  // party_journal ↔ popular: 1 T, 1 R, cd 6 M. The popular format adds +10 effective reach and −5 credibility,
  // never written into the base fields; its first adoption gives Centrum +3 dissent once (13.2).
  function pressFormatChoose(Q) {
    syncMirrors(Q);
    const status = pressFormatStatus(Q);
    if (!status.available) throw new Error('pressFormatChoose: ' + status.reason);
    const S = Q.S, press = S.party_orgs.press;
    const next = press.format === 'popular' ? 'party_journal' : 'popular';
    rules.commitMainAction(Q, 'party.press_format', {format: next, resource_cost: {R: 1}});
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - 1);
    press.format = next;
    S.cooldowns['party.press_format'] = Q.time + 6;
    if (next === 'popular' && !press.popular_adopted) {
      press.popular_adopted = true;
      factionReaction(Q, 'centrum', {dissent: 3}, {id: 'party.press_format:popular', kind: 'press_format',
        reverse: {kind: 'press_format', value: 'party_journal'}});
    }
    writeMirrors(Q);
    return result(Q, next === 'popular' ? L('The party press takes a popular format: effective reach +10, credibility −5.',
      'Prasa partyjna staje się gazetą popularną: trafia do większej liczby czytelników (+10), ale mniej jej ufają (−5).')
      : L('The party press returns to the party journal format.', 'Prasa partyjna znów staje się pismem partyjnym.'));
  }

  // A restriction of the press is tied to one act of a competent authority in an event (13.2): recorded once
  // per ID, it expires or is lifted by that ID only.
  function addPressRestriction(Q, spec) {
    const press = Q.S.party_orgs.press;
    if (press.restrictions.some(r => r.id === spec.id)) return false;
    press.restrictions.push({id: spec.id, event_id: spec.event_id || null, reach_penalty: spec.reach_penalty === undefined ? 10 : spec.reach_penalty,
      expires_at: spec.expires_at === undefined ? Q.time + 2 : spec.expires_at, status: 'active'});
    return true;
  }

  function liftPressRestriction(Q, id) {
    const restriction = Q.S.party_orgs.press.restrictions.find(r => r.id === id && r.status === 'active');
    if (!restriction) return false;
    restriction.status = 'lifted';
    return true;
  }

  // ---- The declared line of PPS: eight stance cards (10.5–10.8, 10.10; cards 4.1–4.8) ---------------

  const STANCES = Object.freeze({
    direction: {field: 'direction', action: 'party.direction', cooldown: 6, name: 'Political direction',
      // Z — 1.90 (decision 5A of 13 XII 2026, the user's note „nie jest wiadome tu czym te wybory się od siebie różnią”): two lines renamed.
      values: {parliamentary_socialism: 'Parliamentary socialism', class_independence: 'No coalition with bourgeois parties',
        workers_gains: 'Together with the trade unions', democratic_movement: 'A broad democratic movement'}},
    main_opponent: {field: 'main_opponent', action: 'party.main_opponent', cooldown: 6, name: 'Main opponent',
      values: {nationalist_right: 'The national right', communists: 'The communists', capital_land: 'The defenders of capital and landed estates',
        unconstitutional_force: 'Violence against the constitution, from any side'}},
    // Z — 1.71 (decision 1A of 10 XII 2026): the card „Piłsudski i wojsko” — the line of PPS in the dispute over the command of the army.
    pils_influence: {field: 'pils_influence', action: 'party.pils_influence', cooldown: 6, name: 'Piłsudski and the army',
      values: {support: 'Give the army to Piłsudski', conditional: 'Piłsudski in the army, but under a minister responsible to the Sejm',
        oppose_military_interference: 'The army answers to the government and the Sejm, without a separate power for Piłsudski'}},
    form_of_power: {field: 'form_of_power', action: 'party.form_of_power', cooldown: 6, name: 'What power do we want',
      values: {parliamentarism: 'Parliamentarism', strong_presidency: 'A stronger presidency', workers_councils: 'Workers’ councils'}},
    electoral_base: {field: 'electoral_base', action: 'party.electoral_base', cooldown: 6, name: 'Character of the party',
      values: {workers: 'A workers’ party', workers_peasants: 'A party of workers and peasants', broad_democratic: 'A broad democratic party',
        allied_reach: 'Our own profile, and reach through allies'}},
    slavic_autonomy: {field: 'slavic_autonomy', action: 'party.slavic_autonomy', cooldown: 6, name: 'Slavic minorities: autonomy',
      values: {federation: 'Federation', regional_autonomy: 'Autonomy of the voivodeships', cultural_rights: 'Freedom of language, schools and organisations without autonomy',
        polonisation: 'Polonisation'}},
    jewish_cooperation: {field: 'jewish_cooperation', action: 'party.jewish_cooperation', cooldown: 6, name: 'Cooperation with Jewish organisations',
      values: {broad: 'Broad cooperation and rights in the programme', labour_only: 'Cooperation of workers’ organisations', none: 'No cooperation'}},
    ussr_position: {field: 'ussr_stance', action: 'party.ussr_position', cooldown: 12, name: 'PPS and the Soviet model',
      values: {sympathetic: 'Solidarity with the Soviet state as an attempt to build socialism',
        independent: 'Independence: workers’ cooperation without the Soviet model',
        critical: 'Condemn Soviet authoritarianism and the subordination of the labour movement'}},
  });
  const STANCES_PL = Object.freeze({
    direction: {name: 'Kierunek polityczny', values: {parliamentary_socialism: 'Socjalizm parlamentarny', class_independence: 'Bez koalicji z partiami burżuazyjnymi',
      workers_gains: 'Razem ze związkami zawodowymi', democratic_movement: 'Szeroki ruch demokratyczny'}},
    main_opponent: {name: 'Główny przeciwnik', values: {nationalist_right: 'Prawica narodowa', communists: 'Komuniści',
      capital_land: 'Obrońcy kapitału i wielkiej własności ziemskiej', unconstitutional_force: 'Przemoc wymierzona w konstytucję, z każdej strony'}},
    pils_influence: {name: 'Piłsudski i wojsko', values: {support: 'Oddajmy wojsko Piłsudskiemu',
      conditional: 'Piłsudski w wojsku, ale pod ministrem odpowiedzialnym przed Sejmem',
      oppose_military_interference: 'Wojsko podlega rządowi i Sejmowi, bez osobnej władzy dla Piłsudskiego'}},
    form_of_power: {name: 'Jakiej władzy chcemy', values: {parliamentarism: 'Parlamentaryzm', strong_presidency: 'Silniejsza prezydentura',
      workers_councils: 'Rady robotnicze'}},
    // Z — 1.68 (decision 8A of 5 XII 2026): the card „Kogo reprezentujemy” (until 1.67 „Na kogo stawiamy”).
    electoral_base: {name: 'Kogo reprezentujemy', values: {workers: 'Partia robotnicza', workers_peasants: 'Partia robotników i chłopów',
      broad_democratic: 'Szeroka partia demokratyczna', allied_reach: 'Własny profil i zasięg przez sojuszników'}},
    slavic_autonomy: {name: 'Mniejszości słowiańskie: autonomia', values: {federation: 'Federacja', regional_autonomy: 'Autonomia województw',
      cultural_rights: 'Swoboda języka, szkół i organizacji bez autonomii', polonisation: 'Polonizacja'}},
    jewish_cooperation: {name: 'Współpraca z organizacjami żydowskimi', values: {broad: 'Szeroka współpraca i prawa w programie',
      labour_only: 'Współpraca organizacji robotniczych', none: 'Bez współpracy'}},
    ussr_position: {name: 'PPS wobec modelu sowieckiego', values: {sympathetic: 'Solidarność z państwem sowieckim jako próbą budowy socjalizmu',
      independent: 'Niezależność: współpraca robotnicza bez modelu sowieckiego',
      critical: 'Potępienie sowieckiego autorytaryzmu i podporządkowania ruchu robotniczego'}},
  });
  const stanceName = cardId => L(STANCES[cardId].name, STANCES_PL[cardId].name);
  const stanceValue = (cardId, value) => L(STANCES[cardId].values[value], STANCES_PL[cardId].values[value]);
  // Z — 1.71 (decision 3A of 10 XII 2026): the result of a card of the line says in one sentence what PPS declares („PPS ogłasza, że…”,
  // or „PPS potwierdza, że…” for the present line), then the reactions.
  const STANCE_CLAUSES = Object.freeze({
    direction: {
      parliamentary_socialism: ['it will reach socialism by the parliamentary way: by elections, laws and reforms', 'do socjalizmu chce dojść drogą parlamentarną: przez wybory, ustawy i reformy'],
      class_independence: ['it seeks no coalition with the bourgeois parties and relies on the strength of the workers themselves', 'nie szuka koalicji z partiami burżuazyjnymi i opiera się na sile samych robotników'],
      workers_gains: ['together with the trade unions it defends what the workers have won: the eight-hour day, benefits and labour inspection', 'razem ze związkami zawodowymi broni zdobyczy robotniczych: ośmiogodzinnego dnia pracy, zasiłków i inspekcji pracy'],
      democratic_movement: ['it wants to build a broad democratic movement with all the defenders of the Republic', 'chce budować szeroki ruch demokratyczny ze wszystkimi obrońcami Republiki']},
    main_opponent: {
      nationalist_right: ['its main opponent is the nationalist right', 'jej głównym przeciwnikiem jest prawica narodowa'],
      communists: ['its main opponents are the communists', 'jej głównym przeciwnikiem są komuniści'],
      capital_land: ['its main opponents are the defenders of capital and of the great landed estates', 'jej głównym przeciwnikiem są obrońcy kapitału i wielkiej własności ziemskiej'],
      unconstitutional_force: ['its main opponent is anyone who uses force against the constitution, from the right or from the left', 'jej głównym przeciwnikiem jest każdy, kto sięga po przemoc przeciw konstytucji, z prawa czy z lewa']},
    pils_influence: {
      support: ['it supports the return of Piłsudski at the head of the army, independent of the minister and the Sejm', 'popiera powrót Piłsudskiego na czele wojska, niezależnego od ministra i Sejmu'],
      conditional: ['it will agree to a post for Piłsudski in the army only under a minister responsible to the Sejm', 'zgodzi się na stanowisko dla Piłsudskiego w wojsku tylko pod ministrem odpowiedzialnym przed Sejmem'],
      oppose_military_interference: ['the army must answer to the government and the Sejm, without a separate power for Piłsudski', 'wojsko ma podlegać rządowi i Sejmowi, bez osobnej władzy dla Piłsudskiego']},
    form_of_power: {
      parliamentarism: ['it wants the rule of a majority in the Sejm and a government responsible to the Sejm', 'chce rządów większości w Sejmie i rządu odpowiedzialnego przed Sejmem'],
      strong_presidency: ['it is in favour of a stronger power of the President', 'opowiada się za silniejszą władzą prezydenta'],
      workers_councils: ['its aim is the power of workers’ councils', 'jej celem jest władza rad robotniczych']},
    electoral_base: {
      workers: ['it is above all a workers’ party', 'jest przede wszystkim partią robotników'],
      workers_peasants: ['it is a party of workers and peasants', 'jest partią robotników i chłopów'],
      broad_democratic: ['it wants to be a broad democratic party, also of the intelligentsia and the lower middle class', 'chce być szeroką partią demokratyczną, także inteligencji i drobnomieszczaństwa'],
      allied_reach: ['it keeps its own profile and reaches other voters through its allies', 'zachowuje własny profil, a do innych wyborców dociera przez sojuszników']},
    slavic_autonomy: {
      federation: ['it is in favour of a federal state', 'opowiada się za państwem federacyjnym'],
      regional_autonomy: ['it is in favour of the autonomy of the voivodeships in a unitary state', 'opowiada się za autonomią województw w państwie jednolitym'],
      cultural_rights: ['it defends the freedom of language, schools and organisations of the minorities, without political autonomy', 'broni swobody języka, szkół i organizacji mniejszości, ale bez autonomii politycznej'],
      polonisation: ['it supports neither autonomy nor separate national institutions of the minorities', 'nie popiera ani autonomii, ani odrębnych instytucji narodowych mniejszości']},
    jewish_cooperation: {
      broad: ['it wants broad cooperation with Jewish organisations, above all the Bund, and puts the rights of the Jews in its programme', 'chce szerokiej współpracy z organizacjami żydowskimi, przede wszystkim z Bundem, i wpisuje prawa Żydów do programu'],
      labour_only: ['it cooperates with the Jewish workers’ organisations, above all the Bund', 'współpracuje z żydowskimi organizacjami robotniczymi, przede wszystkim z Bundem'],
      none: ['it takes up no new joint actions with Jewish organisations', 'nie podejmuje nowych wspólnych akcji z organizacjami żydowskimi']},
    ussr_position: {
      sympathetic: ['it stands in solidarity with the Soviet state as an attempt to build socialism', 'solidaryzuje się z państwem sowieckim jako próbą budowy socjalizmu'],
      independent: ['it wants the cooperation of workers without the Soviet model of power', 'chce współpracy robotników wszystkich krajów, ale bez sowieckiego modelu władzy'],
      critical: ['it condemns Soviet authoritarianism and the subordination of the labour movement to the state', 'potępia sowiecką dyktaturę i podporządkowanie ruchu robotniczego władzy']},
  });
  function stanceDeclaration(cardId, value, kept) {
    const clause = (STANCE_CLAUSES[cardId] || {})[value];
    if (!clause) return stanceName(cardId) + ': ' + stanceValue(cardId, value) + '.';
    return kept ? L('PPS confirms that ' + clause[0] + '.', 'PPS potwierdza, że ' + clause[1] + '.') :
      L('PPS declares that ' + clause[0] + '.', 'PPS ogłasza, że ' + clause[1] + '.');
  }
  const STANCE_ORDER = Object.freeze(Object.keys(STANCES));
  // Z — 0.32, the test profile faction_stance_profile_v1: the rejected lines of the factions (10.5).
  const FACTION_STANCE_PROFILE_ID = 'faction_stance_profile_v1';
  const REJECTED = Object.freeze([
    {faction: 'pilsudczycy', field: 'pils_influence', value: 'oppose_military_interference'},
    {faction: 'centrum', field: 'pils_influence', value: 'support'},
    // Z — 1.98 (outline §3.5): the trade unionists want neither a revolution nor the Soviet model; only while the faction exists.
    {faction: 'zwiazkowcy', field: 'form_of_power', value: 'workers_councils'},
    {faction: 'zwiazkowcy', field: 'ussr_position', value: 'sympathetic'},
    // Z — 2.09 (F3A): the peasants of PPS want neither the councils, nor the Soviet model, nor a party of the workers alone.
    {faction: 'chlopi', field: 'form_of_power', value: 'workers_councils'},
    {faction: 'chlopi', field: 'ussr_position', value: 'sympathetic'},
    {faction: 'chlopi', field: 'electoral_base', value: 'workers'},
    // Z — 2.47 (decisions 3 A and 4 A): the Left rejects polonisation and a stronger presidency.
    {faction: 'lewica', field: 'slavic_autonomy', value: 'polonisation'},
    {faction: 'lewica', field: 'form_of_power', value: 'strong_presidency'},
  ]);
  // Z — 2.47 (decisions 3 A and 4 A; P): the relations a new line changes at once. Piłsudski counts only while he lives.
  const LINE_RELATIONS = Object.freeze({
    slavic_autonomy: Object.freeze({polonisation: Object.freeze([['other_minorities_rep', -8], ['zln', 3]])}),
    form_of_power: Object.freeze({strong_presidency: Object.freeze([['pilsudski', 4]])}),
  });
  const lineRelations = (S, cardId, value) => ((LINE_RELATIONS[cardId] || {})[value] || []).filter(([id]) =>
    S.actors.relations[id] !== undefined && !(id === 'pilsudski' && government.pilsudskiDead(S)));
  // „Stosunki z endecją się poprawiają (+3)”, without the full stop.
  const relationMove = (S, id, n) => L(government.relationsWith(S, id).replace(/^r/, 'R') + (n > 0 ? ' improve (+' : ' worsen (−') + Math.abs(n) + ')',
    government.relationsWith(S, id).replace(/^s/, 'S') + (n > 0 ? ' się poprawiają (+' : ' się pogarszają (−') + Math.abs(n) + ')');
  // Axes of the programme projection of PPS (10.8): the method of power, rights and autonomy, Jewish cooperation.
  const PROGRAMME_AXES = Object.freeze({
    form_of_power: {parliamentarism: 2, strong_presidency: 0, workers_councils: -2},
    slavic_autonomy: {federation: 2, regional_autonomy: 1, cultural_rights: 0, polonisation: -2},
    jewish_cooperation: {broad: 2, labour_only: 0, none: -2},
  });

  function strategyOf(S) {
    return S.actors.pps.strategy;
  }

  function stanceCooldownKey(cardId) {
    return STANCES[cardId].action;
  }

  const PILS_OUT_OF_ARMY = T(1923, 7);
  function stanceAvailable(Q, cardId) {
    // Z — 1.50 (Q3A): on the path of Sanacja the line towards Piłsudski is the card „Stosunek do rządów Piłsudskiego” (PolishSecurity).
    if (cardId === 'pils_influence' && rules.chapterNumber(Q.S) === 2 && Q.S.chapter_two && Q.S.chapter_two.path === 'S') return false;
    // Z — 1.54 (decision 4A): on the path L Piłsudski is under arrest; the card „Piłsudski w Sulejówku” takes the place of the line.
    if (cardId === 'pils_influence' && rules.chapterNumber(Q.S) === 2 && Q.S.chapter_two && Q.S.chapter_two.path === 'L') return false;
    // Z — 1.71 (decision 1A of 10 XII 2026): in chapter I the card „Piłsudski i wojsko” comes only once Piłsudski has left his last military
    // function (2 VII 1923, PL-MILITARY-CASE-1923-1926); until then the opening line holds.
    if (cardId === 'pils_influence' && rules.chapterNumber(Q.S) === 1 && Q.time < PILS_OUT_OF_ARMY) return false;
    // Z — 2.41 (A10): the dispute over the command of the army belongs to the years 1923–1926, so the card does not come while a cabinet of the
    // sanacja governs, from chapter III on, or after the death of Piłsudski.
    if (cardId === 'pils_influence' && (rules.chapterNumber(Q.S) > 2 || (Q.S.cabinet && Q.S.cabinet.sanacja) || government.pilsudskiDead(Q.S))) return false;
    return partyReady(Q) && !!STANCES[cardId] && Q.S.chapter.status !== 'ended' && rules.cooldownRemaining(Q, stanceCooldownKey(cardId)) === 0;
  }

  // Z — 0.51 (the user, 4 X 2026; it replaces Z — 0.32): the present line can be chosen again. Confirming it costs this
  // month's action and the card's usual wait, like a change, and changes nothing else.
  // Z — 0.57 (item 6 of the play notes of 5 X 2026): a line with no effect is no longer offered; its name stays for a save
  // that declared it.
  const RETIRED_STANCES = Object.freeze({electoral_base: Object.freeze(['allied_reach'])});

  function stanceStatus(Q, cardId, value) {
    const card = STANCES[cardId];
    if (!card || !card.values[value]) return no(L('Unknown line.', 'Nieznana linia.'));
    if ((RETIRED_STANCES[cardId] || []).indexOf(value) >= 0) return no(L('This line is no longer offered.', 'Ta linia nie jest już dostępna.'));
    // Z — 1.30 (decision B of 24 XI 2026): a change of the line costs no month; the shared rest of the line cards stays.
    const wait = waitReason(Q, stanceCooldownKey(cardId));
    if (wait) return no(wait);
    return OK;
  }

  // The projection of the declared line on the axes of offers (10.8), kept in S.actors.pps.program: the
  // programmes of the cabinet configurations stay those of stage 3 (P); the projection is the record of
  // the party's own programme for its offers and the report.
  function writeProgramme(S) {
    const strategy = strategyOf(S), program = {};
    for (const field of Object.keys(PROGRAMME_AXES)) program[field] = PROGRAMME_AXES[field][strategy[field]];
    S.actors.pps.program = program;
    return program;
  }

  // One declaration (10.5): 1 T, 0 R, cd 6 M (the Soviet model 12 M); the new line is recorded, the rejecting
  // faction of the test profile +3 dissent, and the reactions of 10.7, 10.8 and 10.10 once.
  // Z — 1.30: a declaration of the line is recorded without this month's action; the card rests as after an action.
  const LINE_CHANGE_CREDIBILITY = 3;
  function lineRecord(Q, actionId, fields) {
    Q.S.history.actions.push(Object.assign({t: Q.time, action_id: actionId, cost_t: 0}, fields));
    rules.startCardRest(Q);
  }

  function stanceChoose(Q, cardId, value) {
    syncMirrors(Q);
    const status = stanceStatus(Q, cardId, value);
    if (!status.available) throw new Error('stanceChoose: ' + status.reason);
    return applyStance(Q, cardId, value);
  }
  // Z — 1.90 (decision 4A of 13 XII 2026): a line adopted outside its card — the postulate „Arbitraż prezydencki” of the constitutional
  // debate adopts the line „Silniejsza prezydentura” with the ordinary effects of a change of line, without the month and the card.
  function adoptLine(Q, cardId, value) {
    syncMirrors(Q);
    if (!STANCES[cardId] || !STANCES[cardId].values[value]) throw new Error('adoptLine: unknown line ' + cardId + '/' + value);
    return applyStance(Q, cardId, value);
  }
  function applyStance(Q, cardId, value) {
    const S = Q.S, t = Q.time, card = STANCES[cardId], strategy = strategyOf(S);
    const previous = strategy[card.field];
    // Z — 1.41 (decision C4A): an announced line feeds its characteristics every month; the opening line feeds nothing until announced.
    rules.profileAnnounce(S, card.field, value);
    // Z — 2.00 (decision P1B of 18 XII 2026): announcing broad cooperation counts once as a joint action with the Bund (+5 trust).
    if (card.field === 'jewish_cooperation' && value === 'broad' && S.actors.bund) bundJointAction(Q, {id: 'line:jewish_cooperation:broad', result: 'success'});
    if (previous === value) {
      // The confirmed present line: the month and the wait of the card, no record of a change, no reaction (Z — 0.51).
      lineRecord(Q, card.action, {from: previous, to: value, kept: true});
      S.cooldowns[stanceCooldownKey(cardId)] = t + card.cooldown;
      writeMirrors(Q);
      return result(Q, stanceDeclaration(cardId, value, true));
    }
    lineRecord(Q, card.action, {from: previous, to: value});
    // Z — 2.43: a sharp act (rules.sharpAct).
    if (cardId === 'form_of_power' && value === 'workers_councils') rules.sharpAct(Q, 1, 'line:workers_councils');
    strategy[card.field] = value;
    // Z — 1.31 (decision D2A of 24 XI 2026): every change of the line costs the credibility of PPS.
    government.changeCredibility(Q, 'line:' + card.field + ':t' + t, -LINE_CHANGE_CREDIBILITY, 'line_change');
    S.actors.pps.strategy_history.push({t: t, field: card.field, from: previous, to: value});
    S.cooldowns[stanceCooldownKey(cardId)] = t + card.cooldown;
    const reverse = {kind: 'strategy', field: card.field, value: previous, objection: value};
    const lines = [];
    for (const rule of REJECTED) {
      if (rule.field === card.field && rule.value === value && factionsOf(S)[rule.faction] && !factionsOf(S)[rule.faction].spent) {
        factionReaction(Q, rule.faction, {dissent: 3}, {id: card.action + ':' + value + ':t' + t, kind: 'stance', reverse: reverse});
        lines.push(L('The discontent of ' + FACTION_NAMES[rule.faction] + ' rises (+3)', 'Niezadowolenie ' + FACTION_GEN_PL[rule.faction] + ' wzrasta (+3)'));
      }
    }
    for (const [id, n] of lineRelations(S, cardId, value)) {
      government.changeRelation(Q, id, n, card.action + ':' + value + ':t' + t);
      lines.push(relationMove(S, id, n));
    }
    if (cardId === 'pils_influence') {
      if (value === 'support') {
        const recent = S.actors.pps.strategy_history.some(h => h.field === 'pils_influence' && h.to === 'support' && h.t !== t && t - h.t < 12);
        if (!recent) {
          government.changeRelation(Q, 'pilsudski', 4, 'party.pils_influence:support');
          lines.push(L('relation with Piłsudski +4', 'Stosunki z Piłsudskim się poprawiają (+4)'));
        }
      } else if (value === 'oppose_military_interference') {
        government.changeRelation(Q, 'pilsudski', -4, 'party.pils_influence:oppose');
        lines.push(L('relation with Piłsudski −4', 'Stosunki z Piłsudskim się pogarszają (−4)'));
      }
    }
    if (cardId === 'form_of_power' && value === 'workers_councils' && !S.actors.pps.councils_adopted) {
      S.actors.pps.councils_adopted = true;
      factionReaction(Q, 'lewica', {strength: 4}, {id: 'party.form_of_power:workers_councils:strength', kind: 'stance_strength', reverse: null});
      factionReaction(Q, 'centrum', {dissent: 3}, {id: 'party.form_of_power:workers_councils', kind: 'stance', reverse: reverse});
      lines.push(L('Lewica +4 strength, Centrum dissent +3', 'Lewica PPS rośnie w siłę (+4), a niezadowolenie Centrum PPS wzrasta (+3)'));
    }
    if (cardId === 'ussr_position') {
      if (value === 'sympathetic') {
        if (!S.actors.pps.ussr_bonus_used) {
          S.actors.pps.ussr_bonus_used = true;
          government.changeRelation(Q, 'kpp', 5, 'party.ussr_position:sympathetic');
          lines.push(L('relation with the KPP +5', 'Stosunki z KPP się poprawiają (+5)'));
        }
        factionReaction(Q, 'centrum', {dissent: 5}, {id: 'party.ussr_position:sympathetic:t' + t, kind: 'stance', reverse: reverse});
        lines.push(L('Centrum dissent +5', 'Niezadowolenie Centrum PPS wzrasta (+5)'));
      } else if (value === 'critical') {
        government.changeRelation(Q, 'kpp', -5, 'party.ussr_position:critical:t' + t);
        lines.push(L('relation with the KPP −5', 'Stosunki z KPP się pogarszają (−5)'));
      }
    }
    writeProgramme(S);
    writeMirrors(Q);
    // Z — 1.60 (audit of chapter II): in Polish every reaction is a sentence („Stosunki z KPP się poprawiają (+5).”).
    // Z — 1.71 (decision 3A): first what PPS declares, then the reactions; no filler when there is none.
    return result(Q, stanceDeclaration(cardId, value, false) + (lines.length ? ' ' + lines.join(L('; ', '. ')) + '.' : ''));
  }

  // Z — 2.41 (R2 U4, U29–U33): what a change of the line does at once, said on the option by the same rules as applyStance: the factions that
  // reject it, the relations, and the loss of credibility that every change costs.
  function stanceChangeNote(Q, cardId, value) {
    const S = Q.S, field = STANCES[cardId].field, dissent = {}, parts = [], factions = factionsOf(S);
    const angry = (id, n) => { if (factions[id] && !factions[id].spent) dissent[id] = (dissent[id] || 0) + n; };
    for (const rule of REJECTED) if (rule.field === field && rule.value === value) angry(rule.faction, 3);
    for (const [id, n] of lineRelations(S, cardId, value)) parts.push(relationMove(S, id, n) + '.');
    if (cardId === 'pils_influence' && value === 'support' &&
      !S.actors.pps.strategy_history.some(h => h.field === 'pils_influence' && h.to === 'support' && Q.time - h.t < 12)) parts.push(L('Our relations with Piłsudski improve (+4).', 'Stosunki z Piłsudskim się poprawiają (+4).'));
    if (cardId === 'pils_influence' && value === 'oppose_military_interference') parts.push(L('Our relations with Piłsudski worsen (−4).', 'Stosunki z Piłsudskim się pogarszają (−4).'));
    if (cardId === 'form_of_power' && value === 'workers_councils' && !S.actors.pps.councils_adopted) {
      if (factions.lewica && !factions.lewica.spent) parts.push(L('The Left of PPS grows in strength (+4).', 'Lewica PPS rośnie w siłę (+4).'));
      angry('centrum', 3);
    }
    if (cardId === 'ussr_position' && value === 'sympathetic') {
      if (!S.actors.pps.ussr_bonus_used) parts.push(L('Our relations with the KPP improve (+5).', 'Stosunki z KPP się poprawiają (+5).'));
      angry('centrum', 5);
    }
    if (cardId === 'ussr_position' && value === 'critical') parts.push(L('Our relations with the KPP worsen (−5).', 'Stosunki z KPP się pogarszają (−5).'));
    const ids = Object.keys(dissent).sort((a, b) => dissent[b] - dissent[a]), same = ids.every(id => dissent[id] === dissent[ids[0]]);
    if (ids.length) parts.push(same ? L('The discontent of ' + andJoin(ids.map(id => FACTION_NAMES[id])) + ' rises (+' + dissent[ids[0]] + ').', 'Niezadowolenie ' + andJoin(ids.map(id => FACTION_GEN_PL[id])) + ' wzrasta (+' + dissent[ids[0]] + ').') :
      L('The discontent of ' + andJoin(ids.map(id => FACTION_NAMES[id] + ' (+' + dissent[id] + ')')) + ' rises.', 'Niezadowolenie ' + andJoin(ids.map(id => FACTION_GEN_PL[id] + ' (+' + dissent[id] + ')')) + ' wzrasta.'));
    parts.push(L('We change our mind, so the voters believe us less (−' + LINE_CHANGE_CREDIBILITY + ').', 'Zmieniamy zdanie, więc wyborcy mniej nam wierzą (−' + LINE_CHANGE_CREDIBILITY + ').'));
    // The first announcement of the broad cooperation counts as a joint action with the Bund (applyStance).
    if (cardId === 'jewish_cooperation' && value === 'broad' && S.actors.bund && !S.actors.bund.joint_actions.some(a => a.id === 'line:jewish_cooperation:broad')) parts.unshift(L('The Bund trusts us more (+5).', 'Bund bardziej nam ufa (+5).'));
    return parts.join(' ');
  }
  // What an announced line builds every month, in words; the lines with two characteristics have a sentence of their own.
  const GROW_WORDS = Object.freeze({
    parliamentarism: ['Parliamentarism slowly grows stronger in the party.', 'W partii powoli umacnia się parlamentaryzm.'],
    reformism: ['Reformism slowly grows stronger in the party.', 'W partii powoli umacnia się reformizm.'],
    radicalism: ['The party slowly grows more radical.', 'Partia powoli się radykalizuje.'],
    unionism: ['The party relies more and more on the unions.', 'Partia coraz mocniej opiera się na związkach.'],
    militarism: ['Militarism slowly grows stronger in the party.', 'W partii powoli umacnia się militaryzm.'],
    federalism: ['PPS slowly becomes a party of many nationalities.', 'PPS powoli staje się partią wielu narodowości.'],
    worker_peasant: ['The alliance of workers and peasants slowly grows stronger.', 'Sojusz robotników i chłopów powoli się umacnia.'],
    urban: ['PPS slowly becomes a party of the towns.', 'PPS powoli staje się partią miast.'],
    nationalism: ['Nationalism slowly grows stronger in the party.', 'W partii powoli umacnia się nacjonalizm.'],
    'parliamentarism+reformism': ['Parliamentarism and reformism slowly grow stronger in the party.', 'W partii powoli umacniają się parlamentaryzm i reformizm.'],
    'radicalism+unionism': ['The party slowly grows more radical and relies more and more on the unions.', 'Partia powoli się radykalizuje i coraz mocniej opiera się na związkach.'],
    'federalism+worker_peasant': ['PPS slowly becomes a party of many nationalities, and the alliance of workers and peasants grows stronger.', 'PPS powoli staje się partią wielu narodowości, a sojusz robotników i chłopów się umacnia.'],
  });
  const growSentence = ids => { const w = GROW_WORDS[ids.join('+')]; return w ? L(w[0], w[1]) : ids.map(id => GROW_WORDS[id]).filter(Boolean).map(x => L(x[0], x[1])).join(' '); };
  const lowerFirst = text => (/^PPS/.test(text) ? text : text.charAt(0).toLowerCase() + text.slice(1));
  function stanceView(Q, cardId) {
    syncMirrors(Q);
    const card = STANCES[cardId];
    const current = strategyOf(Q.S)[card.field];
    for (const value of Object.keys(card.values)) {
      Q['pl_stance_' + value + '_why'] = stanceStatus(Q, cardId, value).reason;
      Q['pl_stance_' + value + '_present'] = value === current ? 1 : 0;
      Q['pl_stance_' + value + '_note'] = value === current ? '' : stanceChangeNote(Q, cardId, value);
      const grows = (rules.PROFILE_LINE[card.field] || {})[value] || [];
      Q['pl_stance_' + value + '_grows'] = grows.length ? growSentence(grows) : '';
    }
    Q.pl_stance_current = card.values[current] ? stanceValue(cardId, current) : L('not declared', 'nie zadeklarowano');
    Q.pl_stance_line = card.values[current] ? L('The present line: **' + stanceValue(cardId, current) + '**.', 'Obecna linia: **' + stanceValue(cardId, current) + '**.') :
      L('The party has not taken a stand yet.', 'Partia nie zajęła jeszcze stanowiska.');
    // Z — 1.71 (decision 1A of 10 XII 2026): the card „Piłsudski i wojsko” says where Piłsudski stands now — out of the army since VII 1923,
    // or back in it through an executed agreement on a military function or the inspectorate.
    if (cardId === 'pils_influence') {
      const S = Q.S, id = S.actors.pilsudski && S.actors.pilsudski.agreement_id, agreement = id ? S.agreements[id] : null;
      const back = !!agreement && agreement.status === 'active' && agreement.execution_started_at !== null &&
        (agreement.variant === 'military_function' || agreement.variant === 'inspectorate');
      Q.pl_pils_army_now = back ? L('Under an agreement with the government Piłsudski is back in the army, but the dispute over who should command it goes on.',
        'Na mocy porozumienia z rządem Piłsudski wrócił do wojska, ale spór o to, kto ma dowodzić armią, trwa dalej.') :
        L('Since July 1923 Piłsudski has held no function in the army.', 'Od lipca 1923 roku Piłsudski nie pełni żadnej funkcji w wojsku.');
    }
    // Z — 1.59: the pair actions on the cards of the line (the Bund, the front with the Hromada).
    for (const id of Object.keys(PAIR_ACTIONS)) Q['pl_pair_' + id + '_why'] = pairActionStatus(Q, id).reason;
    // Z — 1.41 (decision C4A): the present line says what it builds every month, or that confirming it will start that.
    const builds = (rules.PROFILE_LINE[card.field] || {})[current] || [];
    const P = rules.profileState(Q.S), announced = !!(P && P.announced && P.announced[card.field] === current);
    // One variable per card: the top bar runs this view for every card of the line.
    // Z — 2.41 (R2 U4, U41): the growth in a sentence, and the reminder that a declaration of the line leaves the decision of the month free.
    Q['pl_line_confirm_' + cardId] = (!builds.length ? L('Confirming it changes nothing.', 'Potwierdzenie niczego nie zmienia.') :
      announced ? growSentence(builds) : L('Once we confirm it, it begins to work: ', 'Gdy ją potwierdzimy, zacznie działać: ') + lowerFirst(growSentence(builds))) +
      L(' This does not take the decision of the month.', ' To nie zajmuje decyzji miesiąca.');
  }

  // Z — 1.66 (decision 6A of 5 XII 2026): the card of the economic programme left the game; its bonus to the campaigns repeated the card
  // „Na kogo stawiamy”. The priorities of an old save stay in the state and no longer work (PolishProjects.programmeOf); the rules of the
  // card went with 2.41 (A15).
  const sameSet = (a, b) => a.length === b.length && a.every(x => b.indexOf(x) >= 0);

  // ---- Cooperation with the KPP (9.5–9.6; card 6.7) and the Bund (5.5) -----------------------------------

  const channelOpen = S => !!(S.actors.kpp_channel && S.actors.kpp_channel.contact_open);

  // Partner discipline in a joint action (Z — 0.25, M13): from the relation and the fit of the demands to
  // the partner's goal, never from the mood inside PPS.
  const LEVELS = Object.freeze(['limited', 'broad', 'structural']);
  function goalFit(demandLevel, partnerGoal) {
    const d = LEVELS.indexOf(demandLevel), g = LEVELS.indexOf(partnerGoal);
    if (d < 0 || g < 0) throw new Error('goalFit: unknown level');
    return d >= g ? 100 : d === g - 1 ? 50 : 0;
  }

  function partnerCompliance(relation, fit) {
    return clip((relation + fit) / 200, 0.10, 0.90);
  }

  // The acceptance inside PPS of cooperation with the KPP (9.5): the strength-weighted mean of the factions.
  function internalAcceptance(S) {
    const cc = S.actors.communist_cooperation, f = factionsOf(S);
    return factionIds(f).reduce((n, id) => n + f[id].strength * (cc.pps_internal_acceptance[id] || 0), 0) / 100;
  }

  // The Centre's objection in a joint strike (9.6, M13): +5 full, +2 limited while acceptance is below 60.
  function centrumObjection(S, mode) {
    if (internalAcceptance(S) >= 60) return 0;
    return mode === 'full' ? 5 : mode === 'limited' ? 2 : 0;
  }

  // A trial record per real action (9.6, 10.4.5): one record per action ID, so the protection and the end
  // of the same demonstration never make two successes; a talk is not a trial.
  function recordTrial(S, record) {
    const cc = S.actors.communist_cooperation;
    if (cc.trial_records.some(r => r.action_id === record.action_id)) return false;
    cc.trial_records.push(Object.assign({id: 'trial-' + (cc.trial_records.length + 1), kind: 'strike', mode: 'none', terms: {},
      partner_response: null, ended_as_agreed: false, result: 'none'}, record));
    return true;
  }

  // The outcome of one joint action (9.5), recorded once per trial ID. The executed actions come with the
  // strikes and demonstrations of stage 6; stage 5 records their consequences: a failure lowers the relation
  // by 5 and counts one more failed action; a breach of the agreed rules costs 15 of acceptance in each faction.
  const TRIAL_OUTCOMES = Object.freeze(['success', 'failure', 'breach']);

  function resolveTrial(Q, actionId, outcome) {
    const S = Q.S, cc = S.actors.communist_cooperation;
    if (TRIAL_OUTCOMES.indexOf(outcome) < 0) throw new Error('resolveTrial: unknown outcome ' + outcome);
    const record = cc.trial_records.find(r => r.action_id === actionId);
    if (!record) throw new Error('resolveTrial: no trial ' + actionId);
    if (record.result !== 'pending') return record;
    record.result = outcome;
    record.ended_as_agreed = outcome === 'success';
    record.resolved_at = Q.time;
    if (outcome === 'failure') {
      cc.failed_joint_actions = (cc.failed_joint_actions || 0) + 1;
      government.changeRelation(Q, 'kpp', -5, 'trial_failed:' + actionId);
    }
    if (outcome === 'breach') kppRuleBroken(Q);
    S.history.reasons.push({t: Q.time, kind: 'kpp_trial', action_id: actionId, outcome: outcome});
    return record;
  }

  function successfulTrials(S) {
    return S.actors.communist_cooperation.trial_records.filter(r => r.result === 'success');
  }

  // The existing demands of a joint action (a strike, a demonstration or a protective action) come with the
  // unions and strikes of stage 6; `demands` lists them when they exist.
  const openDemands = S => (S.actors.communist_cooperation.demands || []).filter(d => d.status === 'open');

  function kppStepStatus(Q, step) {
    const S = Q.S, cc = S.actors.communist_cooperation, relation = S.actors.relations.kpp;
    if (!channelOpen(S)) return no(L('No open channel to the KPP.', 'Brak otwartego kanału do KPP.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    if (step === 'trial') {
      if (relation < 30) return no(L('Needs a relation of 30 with the KPP; it is ' + fmt(relation) + '.', 'Nasze stosunki z KPP są jeszcze zbyt chłodne.'));
      if (!openDemands(S).length) return no(L('Needs an existing joint demand; in this chapter a trial is agreed in a strike, in its step of cooperation with the communists.', 'Najpierw trzeba wspólnie z komunistami poprowadzić strajk.'));
      return OK;
    }
    if (step === 'rules') {
      const done = successfulTrials(S);
      if (done.length < 2 || !done.some(r => r.mode === 'full') || new Set(done.map(r => r.action_id)).size < 2) {
        return no(L('Needs two different successful joint actions, one of them full cooperation.', 'Wymaga dwóch różnych udanych wspólnych akcji, w tym jednej pełnej współpracy.'));
      }
      if (relation < 50) return no(L('Needs a relation of 50 with the KPP.', 'Nasze stosunki z KPP są jeszcze zbyt chłodne.'));
      return OK;
    }
    if (step === 'agreement') {
      if (!cc.rules_agreed) return no(L('Needs rules accepted by both sides.', 'Wymaga zasad przyjętych przez obie strony.'));
      if (internalAcceptance(S) < 60) return no(L('Needs the acceptance of 60 inside PPS.', 'Partia nie jest jeszcze gotowa na taką współpracę.'));
      if (S.party_orgs.cash + 1e-9 < 1) return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
      return OK;
    }
    return no(L('Unknown step.', 'Nieznany krok.'));
  }

  function kppAgendaAvailable(Q) {
    return partyReady(Q) && channelOpen(Q.S);
  }

  // Z — 1.71 (decision 4A of 10 XII 2026): the card „Współpraca z KPP” — while the contact lasts, six months after it was opened and then
  // every six months (CARD_REST_MONTHS): a joint meeting against high prices and unemployment, the contact on strikes only, or a break.
  // The proposals of the communists are documented (open letters to the CKW and the class unions for a joint May Day and joint action
  // against high prices, unemployment and cuts in social insurance, 1922–1926), and so are the bans of the PPS leadership and local joint
  // actions against them (PL-CARDS-1.71); the effects are game design (P).
  const KPP_JOINT = Object.freeze({cost: 1, impulse: 1, kpp: 5, right: 3, centrum: 4, centrum_opponent: 3, lewica: 3});
  const KPP_BREAK = Object.freeze({kpp: 5, centrum: 3, lewica: 3});
  const KPP_REVIEW_MONTHS = 6;
  function kppCooperationAvailable(Q) {
    const S = Q.S, channel = S && S.actors && S.actors.kpp_channel;
    return partyReady(Q) && channelOpen(S) && channel.opened_at !== null && Q.time >= channel.opened_at + KPP_REVIEW_MONTHS;
  }
  function kppJointStatus(Q) {
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    if (Q.S.party_orgs.cash + 1e-9 < KPP_JOINT.cost) return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
    return OK;
  }
  function kppCooperationView(Q) {
    syncMirrors(Q);
    const channel = Q.S.actors.kpp_channel;
    Q.pl_kppc_since = channel.opened_at !== null ? rules.monthYear(channel.opened_at, 'gen') : '';
    Q.pl_kppc_joint_reason = kppJointStatus(Q).reason || '';
    // Z — 2.41: the Centre protests more under the line that names the communists the main opponent (kppJointAction).
    Q.pl_kppc_centrum = KPP_JOINT.centrum + (Q.S.actors.pps.strategy.main_opponent === 'communists' ? KPP_JOINT.centrum_opponent : 0);
  }
  function kppJointAction(Q) {
    syncMirrors(Q);
    const status = kppJointStatus(Q);
    if (!status.available) throw new Error('kppJointAction: ' + status.reason);
    const S = Q.S, t = Q.time, cause = 'kpp.joint_action:t' + t;
    rules.commitMainAction(Q, 'kpp.joint_action', {resource_cost: {R: KPP_JOINT.cost}});
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - KPP_JOINT.cost);
    government.changeRelation(Q, 'kpp', KPP_JOINT.kpp, cause);
    if (electorate.hasCells(S)) impulse(Q, cell => cell.class_id === 'workers', KPP_JOINT.impulse);
    const politics = globalThis.PolishPolitics;
    if (politics && politics.rightMobilise) politics.rightMobilise(Q, KPP_JOINT.right, cause);
    const centrum = KPP_JOINT.centrum + (S.actors.pps.strategy.main_opponent === 'communists' ? KPP_JOINT.centrum_opponent : 0);
    factionReaction(Q, 'centrum', {dissent: centrum}, {id: cause + ':centrum', kind: 'kpp_joint', reverse: null});
    const lewica = S.actors.pps.factions.lewica;
    if (lewica && !lewica.split && lewica.dissent > 0) {
      factionReaction(Q, 'lewica', {dissent: -Math.min(KPP_JOINT.lewica, lewica.dissent)}, {id: cause + ':lewica', kind: 'kpp_joint', reverse: null});
    }
    rules.seedProfile(Q, 'radicalism', 1, 'kpp.joint_action');
    // Z — 2.43: a sharp act (rules.sharpAct).
    rules.sharpAct(Q, 1, 'kpp.joint_action');
    S.history.reasons.push({t: t, kind: 'kpp_joint_action'});
    writeMirrors(Q);
    return result(Q, L('PPS and the KPP hold a joint meeting against high prices and unemployment. The workers and the communists come closer to us and ' +
      'the Left of the party is pleased, but the Centre protests and the right is stirred.',
      'PPS i KPP organizują wspólny wiec przeciw drożyźnie i bezrobociu. Robotnicy przychylniej odnoszą się do PPS, stosunki z KPP się poprawiają, a niezadowolenie Lewicy PPS spada, ' +
      'ale niezadowolenie Centrum PPS i wzburzenie prawicy wzrasta.'));
  }
  function kppKeepContact(Q) {
    Q.S.history.actions.push({t: Q.time, action_id: 'kpp.contact.kept', cost_t: 0});
    rules.skipCard(Q);
    return result(Q, L('The contact with the KPP stays, but only on strikes and in the Sejm.', 'Kontakt z KPP zostaje, ale tylko w sprawie strajków i głosowań w Sejmie.'));
  }
  function kppBreakContact(Q) {
    syncMirrors(Q);
    const S = Q.S, t = Q.time, cause = 'kpp.contact.broken:t' + t;
    S.actors.kpp_channel = Object.assign({}, S.actors.kpp_channel, {contact_open: false, broken_at: t, broken_chapter: rules.chapterNumber(S)});
    S.history.actions.push({t: t, action_id: 'kpp.contact.broken', cost_t: 0});
    government.changeRelation(Q, 'kpp', -KPP_BREAK.kpp, cause);
    const centrum = S.actors.pps.factions.centrum;
    if (centrum && centrum.dissent > 0) {
      factionReaction(Q, 'centrum', {dissent: -Math.min(KPP_BREAK.centrum, centrum.dissent)}, {id: cause + ':centrum', kind: 'kpp_break', reverse: null});
    }
    factionReaction(Q, 'lewica', {dissent: KPP_BREAK.lewica}, {id: cause + ':lewica', kind: 'kpp_break', reverse: null});
    rules.skipCard(Q);
    writeMirrors(Q);
    return result(Q, L('PPS breaks off the contact with the KPP. The Centre of the party is relieved and the Left is displeased; the communists will no ' +
      'longer cooperate fully in our strikes.', 'PPS zrywa kontakt z KPP. Niezadowolenie Centrum PPS spada, a Lewicy PPS wzrasta. Komuniści nie będą ' +
      'już w pełni współpracować przy naszych strajkach.'));
  }

  // The next steps of 9.5 in the party agenda, each 1 T (the broader agreement also 1 R).
  function kppStep(Q, step) {
    syncMirrors(Q);
    const status = kppStepStatus(Q, step);
    if (!status.available) throw new Error('kppStep: ' + status.reason);
    const S = Q.S, cc = S.actors.communist_cooperation, t = Q.time;
    rules.commitMainAction(Q, 'kpp.' + step, step === 'agreement' ? {resource_cost: {R: 1}} : {});
    rules.seedProfile(Q, 'radicalism', 2, 'kpp.' + step);
    // Z — 1.07 (decision 5A of the characteristics): a step with the KPP while the communists are our main opponent angers the Centre.
    if (S.actors.pps.strategy.main_opponent === 'communists') {
      government.factionReaction(Q, 'centrum', {dissent: 3}, {id: 'line_contrary:kpp.' + step + ':t' + t, kind: 'line_contrary', reverse: null});
    }
    if (step === 'trial') {
      const demand = openDemands(S)[0];
      demand.status = 'agreed';
      recordTrial(S, {action_id: demand.id, kind: demand.kind || 'strike', mode: 'agreed', terms: {level: demand.level || 'broad'}, result: 'pending'});
      return result(Q, L('PPS and the KPP agree on a trial of joint action for ' + (demand.name || 'the joint demand') + '.',
        'PPS i KPP uzgadniają próbę wspólnej akcji (' + (demand.name || 'wspólny postulat') + ').'));
    }
    if (step === 'rules') {
      cc.rules = {legal_vote: true, no_forced_merger: true, agreed_strike_end: true};
      cc.rules_agreed = true;
      return result(Q, L('The rules of a broader cooperation are agreed: legality, no violence and the independence of PPS.',
        'Uzgodniono zasady szerszej współpracy: legalność, wyrzeczenie się przemocy i niezależność PPS.'));
    }
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - 1);
    cc.active_agreement = {agreed_at: t, goal: 'joint_workers_action'};
    // Z — 1.98 (outline §3.5): the trade unionists want no communists in the leadership of the unions; they demand the end of the agreement.
    const unionists = unionistsHere(S);
    if (unionists) government.factionReaction(Q, 'zwiazkowcy', {dissent: UNIONISTS.kpp_agreement}, {id: 'kpp.agreement:zwiazkowcy:t' + t, kind: 'kpp_agreement',
      reverse: {kind: 'kpp_agreement'}});
    // Z — 2.09 (F3A): the peasants of PPS do not want the communists either.
    const peasants = peasantsHere(S);
    if (peasants) government.factionReaction(Q, 'chlopi', {dissent: UNIONISTS.kpp_agreement}, {id: 'kpp.agreement:chlopi:t' + t, kind: 'kpp_agreement',
      reverse: {kind: 'kpp_agreement'}});
    writeMirrors(Q);
    return result(Q, L('PPS and the KPP conclude a broader agreement for joint workers’ action.', 'PPS i KPP zawierają szersze porozumienie o wspólnej akcji robotniczej.') +
      (unionists ? ' ' + L('The discontent of the trade unionists rises (+' + UNIONISTS.kpp_agreement + ').', 'Niezadowolenie związkowców wzrasta (+' + UNIONISTS.kpp_agreement + ').') : '') +
      (peasants ? ' ' + L('The discontent of the peasants of PPS rises (+' + UNIONISTS.kpp_agreement + ').', 'Niezadowolenie chłopów z PPS wzrasta (+' + UNIONISTS.kpp_agreement + ').') : ''));
  }

  // Z — 2.11 (F, the card „Komuniści proponują front”): the united popular front is the broader agreement of 9.5 made at once, without the
  // steps of the party agenda: the channel opens, the rules are taken as agreed, and the trade unionists and the peasants of PPS protest as
  // after the agreement of the agenda. The cost and the relations are paid by the card (PolishSecurity.front4Choose).
  const kppFrontWho = S => ({zwiazkowcy: unionistsHere(S), chlopi: peasantsHere(S), dissent: UNIONISTS.kpp_agreement});
  function kppFront(Q, extra) {
    const S = Q.S, cc = S.actors.communist_cooperation, t = Q.time;
    if (!(S.actors.kpp_channel && S.actors.kpp_channel.contact_open)) {
      S.actors.kpp_channel = Object.assign({}, S.actors.kpp_channel, {contact_open: true, opened_at: t});
    }
    if (!cc.rules_agreed) {
      cc.rules = {legal_vote: true, no_forced_merger: true, agreed_strike_end: true};
      cc.rules_agreed = true;
    }
    cc.active_agreement = Object.assign({agreed_at: t, goal: 'joint_workers_action'}, extra || {});
    const who = kppFrontWho(S);
    if (who.zwiazkowcy) government.factionReaction(Q, 'zwiazkowcy', {dissent: who.dissent}, {id: 'kpp.front:zwiazkowcy:t' + t, kind: 'kpp_agreement',
      reverse: {kind: 'kpp_agreement'}});
    if (who.chlopi) government.factionReaction(Q, 'chlopi', {dissent: who.dissent}, {id: 'kpp.front:chlopi:t' + t, kind: 'kpp_agreement',
      reverse: {kind: 'kpp_agreement'}});
    return who;
  }

  // The Bund is an organisation, not a party (5.5): its trust changes only by an executed joint action,
  // once per action (P: +5 when it ended as agreed, −5 when a side broke the rules).
  function bundJointAction(Q, action) {
    const bund = Q.S.actors.bund;
    if (bund.joint_actions.some(a => a.id === action.id)) return bund.trust;
    bund.joint_actions.push({id: action.id, t: Q.time, result: action.result});
    bund.trust = clip(bund.trust + (action.result === 'success' ? 5 : action.result === 'breach' ? -5 : 0), 0, 100);
    return bund.trust;
  }

  // ---- Z — 2.00 (the path with the minorities; the user's decisions N2A and D4A of 18 XII 2026) ------------------------------------------
  // No card of its own: the path is open while multinationality works, PPS keeps a line of cooperation with the Jewish organisations and does
  // not polonise the Slavic minorities, does not govern with the national democrats, has made at least two choices for the minorities in the
  // whole game and the Bund trusts it at 60 or more (it starts at 50 and grows by the joint strikes and the joint actions in the towns). It opens
  // the joint self-defence with the Bund (the event polish_event_university_squads) and the joint list with the Bund and the worker and peasant
  // parties of the minorities (PolishSecurity.minorityList*). It is read anew every time, so it closes by itself when a condition fails.
  const MINORITY_PATH_BUND = 60, MINORITY_PATH_CHOICES = 2;
  const MINORITY_LINES = Object.freeze({jewish_cooperation: ['broad'], slavic_autonomy: ['federation', 'regional_autonomy']});
  // The choices for the minorities: every decision that built multinationality (the seeds of federalism, with their causes), the lines of
  // the party announced on its cards for the minorities and the joint actions with the Bund and the Hromada; each counted once.
  function minorityChoices(S) {
    const P = S.actors.pps.profile || {}, keys = [];
    const add = key => { if (key && keys.indexOf(key) < 0) keys.push(key); };
    for (const cause of (P.federal_causes || [])) add(cause);
    for (const entry of (P.log || [])) if (entry.id === 'federalism' && entry.cause) add(rules.choiceKey(entry.cause));
    for (const field of Object.keys(MINORITY_LINES)) {
      const value = P.announced && P.announced[field];
      if (MINORITY_LINES[field].indexOf(value) >= 0) add('line:' + field + ':' + value);
    }
    for (const id of ['bund', 'slavic_front']) if (pairActionDone(S, id)) add('pair_action:' + id);
    return keys;
  }
  function withNationalDemocrats(S) {
    const c = S.cabinet;
    if (!c || (c.status !== 'active' && c.status !== 'caretaker')) return false;
    const sides = (c.partner_ids || []).concat(c.supporter_ids || []);
    return (c.party === 'zln' || sides.indexOf('zln') >= 0) && (c.party === 'pps' || sides.indexOf('pps') >= 0);
  }
  function minorityPath(S) {
    const strategy = S.actors.pps.strategy || {}, trust = S.actors.bund ? S.actors.bund.trust : 0, choices = minorityChoices(S).length;
    const fail = reason => ({open: false, reason: reason, choices: choices, trust: trust});
    if (!rules.profileActive(S, 'federalism')) return fail(L('Only while the characteristic Multinationality works.', 'Tylko gdy działa charakterystyka „Wielonarodowość”.'));
    if (strategy.jewish_cooperation === 'none') return fail(L('Not with the line of no cooperation with the Jewish organisations.', 'Nie przy linii „Bez współpracy” z organizacjami żydowskimi.'));
    if (strategy.slavic_autonomy === 'polonisation') return fail(L('Not with the line of polonisation of the Slavic minorities.', 'Nie przy linii „Polonizacja” mniejszości słowiańskich.'));
    if (withNationalDemocrats(S)) return fail(L('Not while PPS governs with the national democrats.', 'Nie wtedy, gdy PPS rządzi razem z endecją.'));
    if (choices < MINORITY_PATH_CHOICES) return fail(L('Needs at least two decisions of PPS for the minorities.', 'Wymaga co najmniej dwóch decyzji PPS na rzecz mniejszości.'));
    if (trust < MINORITY_PATH_BUND) return fail(L('Needs more trust of the Bund: joint strikes and joint actions in the towns.', 'Wymaga większego zaufania Bundu: wspólnych strajków i wspólnych akcji w miastach.'));
    return {open: true, reason: '', choices: choices, trust: trust};
  }

  function kppView(Q) {
    for (const step of ['trial', 'rules', 'agreement']) Q['pl_kpp_' + step + '_why'] = kppStepStatus(Q, step).reason;
    Q.pl_kpp_relation = fmt(Q.S.actors.relations.kpp);
    Q.pl_kpp_acceptance = fmt(internalAcceptance(Q.S));
  }

  // ---- Z — 1.61 (the user's decision of 5 XII 2026): the card „List otwarty KPP” -----------------------------------------------------------
  // Z — 1.75 (decision 3A of 10 XII 2026, „raz na rozdział wystarczy”): only the letter of April 1923 comes; the letter of April 1926 stays
  // in the sources (PL-KPP-LETTERS-1.61) but no longer makes a card.
  // Twice in chapter I the communists send PPS an open letter with an offer of joint action: on 12 April 1923 the Central Committee of the
  // communist party (KPRP until 1925; the game calls it KPP throughout) proposed to the CKW of PPS a joint May Day, which PPS rejected; in
  // April 1926 the Central Committee of the KPP wrote „Do robotników PPS…” to the workers of PPS, the other workers' parties and the trade
  // unions (HISTORICAL_SOURCES.md, PL-KPP-LETTERS-1.61). PPS accepts the joint action, agrees only to an action without communist slogans,
  // or refuses, as it did in 1923. The effects go only through the relation with the KPP, the currents, the acceptance of the cooperation
  // inside PPS, radicalism and the mobilisation of the right; the numbers are game values (P). In chapter II the card May Day plays this role.
  const KPP_LETTERS = Object.freeze([Object.freeze({id: 'letter_1923', at: T(1923, 4)})]);
  const KPP_LETTER_EFFECTS = Object.freeze({
    joint: Object.freeze({kpp: 6, factions: [{faction: 'lewica', dissent: -4}, {faction: 'centrum', dissent: 4}, {faction: 'pilsudczycy', dissent: 3}],
      acceptance: 5, radicalism: 2, right: 5}),
    own_terms: Object.freeze({kpp: 2, factions: [{faction: 'lewica', dissent: -1}, {faction: 'centrum', dissent: 1}], acceptance: 0, radicalism: 1, right: 0}),
    refuse: Object.freeze({kpp: -3, factions: [{faction: 'centrum', dissent: -2}, {faction: 'lewica', dissent: 2}], acceptance: 0, radicalism: 0, right: 0}),
  });
  // A joint action while the communists are the main opponent of our line angers the Centre more (as a step with the KPP since 1.07).
  const KPP_LETTER_LINE_CONTRARY = 3;
  function kppLetterCurrent(Q) {
    const S = Q && Q.S;
    if (!partyReady(Q) || !S.politics || !S.actors.communist_cooperation || rules.chapterNumber(S) !== 1 || S.chapter.status !== 'active') return null;
    const done = S.actors.communist_cooperation.letters || {};
    return KPP_LETTERS.find(letter => letter.at === Q.time && !done[letter.id]) || null;
  }
  // Due in April 1923 (since 1.75 only then); the queue keys each letter by its id (S.politics.due).
  function kppLetterDue(Q) {
    const letter = kppLetterCurrent(Q);
    if (!letter) return false;
    if (!Q.S.politics.due) Q.S.politics.due = {};
    Q.S.politics.due.polish_event_kpp_letter = letter.id;
    return true;
  }
  function kppLetterView(Q) {
    const letter = kppLetterCurrent(Q);
    Q.pl_kl_intro = !letter ? '' : letter.id === 'letter_1923' ?
      L('The Central Committee of the communist party has sent the Central Executive Committee of PPS an open letter proposing a joint celebration of May Day. The letter is open, so the answer of PPS will be public.',
        'Komitet Centralny partii komunistycznej wysłał do Centralnego Komitetu Wykonawczego PPS list otwarty z propozycją wspólnych obchodów 1 Maja. List jest otwarty, więc odpowiedź PPS będzie publiczna.') :
      L('The Central Committee of the KPP has written an open letter to the workers of PPS, to the other workers’ parties and to the trade unions, calling for joint workers’ action. The letter is open, so the answer of PPS will be public.',
        'Komitet Centralny KPP wystosował list otwarty do robotników PPS, do innych partii robotniczych i do związków zawodowych, wzywając do wspólnej akcji robotniczej. List jest otwarty, więc odpowiedź PPS będzie publiczna.');
  }
  function kppLetterChoose(Q, choice) {
    const letter = kppLetterCurrent(Q), effects = KPP_LETTER_EFFECTS[choice];
    if (!letter || !effects) throw new Error('kppLetterChoose: ' + choice);
    syncMirrors(Q);
    const S = Q.S, cc = S.actors.communist_cooperation, cause = 'kpp_letter:' + letter.id + ':' + choice;
    // Z — 2.43: a sharp act (rules.sharpAct).
    if (choice === 'joint') rules.sharpAct(Q, 1, cause);
    if (!cc.letters) cc.letters = {};
    cc.letters[letter.id] = {t: Q.time, choice: choice};
    government.changeRelation(Q, 'kpp', effects.kpp, cause);
    government.factionReactions(Q, effects.factions.map(r => Object.assign({}, r)), {id: cause, kind: 'kpp_letter', reverse: null});
    const contrary = choice === 'joint' && strategyOf(S).main_opponent === 'communists';
    if (contrary) government.factionReaction(Q, 'centrum', {dissent: KPP_LETTER_LINE_CONTRARY}, {id: 'line_contrary:' + cause, kind: 'line_contrary', reverse: null});
    if (effects.acceptance) {
      const acceptance = cc.pps_internal_acceptance;
      for (const id of factionIds(factionsOf(S))) acceptance[id] = Math.min(100, (acceptance[id] || 0) + effects.acceptance);
    }
    if (effects.radicalism) rules.seedProfile(Q, 'radicalism', effects.radicalism, cause);
    const politics = globalThis.PolishPolitics;
    if (effects.right && politics && politics.rightMobilise) politics.rightMobilise(Q, effects.right, cause);
    S.history.actions.push({t: Q.time, action_id: 'event.kpp_letter.' + choice, cost_t: 0});
    writeMirrors(Q);
    const text = choice === 'joint' ?
      L('PPS accepts the proposal of the communists, and the workers of both parties act together. The Left of PPS is pleased, but the Centre and the Piłsudczycy protest' +
        (contrary ? ', the Centre all the more as the communists are the main opponent of our line' : '') + ', and the right accuses us of a common front with the Bolsheviks.',
        'PPS przyjmuje propozycję komunistów i robotnicy obu partii występują razem. Lewica PPS jest zadowolona, ale Centrum i piłsudczycy protestują' +
        (contrary ? ', Centrum tym bardziej, że komuniści są głównym przeciwnikiem naszej linii' : '') + ', a prawica oskarża nas o wspólny front z bolszewikami.') :
      choice === 'own_terms' ?
      L('PPS answers that it will take part in a joint action only under its own slogans, without the communist ones. The communists take it coolly, but our relations with the KPP improve a little.',
        'PPS odpowiada, że weźmie udział we wspólnej akcji tylko pod własnymi hasłami, bez haseł komunistycznych. Komuniści przyjmują to chłodno, ale stosunki z KPP trochę się poprawiają.') :
      L('PPS rejects the letter and takes up no joint action with the communists. The Centre is pleased, and the Left of PPS is disappointed.',
        'PPS odrzuca list i nie podejmuje wspólnej akcji z komunistami. Centrum jest zadowolone, a Lewica PPS rozczarowana.');
    Q.pl_kl_result = text;
    return text;
  }

  // ---- Z — 1.69 (decision 3O of 10 XII 2026): the card „Komitety bezrobotnych” ----------------------------------------------------------
  // In the winter of 1925/26 the KPP founded committees of the unemployed, with demands of benefits for all the unemployed for the whole
  // time of unemployment, of food aid, of a stop to evictions and of payments under the control of the committees, and it campaigned
  // against the relief committee of the voivode of Łódź, in which the class unions sat beside the bishop, the police and the industrialists
  // (B. Wachowska 1981; HISTORICAL_SOURCES.md, PL-CARDS-1.69). The card comes once in chapter I, in the first winter month (XII–III) from
  // XII 1925, or earlier, from XII 1924, when unemployment reaches 8%. Its effects go through the relation with the KPP, the currents, the
  // trust of the unions of industry, the workers' support, street violence and the mobilisation of the right; the numbers are game values.
  const UNEMPLOYED_COMMITTEES = Object.freeze({from: T(1924, 12), latest: T(1925, 12), unemployment: 8, cost: 1});
  const UNEMPLOYED_EFFECTS = Object.freeze({
    join: Object.freeze({cost: 0, kpp: 5, trust: 4, impulse: 0, violence: true, radicalism: 1, right: 3,
      factions: [{faction: 'lewica', dissent: -3}, {faction: 'centrum', dissent: 4}]}),
    relief: Object.freeze({cost: UNEMPLOYED_COMMITTEES.cost, kpp: 0, trust: 2, impulse: TUR_IMPULSE, violence: false, radicalism: 0, right: 0, factions: []}),
    refuse: Object.freeze({cost: 0, kpp: -4, trust: 0, impulse: 0, violence: false, radicalism: 0, right: 0,
      factions: [{faction: 'centrum', dissent: -2}, {faction: 'lewica', dissent: 3}]}),
    nothing: Object.freeze({cost: 0, kpp: 0, trust: -2, impulse: 0, violence: false, radicalism: 0, right: 0, factions: [{faction: 'lewica', dissent: 2}]}),
  });
  const WINTER_MONTHS = Object.freeze([12, 1, 2, 3]);
  // Z — 2.05 (decision 1A of 20 XII 2026): the card comes once more in chapter III, in the winter of the crisis, XII 1931 – III 1932, with
  // the same answers (P); it is recorded apart from the card of chapter I. In the great crisis the KPP again organised the unemployed, with
  // street demonstrations and hunger marches (Wachowska 1986, PL-CARDS-2.05).
  const UNEMPLOYED_COMMITTEES_C3 = Object.freeze({from: T(1931, 12), until: T(1932, 3)});
  const committeesKey = S => (rules.chapterNumber(S) >= 3 ? 'unemployed_committees_c3' : 'unemployed_committees');
  function unemployedCommitteesDue(Q) {
    const S = Q && Q.S;
    if (!partyReady(Q) || !S.politics || !S.actors.communist_cooperation || !S.economy || S.chapter.status !== 'active') return false;
    const chapter = rules.chapterNumber(S);
    if (chapter === 3) {
      return !S.actors.communist_cooperation.unemployed_committees_c3 && Q.time >= UNEMPLOYED_COMMITTEES_C3.from && Q.time <= UNEMPLOYED_COMMITTEES_C3.until &&
        !!S.chapter_three && !!S.chapter_three.opening_seen;
    }
    if (chapter !== 1) return false;
    if (S.actors.communist_cooperation.unemployed_committees || Q.time < UNEMPLOYED_COMMITTEES.from || WINTER_MONTHS.indexOf(Q.month) < 0) return false;
    return Q.time >= UNEMPLOYED_COMMITTEES.latest || (S.economy.unemployment || 0) >= UNEMPLOYED_COMMITTEES.unemployment;
  }
  function unemployedCommitteesStatus(Q, choice) {
    const effects = UNEMPLOYED_EFFECTS[choice];
    if (!effects) return {available: false, reason: ''};
    if ((Q.S.party_orgs.cash || 0) < effects.cost) return {available: false, reason: L('Needs 1 resource.', 'Wymaga 1 jednostki środków.')};
    return {available: true, reason: ''};
  }
  function unemployedCommitteesView(Q) {
    syncMirrors(Q);
    Q.pl_uc_intro = L('The communists are founding committees of the unemployed and demand benefits for all the unemployed, a stop to evictions and payments under the control of the unemployed themselves. They also call on our unions to leave the official relief committee, where they sit beside the voivode and the factory owners.',
      'Komuniści zakładają komitety bezrobotnych i żądają zasiłków dla wszystkich bezrobotnych, wstrzymania eksmisji i wypłat pod kontrolą samych bezrobotnych. Wzywają też nasze związki, by wyszły z urzędowego komitetu pomocy, w którym zasiadają obok wojewody i fabrykantów.');
    Q.pl_uc_relief_why = unemployedCommitteesStatus(Q, 'relief').reason;
  }
  function unemployedCommitteesChoose(Q, choice) {
    const effects = UNEMPLOYED_EFFECTS[choice];
    if (!effects || !unemployedCommitteesDue(Q)) throw new Error('unemployedCommitteesChoose: ' + choice);
    const status = unemployedCommitteesStatus(Q, choice);
    if (!status.available) throw new Error('unemployedCommitteesChoose: ' + status.reason);
    syncMirrors(Q);
    const S = Q.S, cause = 'unemployed_committees:' + choice;
    S.actors.communist_cooperation[committeesKey(S)] = {t: Q.time, choice: choice};
    if (effects.cost) S.party_orgs.cash = Math.max(0, S.party_orgs.cash - effects.cost);
    if (effects.kpp) government.changeRelation(Q, 'kpp', effects.kpp, cause);
    if (effects.factions.length) government.factionReactions(Q, effects.factions.map(r => Object.assign({}, r)), {id: cause, kind: 'unemployed_committees', reverse: null});
    if (effects.trust) S.unions.industry.trust = clip(S.unions.industry.trust + effects.trust, 0, 100);
    if (effects.impulse && electorate.hasCells(S)) impulse(Q, cell => cell.class_id === 'workers', effects.impulse);
    if (effects.radicalism) rules.seedProfile(Q, 'radicalism', effects.radicalism, cause);
    const politics = globalThis.PolishPolitics;
    if (effects.violence && politics && politics.violenceEpisode) politics.violenceEpisode(Q, cause, false, cause);
    if (effects.right && politics && politics.rightMobilise) politics.rightMobilise(Q, effects.right, cause);
    S.history.actions.push({t: Q.time, action_id: 'event.unemployed_committees.' + choice, cost_t: 0});
    writeMirrors(Q);
    const text = choice === 'join' ?
      L('Members of PPS and of our unions join the committees of the unemployed and lead the unemployed to the offices together with the communists. The workers of industry trust our unions more, but the Centre protests, the right accuses us of a common front with the Bolsheviks, and the streets grow restless.',
        'Działacze PPS i naszych związków wchodzą do komitetów bezrobotnych i razem z komunistami prowadzą bezrobotnych pod urzędy. Robotnicy przemysłu bardziej ufają naszym związkom, ale Centrum protestuje, prawica oskarża nas o wspólny front z bolszewikami, a przemoc uliczna rośnie.') :
      choice === 'relief' ?
      L('Our unionists stay in the relief committee, and the deputies of PPS bring the demands of the unemployed to the Sejm. The workers see that the party fights for them, although the communists call us accomplices of the voivode.',
        'Nasi związkowcy zostają w komitecie pomocy, a posłowie PPS wnoszą żądania bezrobotnych do Sejmu. Robotnicy widzą, że partia o nich walczy, choć komuniści nazywają nas wspólnikami wojewody.') :
      choice === 'refuse' ?
      L('PPS declares that the committees of the unemployed are a tool of the communists and calls on the workers not to join them. The Centre is pleased, but the Left of the party protests and our relations with the KPP worsen.',
        'PPS ogłasza, że komitety bezrobotnych są narzędziem komunistów, i wzywa robotników, by się do nich nie zapisywali. Centrum jest zadowolone, ale Lewica partii protestuje, a stosunki z KPP się pogarszają.') :
      L('PPS takes no position. The unemployed are left alone with the communists, the unions of industry trust us less, and the Left of the party is displeased.',
        'PPS nie zajmuje stanowiska. Bezrobotni zostają sami z komunistami, związki przemysłu mniej nam ufają, a Lewica partii jest niezadowolona.');
    Q.pl_uc_result = text;
    return text;
  }

  // ---- Campaigns and the Media card (5.3, 10.6, 13.2; card 5.3) ---------------------------------------

  const TOPICS = Object.freeze({
    parliamentary: 'parliamentary socialism', class: 'independent class politics', workers_gains: 'the defence of workers’ gains',
    democracy: 'the defence of democracy',
  });
  const TOPICS_PL = Object.freeze({parliamentary: 'socjalizm parlamentarny', class: 'niezależna polityka klasowa',
    workers_gains: 'obrona zdobyczy robotniczych', democracy: 'obrona demokracji'});
  const topicName = id => L(TOPICS[id], TOPICS_PL[id]);
  const CAMPAIGN_KINDS = Object.freeze(['press', 'unions', 'polemic', 'turnout']);

  // The addressees of a polemic from the present line (10.6, Z — 0.33): ZLN for the national right, the KPP
  // for the communists, parties with land and fiscal ideals ≤ −1 for capital and land, and a party to which a
  // confirmed investigation assigned an open case of violence (S.politics of stage 7).
  function polemicAddressees(Q) {
    const line = Q.S.actors.pps.strategy.main_opponent;
    if (line === 'nationalist_right') return ['zln'];
    if (line === 'communists') return ['kpp'];
    if (line === 'capital_land') {
      const profiles = government.ACTOR_PROFILES;
      return Object.keys(profiles).filter(id => id !== 'pps' && (profiles[id].ideals.fiscal || 0) <= -1 && (profiles[id].ideals.land || 0) <= -1).sort();
    }
    if (line === 'unconstitutional_force' && Q.S.politics) {
      const cases = Q.S.politics.cases;
      return Object.keys(cases).map(id => cases[id]).filter(c => c.status === 'open' && c.assigned_party && c.assigned_party !== 'pps' &&
        government.ACTOR_PROFILES[c.assigned_party])
        .map(c => c.assigned_party).filter((id, i, list) => list.indexOf(id) === i).sort();
    }
    return [];
  }

  // A democratic threat (10.6): coup pressure of 40 or an open case of an unlawful breach of institutions.
  function democraticThreat(S) {
    const cases = S.politics && S.politics.cases ? S.politics.cases : {};
    return !!(S.coup && S.coup.pressure >= 40) || Object.keys(cases).some(id => cases[id].institutional && cases[id].status === 'open');
  }

  function lawInProcedureByPps(S) {
    const bill = S.chapter.unemployment_bill;
    if (bill && (bill.status === 'pending' || bill.status === 'in_procedure')) return true;
    return S.parliament.laws.some(law => law.sponsor === 'pps' && law.status === 'in_procedure');
  }

  function gainUnderThreat(S) {
    const pending = S.economy && S.economy.pending_package;
    const cut = pending && (pending.instruments || []).indexOf('benefit_cut') >= 0;
    return cut || !!(S.economy && S.economy.austerity_review && S.economy.austerity_review.status === 'open');
  }

  // One strategyFactor of 10.6 (P): the dominant topic of the direction 1.10 with an existing addressee or
  // demand; the defence of a threatened gain 1.15; the democratic movement 1.15 only under a threat.
  // Z — 1.07 (decision 5A of the characteristics): the direction of the party strengthens matching campaigns by 25% (until 1.06
  // by 10%), and by 30% in the situation that calls for it (until 1.06 15%).
  function strategyFactor(Q, topic) {
    const S = Q.S, direction = S.actors.pps.strategy.direction;
    if (direction === 'parliamentary_socialism' && topic === 'parliamentary') return lawInProcedureByPps(S) ? 1.25 : 1;
    if (direction === 'class_independence' && topic === 'class') return 1.25;
    if (direction === 'workers_gains' && topic === 'workers_gains') {
      const gain = projects.operatingProtection(S) || Object.keys(S.projects).some(id => S.projects[id].type === 'labor_inspection' &&
        S.projects[id].status === 'operating');
      if (!gain) return 1;
      return gainUnderThreat(S) ? 1.30 : 1.25;
    }
    if (direction === 'democratic_movement' && topic === 'democracy') return democraticThreat(S) ? 1.30 : 1;
    return 1;
  }

  // The union reach that matches a cell (5.3, P). Z — 0.86 (decisions 2A and 3A of 24 X 2026): the workers' cells read the industrial
  // and the railway branches; the rural cells take 30% of their reach from the agricultural labourers' union; other cells use their
  // own base reach.
  const URBAN_BRANCHES = Object.freeze(['industry', 'rail']);
  const RURAL_UNION_WEIGHT = 0.30;
  const urbanUnionReach = S => URBAN_BRANCHES.reduce((n, id) => n + S.unions[id].reach, 0) / URBAN_BRANCHES.length;
  function matchingUnionReach(S, cell) {
    if (cell.class_id === 'workers') return urbanUnionReach(S);
    if (cell.class_id === 'rural') return S.unions.farm_labour.reach;
    return cell.base_reach_pps;
  }

  function cellReach(S, cell, kind) {
    const union = matchingUnionReach(S, cell);
    if (cell.class_id === 'rural') {
      if (kind === 'unions') return clip(RURAL_UNION_WEIGHT * union + (1 - RURAL_UNION_WEIGHT) * cell.base_reach_pps, 0, 100);
      return clip(RURAL_UNION_WEIGHT * union + 0.30 * pressEffective(S).reach + 0.40 * cell.base_reach_pps, 0, 100);
    }
    if (kind === 'unions') return clip(union, 0, 100);
    return clip(0.50 * union + 0.30 * pressEffective(S).reach + 0.20 * cell.base_reach_pps, 0, 100);
  }

  function activeEffect(S, kind, t) {
    const effects = S.advisors.effects.filter(e => e.kind === kind && e.status !== 'expired' && t >= e.starts_at && t < e.expires_at);
    return effects.length ? Math.max(...effects.map(e => e.value)) : 1;
  }

  function audienceFilter(audience) {
    const entry = electorate.AUDIENCES[audience];
    if (!entry) throw new Error('unknown audience ' + audience);
    return entry.filter;
  }

  function campaignStatus(Q, kind, topic, audience) {
    const S = Q.S;
    if (CAMPAIGN_KINDS.indexOf(kind) < 0) return no(L('Unknown campaign.', 'Nieznana kampania.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    if (S.party_orgs.cash + 1e-9 < 1) return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
    if (!electorate.hasCells(S)) return no(L('The cells of the electorate are not recorded.', 'Ta decyzja nie jest teraz dostępna.'));
    if ((kind === 'press' || kind === 'unions') && topic !== undefined && !TOPICS[topic]) return no(L('Choose a topic.', 'Wybierz temat.'));
    if (kind === 'polemic') {
      const addressees = polemicAddressees(Q);
      if (!addressees.length) return no(L('No addressee: the present main opponent has no party to answer for it.', 'Brak adresata: obecny główny przeciwnik nie ma partii, która by za niego odpowiadała.'));
      if (audience !== undefined) {
        const pool = S.society.cells.filter(audienceFilter(audience)).reduce((n, cell) => n + addressees.reduce((m, p) => m + cell.propensity[p], 0), 0);
        if (!(pool > 0)) return no(L('The addressee has no voters among them.', 'Adresat nie ma wśród nich wyborców.'));
      }
    }
    if (audience !== undefined && !S.society.cells.some(audienceFilter(audience))) return no(L('No such voters are modelled.', 'Takich wyborców tu nie ma.'));
    return OK;
  }

  // One campaign (5.3): 1 T and 1 R; PPS gains in each cell of the audience with its reach, trust, the
  // party's cohesion, its share and the saturation of the topic; the others lose in proportion (a polemic
  // only its addressees). The mobilisation campaign adds 0.04 turnout up to 0.90 until the next election.
  function campaign(Q, kind, topic, audience) {
    syncMirrors(Q);
    const status = campaignStatus(Q, kind, topic, audience);
    if (!status.available) throw new Error('campaign: ' + status.reason);
    const S = Q.S, t = Q.time;
    const actionId = kind === 'turnout' ? 'party.turnout' : 'party.campaign';
    rules.commitMainAction(Q, actionId, {kind: kind, topic: topic || null, audience: audience, resource_cost: {R: 1}});
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - 1);
    const filter = audienceFilter(audience);
    let text;
    if (kind === 'turnout') {
      electorate.addTurnout(S, filter, 0.04);
      text = L('The mobilisation campaign raises the turnout of ' + electorate.AUDIENCES[audience].name + ' by 0.04 until the next election.',
        'Kampania mobilizacyjna podnosi frekwencję ' + electorate.AUDIENCE_NAMES_PL_GENITIVE[audience] + ' do następnych wyborów.');
    } else {
      text = campaignEffect(Q, kind, topic, audience).text;
    }
    electorate.writeClassMirrors(Q);
    writeMirrors(Q);
    return result(Q, text);
  }

  // Z — 0.57 (item 5 of the play notes of 5 X 2026): campaigns are 10% stronger among the groups the programme serves.
  const PROGRAMME_CAMPAIGN_FACTOR = 1.10;

  const andList = names => names.length < 2 ? (names[0] || '') : names.slice(0, -1).join(', ') + L(' and ', ' i ') + names[names.length - 1];

  // The groups served by the programme among the given cells (all cells when none are given), for "among …".
  function programmeGroupNames(S, cells) {
    const names = [];
    for (const label of projects.programmeServes(S)) {
      const f = electorate.filterOfList([label]);
      if (!f || (cells && !cells.some(f))) continue;
      names.push(L(electorate.AUDIENCES[label] ? electorate.AUDIENCES[label].name : label, electorate.AUDIENCE_NAMES_PL_GENITIVE[label] || label));
    }
    return names;
  }

  function programmeCampaignNote(S, cells) {
    const names = programmeGroupNames(S, cells);
    return names.length ? L(' The economic programme of PPS makes it stronger among ' + andList(names) + '.',
      ' Program gospodarczy PPS wzmacnia ją wśród ' + andList(names) + '.') : '';
  }

  // The change of the support for PPS in a group, in words (Z — 1.21), from its points: below 0.05 nothing, then a little, then clearly.
  const campaignGainWords = d => (d < 0.05 ? ['hardly changes', 'prawie się nie zmienia'] : d < 0.5 ? ['grows a little', 'trochę rośnie'] :
    d < 1.5 ? ['grows', 'rośnie'] : ['grows clearly', 'wyraźnie rośnie']);

  // ---- The voters and the government (Z — 1.32, decisions D1–D6 of 24 XI 2026) ----------------------------------------------
  // At each settlement: a third of the pending gains of the reforms of PPS. Once for each halt of the programmes by a budget deep below
  // zero, their voters turn away. Z — 1.43 (G1A): the wear of governing of 1.32 became a part of the rule for all the parties of the
  // cabinet (PolishEconomy.settleGovernmentClimate); the month page still says it every month when it touches PPS.
  const UNION_LISTS = 0.15;
  // ---- Z — 2.43 (stage 3 of the plan of repairs, approved on 1 I 2027; PL-CARDS-2.43): the constant loss of voters ------------------------------
  // Every month a small part of our voters leaves: 0.3% in a democracy, 0.8% under the sanacja of chapter II and 1.2% from chapter III on,
  // whether PPS is in opposition, in the cabinet or behind it (only the reason differs), and 0.8% when PPS sits in a cabinet of the right or
  // backs it. Half as much again when for three months there was no campaign, no new law or reform of ours and no won strike. The workers leave
  // more slowly (by 30%); strong unions and TUR keep up to half of the loss. Under the sanacja the voters go to its party, otherwise to all
  // the others by their strength. For a PPS at 12% of the poll it is about 0.3, 0.7 and 1 point a year. Game values (P).
  const PRESSURE = Object.freeze({democracy: 0.3, sanacja: 0.8, sanacja_late: 1.2, right: 0.8, idle: 1.5, idle_months: 3, workers: 0.7, unions: 0.35, tur: 0.05, shield: 0.5, told: 0.1});
  // The tiredness with sharp means (rules.sharpOver): points of support lost for each point above the limit.
  const SHARP_LOSS = Object.freeze({workers: 0.1, others: 0.35});
  const PRESSURE_RIGHT = Object.freeze(['zln', 'pschd']);
  // What takes our voters this month: {why, rate, camp, shield, unions, tur, idle}; null in the people's republic, where no other party competes.
  function pressureOf(S, t) {
    const c = S.cabinet || {}, sits = c.status === 'active' || c.status === 'caretaker', camp = !!c.sanacja;
    if (c.soviet) return null;
    const right = sits && !camp && c.party !== 'pps' && PRESSURE_RIGHT.some(p => c.party === p || (c.partner_ids || []).indexOf(p) >= 0);
    const ours = sits && c.party !== 'pps' && (camp || right) && (c.pps_mode === 'member' || c.pps_mode === 'external_support');
    const unions = PRESSURE.unions * BRANCHES.reduce((n, b) => n + S.unions[b].reach, 0) / BRANCHES.length / 100, tur = PRESSURE.tur * (S.party_orgs.tur.level || 0);
    const effort = S.actors.pps.support && S.actors.pps.support.effort_t, recent = x => x !== undefined && x !== null && t - x < PRESSURE.idle_months;
    return {why: ours ? (c.pps_mode === 'member' ? 'member' : 'behind') : camp ? (c.imposed === 'army_coup' ? 'army' : 'sanacja') : 'democracy', camp: camp,
      rate: camp ? (rules.chapterNumber(S) >= 3 ? PRESSURE.sanacja_late : PRESSURE.sanacja) : ours ? PRESSURE.right : PRESSURE.democracy,
      unions: unions, tur: tur, shield: Math.min(PRESSURE.shield, unions + tur), idle: !recent(effort) && !S.party_orgs.press.campaigns.some(x => recent(x.t))};
  }
  // The loss of the month and its notes: the reason when it changes and every January, the idleness when it begins and every January.
  function settlePressure(Q, t, notes) {
    const S = Q.S, sup = projects.supportState(S);
    if (sup.effort_t === undefined) sup.effort_t = t;
    const P = pressureOf(S, t), told = sup.pressure || {};
    if (P) {
      const rate = P.rate * (P.idle ? PRESSURE.idle : 1) * (1 - P.shield) / 100;
      for (const cell of S.society.cells) {
        const communists = cell.propensity.kpp || 0;
        electorate.lossForPps(cell, cell.propensity.pps * rate * (cell.class_id === 'workers' ? PRESSURE.workers : 1), S.society.parties, P.camp && cell.propensity.bbwr > 0 ? ['bbwr'] : undefined);
        // Z — 2.44: the youth organisation of TUR keeps a third of the workers who would go to the communists.
        if (cell.class_id === 'workers' && cell.propensity.kpp > communists) electorate.transfer(cell, 'kpp', 'pps', (cell.propensity.kpp - communists) * (1 - communistPull(S)));
      }
      const january = rules.monthOf(t + 1) === 1;
      if (january || told.why !== P.why) {
        notes.push({kind: 'pressure', why: P.why});
        if (P.unions >= PRESSURE.told || P.tur >= PRESSURE.told) notes.push({kind: 'shield', unions: P.unions >= PRESSURE.told, tur: P.tur >= PRESSURE.told});
      }
      if (P.idle && (january || !told.idle)) notes.push({kind: 'idle'});
      sup.pressure = {why: P.why, idle: P.idle};
    }
    const over = rules.sharpOver(S, t);
    if (over > 0) {
      for (const cell of S.society.cells) electorate.lossForPps(cell, over * (cell.class_id === 'workers' ? SHARP_LOSS.workers : SHARP_LOSS.others), S.society.parties);
      notes.push({kind: 'sharp'});
      S.history.reasons.push({t: t, kind: 'sharp_means', points: over});
    }
  }
  const PRESSURE_TEXT = Object.freeze({
    democracy: ['The other parties fight for the workers and the peasants too, so every month we lose some voters.', 'Inne partie też walczą o robotników i chłopów, więc co miesiąc tracimy trochę wyborców.'],
    sanacja: ['The sanacja presses the employees of the state and confiscates our papers, so every month we lose part of our voters.',
      'Sanacja naciska na pracowników państwowych i konfiskuje nasze gazety, więc co miesiąc tracimy część wyborców.'],
    army: ['The military government presses the employees of the state and confiscates our papers, so every month we lose part of our voters.',
      'Rząd wojskowy naciska na pracowników państwowych i konfiskuje nasze gazety, więc co miesiąc tracimy część wyborców.'],
    member: ['Part of our voters leaves, because PPS answers for a cabinet headed by someone else.', 'Część wyborców odchodzi, bo PPS odpowiada za rząd, na którego czele stoi ktoś inny.'],
    behind: ['Part of our voters leaves, because PPS backs a cabinet in which there are no people of ours.', 'Część wyborców odchodzi, bo PPS popiera rząd, w którym nie ma naszych ludzi.'],
  });
  function pressureSentence(n) {
    if (n.kind === 'pressure') return L(PRESSURE_TEXT[n.why][0], PRESSURE_TEXT[n.why][1]);
    if (n.kind === 'shield') return n.unions && n.tur ? L('Strong unions and TUR keep many of them with us.', 'Silne związki i TUR zatrzymują przy nas wielu z nich.') :
      n.unions ? L('Strong unions keep many of them with us.', 'Silne związki zatrzymują przy nas wielu z nich.') : L('TUR keeps many of them with us.', 'TUR zatrzymuje przy nas wielu z nich.');
    if (n.kind === 'idle') return L('For three months we have held no campaign, brought in no law and won no strike, so we lose voters faster.',
      'Od trzech miesięcy nie prowadzimy kampanii, nie wprowadziliśmy ustawy i nie wygraliśmy strajku, więc tracimy wyborców szybciej.');
    return L('Another sharp action within a year has put off part of the intelligentsia, the peasants and the petty bourgeoisie.',
      'Kolejna ostra akcja w ciągu roku zraziła do nas część inteligencji, chłopów i drobnomieszczaństwa.');
  }
  function settleSupport(Q, t, extra) {
    const S = Q.S;
    if (!electorate.hasCells(S) || !projects.supportState) return;
    const sup = projects.supportState(S), notes = [];
    for (const p of sup.pending) {
      electorate.shiftPps(S, electorate.filterOfList(p.labels), p.total / projects.REFORM_SUPPORT.months);
      p.left -= 1;
      notes.push({kind: 'gain', labels: p.labels, name: p.name});
    }
    sup.pending = sup.pending.filter(p => p.left > 0);
    // Z — 1.34 (the pair of unionism and parliamentarism): in the three months before a Sejm election the union men on our lists bring
    // the workers to PPS — up to 0.15 points of the whole electorate a month, by the reach of the unions.
    if (rules.pairActive(S, 'unionism', 'parliamentarism') && rallyWindow(Q)) {
      const reach = BRANCHES.reduce((n, b) => n + S.unions[b].reach, 0) / BRANCHES.length;
      if (electorate.shiftPps(S, electorate.filterOfList(['workers']), UNION_LISTS * reach / 100) > 0) notes.push({kind: 'union_lists'});
    }
    const halted = economy.fiscalDelivery(S.economy.budget) === 0;
    if (halted && (sup.halted_at === null || sup.halted_at === undefined)) {
      sup.halted_at = t;
      if (projects.budgetHaltLoss(Q)) notes.push({kind: 'halt'});
    } else if (!halted) sup.halted_at = null;
    settlePressure(Q, t, notes);
    // Z — 2.44: the money and the organisations of the party after the voters.
    sup.notes = notes.concat(extra || []);
    sup.notes_t = t;
    electorate.writeClassMirrors(Q);
  }

  // Z — 1.43 (G4A of 28 XI 2026): the times and the government on the month page. Of the other parties of the cabinet one sentence
  // when the times begin to weigh on them or to help them, or when the cabinet changes; of PPS one sentence every month it is touched.
  const CLIMATE_PARTY = Object.freeze({pps: ['PPS', 'PPS'], psl_wyzwolenie: ['PSL Wyzwolenie', 'PSL „Wyzwolenie”'], psl_piast: ['PSL Piast', 'PSL „Piast”'],
    npr: ['the National Workers’ Party', 'Narodowa Partia Robotnicza'], pschd: ['the Christian Democrats', 'chadecja'], zln: ['the National Democrats', 'endecja'],
    kpp: ['the communists', 'komuniści'], minorities_bloc: ['the Bloc of National Minorities', 'Blok Mniejszości Narodowych']});
  const climateParties = ids => {
    const names = ids.map(id => (CLIMATE_PARTY[id] ? L(CLIMATE_PARTY[id][0], CLIMATE_PARTY[id][1]) : id));
    return names.length > 1 ? names.slice(0, -1).join(', ') + L(' and ', ' i ') + names[names.length - 1] : names.join('');
  };
  function climateNotices(Q) {
    const S = Q.S, c = S.economy && S.economy.climate;
    if (!c || c.t !== Q.time - 1 || !c.sign) return [];
    const lines = [], loss = c.sign < 0, cab = S.cabinet;
    // The cabinet under which the month was settled (the end of the key of PolishEconomy.settleGovernmentClimate).
    const former = !!cab && typeof c.key === 'string' && c.key.indexOf('|') >= 0 && c.key.split('|').pop() !== String(cab.id);
    // The premier's party first, then the partners and the supporters in the order of the cabinet.
    const order = cab ? [cab.party].concat(cab.partner_ids || [], cab.supporter_ids || []) : [];
    const rank = p => (order.indexOf(p) < 0 ? order.length : order.indexOf(p));
    const listed = Object.keys(c.weights).filter(p => p !== 'pps').sort((a, b) => rank(a) - rank(b));
    const members = listed.filter(p => c.weights[p] === 1), supporters = listed.filter(p => c.weights[p] < 1);
    // Z — 1.73 (the user's note 5 of 10 XII 2026): plain sentences — the cabinet, then who gains or loses voters, the parties in the cabinet
    // most and its supporters from outside less; PPS in its own sentence, short after the others and whole when it stands alone.
    let head = '';
    if (c.began && (members.length || supporters.length)) {
      // Z — 2.40: the cabinet in its Polish case (PolishGovernment.cabinetPl), also a cabinet imposed by a coup.
      const en = government.cabinetEn(cab);
      head = loss ? (c.kind === 'crisis' ? L('The crisis weighs on ' + en + '.', 'Kryzys obciąża ' + government.cabinetPl(cab, 'acc') + '.') :
        L('The decline of output weighs on ' + en + '.', 'Spadek produkcji obciąża ' + government.cabinetPl(cab, 'acc') + '.')) :
        L('Good times help ' + en + '.', 'Dobra koniunktura pomaga ' + government.cabinetPl(cab, 'dat') + '.');
      const en1 = loss ? 'lose' : 'win', pl1 = loss ? 'tracą' : 'zyskują';
      let text;
      // Z — 2.40 (found by the whole games): the month was settled under another cabinet than the one that governs now (a coup or a change
      // of the cabinet in the same month), so the sentence speaks of the previous cabinet and of its parties in the past tense.
      if (former) {
        const en2 = loss ? 'lost' : 'won', pl2 = loss ? 'straciły' : 'zyskały';
        head = loss ? (c.kind === 'crisis' ? L('The crisis weighed on the previous cabinet.', 'Kryzys obciążył poprzedni rząd.') :
          L('The decline of output weighed on the previous cabinet.', 'Spadek produkcji obciążył poprzedni rząd.')) :
          L('Good times helped the previous cabinet.', 'Dobra koniunktura pomogła poprzedniemu rządowi.');
        text = members.length && supporters.length ?
          L(' The parties that sat in it ' + en2 + ' the most voters: ' + climateParties(members) + '; those that supported it from outside ' + en2 + ' fewer: ' + climateParties(supporters) + '.',
            ' Najwięcej wyborców ' + pl2 + ' partie, które w nim zasiadały: ' + climateParties(members) + '; mniej ' + pl2 + ' te, które popierały go z zewnątrz: ' + climateParties(supporters) + '.') :
          members.length ? L(' The parties that sat in it ' + en2 + ' voters: ' + climateParties(members) + '.', ' Wyborców ' + pl2 + ' partie, które w nim zasiadały: ' + climateParties(members) + '.') :
            L(' The parties that supported it ' + en2 + ' voters: ' + climateParties(supporters) + '.', ' Wyborców ' + pl2 + ' partie, które go popierały: ' + climateParties(supporters) + '.');
      } else if (members.length && supporters.length) {
        text = L(' The parties that sit in it ' + en1 + ' the most voters: ' + climateParties(members) + '; those that support it from outside ' + en1 + ' fewer: ' +
          climateParties(supporters) + '.', ' Najwięcej wyborców ' + pl1 + ' partie, które w nim zasiadają: ' + climateParties(members) + '; mniej ' + pl1 +
          ' te, które popierają go z zewnątrz: ' + climateParties(supporters) + '.');
      } else if (members.length) {
        text = L(' The parties that sit in it ' + en1 + ' voters: ' + climateParties(members) + '.', ' Wyborców ' + pl1 + ' partie, które w nim zasiadają: ' + climateParties(members) + '.');
      } else {
        text = L(' The parties that support it ' + en1 + ' voters: ' + climateParties(supporters) + '.', ' Wyborców ' + pl1 + ' partie, które go popierają: ' + climateParties(supporters) + '.');
      }
      lines.push(head + text);
    }
    const pps = c.weights.pps;
    if (pps > 0) {
      const member = pps === 1;
      if (head && former) {
        lines.push(loss ? (member ? L('We lost voters too, as PPS sat in that cabinet.', 'Straciliśmy ich także my, bo PPS zasiadała w tamtym rządzie.') :
          L('We lost some too, as we supported that cabinet.', 'Straciliśmy ich także my, bo też popieraliśmy tamten rząd.')) :
          (member ? L('We won voters too, as PPS sat in that cabinet.', 'Zyskaliśmy ich także my, bo PPS zasiadała w tamtym rządzie.') :
            L('We won some too, as we supported that cabinet.', 'Zyskaliśmy ich także my, bo też popieraliśmy tamten rząd.')));
      } else if (head) {
        lines.push(loss ? (member ? L('We lose voters too, as PPS sits in this cabinet.', 'Tracimy ich także my, bo PPS zasiada w tym rządzie.') :
          L('We lose some too, as we support this cabinet.', 'Tracimy ich także my, bo też popieramy ten rząd.')) :
          (member ? L('We win voters too, as PPS sits in this cabinet.', 'Zyskujemy ich także my, bo PPS zasiada w tym rządzie.') :
            L('We win some too, as we support this cabinet.', 'Zyskujemy ich także my, bo też popieramy ten rząd.')));
      } else {
        lines.push(loss ? (member ? L('Hard times weigh on the cabinet in which PPS sits, so we lose some of our voters.', 'Ciężkie czasy obciążają rząd, w którym zasiada PPS, więc tracimy część wyborców.') :
          L('Hard times weigh on the cabinet we support, so we lose a few voters.', 'Ciężkie czasy obciążają rząd, który popieramy, więc tracimy trochę wyborców.')) :
          (member ? L('Good times help the cabinet in which PPS sits, so we win voters.', 'Dobre czasy pomagają rządowi, w którym zasiada PPS, więc zyskujemy wyborców.') :
            L('Good times help the cabinet we support, so we win a few voters.', 'Dobre czasy pomagają rządowi, który popieramy, więc zyskujemy trochę wyborców.')));
      }
    }
    return lines;
  }

  // The line of the month page: what moved the voters at the last settlement.
  function supportNotices(Q) {
    const S = Q && Q.S;
    if (!S || !S.actors || !S.actors.pps) return '';
    // Z — 2.45: the taxes of the year and the return of investment before the voters.
    const sup = S.actors.pps.support, climate = economy.economyNotices(S, Q.time - 1).concat(projects.followNotices(S, Q.time - 1), climateNotices(Q));
    if (!sup || sup.notes_t !== Q.time - 1 || !sup.notes || !sup.notes.length) return climate.join(' ');
    return climate.concat(sup.notes.map(n => {
      if (n.kind === 'gain') return projects.groupSentence(n.labels, ' appreciate the reform „' + n.name[0] + '”.', ' doceniają reformę „' + n.name[1] + '”.', ' docenia reformę „' + n.name[1] + '”.');
      if (n.kind === 'union_lists') return L('The union men on our lists bring the workers to PPS before the election.', 'Związkowcy na naszych listach przyciągają robotników do PPS przed wyborami.');
      if (['pressure', 'shield', 'idle', 'sharp'].indexOf(n.kind) >= 0) return pressureSentence(n);
      if (MONEY_NOTES.indexOf(n.kind) >= 0) return moneySentence(n);
      return L('The budget is deep below zero and our programmes have stopped: their voters turn away from PPS.', 'Budżet jest głęboko poniżej zera i nasze programy stanęły: ich wyborcy odwracają się od PPS.');
    })).join(' ');
  }

  // Z — 1.32 (decision D6A): a campaign on a matter where a reform of PPS is in force reaches the voters more strongly.
  // Z — 1.90: „Praca i płace” draws on the reforms of both campaigns it joins.
  const RECORD_TOPICS = Object.freeze({eight_hours: ['labor_inspection', 'works_councils'],
    work_wages: ['labor_inspection', 'works_councils', 'tenant_protection', 'public_works:housing', 'law:tenants'],
    unemployed: ['worker_protection', 'public_works:employment', 'law:unemployment'],
    land: ['land_program', 'agriculture_development', 'law:land_reform'],
    republic: ['press_law', 'jury_courts', 'amnesty', 'army_control', 'law:army_oversight'],
    prices: ['tenant_protection', 'public_works:housing', 'law:tenants']});
  const RECORD_FACTOR = 1.25;
  function recordFactor(S, topic) {
    const keys = RECORD_TOPICS[topic];
    if (!keys || !projects.ppsReforms) return 1;
    return projects.ppsReforms(S).some(r => keys.indexOf(r.key) >= 0) ? RECORD_FACTOR : 1;
  }

  // Z — 1.31 (decision D3A of 24 XI 2026): the credibility of PPS makes its campaigns weaker or stronger, from −15% to +15%.
  const credibilityFactor = S => 0.85 + 0.30 * clip(S.actors.pps.credibility, 0, 100) / 100;

  // The effect of one campaign in its cells (5.3), without its action and cost: the card above pays 1 T and 1 R; an
  // event of stage 7 (B4, B5) pays its own cost in the same decision. A null audience is every cell the
  // organisation reaches — the reach of each cell decides how much it moves.
  function campaignEffect(Q, kind, topic, audience) {
    const S = Q.S, t = Q.time, parties = S.society.parties;
    const filter = audience ? audienceFilter(audience) : () => true;
    const cells = S.society.cells.filter(filter);
    // Z — 0.57: the groups the economic programme of PPS serves answer a campaign 10% more strongly.
    const served = projects.programmeFilter(S);
    const key = kind === 'polemic' ? 'polemic:' + S.actors.pps.strategy.main_opponent : topic;
    const sources = kind === 'polemic' ? polemicAddressees(Q) : null;
    const pressFactor = kind === 'unions' ? 1 : 0.5 + 0.5 * pressEffective(S).credibility / 100;
    const factor = kind === 'polemic' ? 1 : strategyFactor(Q, topic) * recordFactor(S, topic);
    const press = kind === 'unions' ? 1 : activeEffect(S, 'press_campaign_multiplier', t);
    const assembly = S.politics && S.politics.assembly_freedom ? ASSEMBLY_CAMPAIGN : 1;
    const before = electorate.aggregate(S, filter, 'pps');
    let moved = 0;
    for (const cell of cells) {
      const workers = cell.class_id === 'workers' ? activeEffect(S, 'workers_campaign_multiplier', t) : 1;
      const programme = served && served(cell) ? PROGRAMME_CAMPAIGN_FACTOR : 1;
      // Z — 1.07: an adopted characteristic strengthens campaigns in its groups (+25%).
      const gain = electorate.campaignGain(cell, cellReach(S, cell, kind), Q.dissent || 0, key, t) * pressFactor * factor * press * workers * programme * assembly *
        profileCampaignFactor(S, cell) * credibilityFactor(S);
      moved += cell.mass * electorate.gainForPps(cell, gain, parties, sources);
      electorate.recordCampaign(cell, key, t);
    }
    S.party_orgs.press.campaigns.push({t: t, kind: kind, topic: key, audience: audience || 'reached'});
    if (kind === 'polemic') for (const id of sources) government.changeRelation(Q, id, -2, 'polemic:' + id + ':t' + t);
    const after = electorate.aggregate(S, filter, 'pps');
    const name = audience ? electorate.AUDIENCES[audience].name : 'the voters it reaches';
    // Z — 1.21 (the user's note of 22 XI 2026): the result in words, without the shares in per cent.
    const grew = campaignGainWords(after - before);
    const text = L('The ' + (kind === 'polemic' ? 'polemic' : kind === 'unions' ? 'campaign through the unions and meetings' : 'press campaign') +
      (topic && kind !== 'polemic' ? ' on ' + TOPICS[topic] : '') + ' reaches ' + name + ': support for PPS among them ' + grew[0] + '.' +
      (kind === 'polemic' ? ' The addressee’s relations with PPS worsen.' : ''),
      (kind === 'polemic' ? 'Polemika' : kind === 'unions' ? 'Kampania przez związki i zebrania' : 'Kampania prasowa') +
      (topic && kind !== 'polemic' ? ' (temat: ' + topicName(topic) + ')' : '') + ' dociera do ' +
      (audience ? electorate.AUDIENCE_NAMES_PL_GENITIVE[audience] : 'wyborców w swoim zasięgu') + ': poparcie PPS wśród nich ' + grew[1] + '.' +
      (kind === 'polemic' ? ' Stosunki adresata z PPS się psują.' : '')) +
      programmeCampaignNote(S, cells);
    S.history.reasons.push({t: t, kind: 'campaign', campaign: kind, topic: key, audience: audience || 'reached', moved: moved});
    electorate.writeClassMirrors(Q);
    return {moved: moved, before: before, after: after, text: text};
  }

  // ---- Z — 0.77: the Campaign card and the Press card (decisions of 8 X 2026) ------------------------------------------------

  // The Campaign card: five campaigns on a matter — a gameplay simplification of typical PPS matters of 1922–1926 (the eight-hour
  // day, prices in the inflation, land, the Republic, the unemployed; HISTORICAL_SOURCES.md, 0.77). Each reaches several groups at
  // once with its own weight (P), negative where the matter puts voters off, through meetings, rallies and the unions (the reach
  // of the unions and of the party's base, no press). The line of the party and the state of the country make a campaign
  // stronger (P: the direction ×1.10, the character of the party ×1.10 in its own groups, the situation ×1.25); they do not choose it.
  const LINE_FACTOR = 1.25; // Z — 1.07 (decision 5A of the characteristics); 1.10 until 1.06
  const CHARACTER_FACTOR = 1.10;
  const SITUATION_FACTOR = 1.25;
  const HIGH_UNEMPLOYMENT = 10;
  const HIGH_INFLATION = 10;
  // Z — 1.33: the campaigns opened by a characteristic — a joint campaign on land reaches the peasants 30% more and improves the
  // relations with the partner by 3; the campaign of the nationalities improves the relations with both clubs of the minorities by 2;
  // the joint rallies with the KPP reach 30% more, improve the relations with the KPP by 3, anger the Centre (+3) and stir the right.
  const JOINT_RURAL_FACTOR = 1.3, JOINT_RELATION = 3, MINORITY_CAMPAIGN_RELATION = 2, KPP_RALLY_FACTOR = 1.3;
  // Z — 1.77 (the user's note and decision 1A of 11 XII 2026): one joint campaign on land with both PSL instead of two (each +2), and the
  // radical campaign „Ziemia bez wykupu” for every PPS: stronger among the peasants, much more disliked by the landowners, the Centre of PPS
  // protests and the right grows restless (game values, P; the position of PPS on compensation in 1919–1925 is TBD, PL-CARDS-1.77).
  const JOINT_PEASANTS_RELATION = 2, LAND_RADICAL = Object.freeze({centrum: 3, right: 5});
  const KPP_RALLY = Object.freeze({relation: 3, centrum: 3, right: 5});
  // The relations these campaigns win stop at 75: a campaign every month does not make a party a sure friend.
  const CAMPAIGN_RELATION_CEILING = 75;
  // Thanks to a characteristic: the sentence on the option it opens.
  const PROFILE_THANKS = Object.freeze({unionism: ['unionism', 'uzwiązkowienie partii'], worker_peasant: ['the worker-peasant alliance', 'sojusz robotniczo-włościański'],
    federalism: ['multinationality', 'wielonarodowość partii'], parliamentarism: ['parliamentarism', 'parlamentaryzm partii'], strike_action: ['unionism', 'uzwiązkowienie partii'],
    militarism: ['militarism', 'militaryzm partii'], reformism: ['reformism', 'reformizm partii'], radicalism: ['radicalism', 'radykalizm partii'],
    nationalism: ['nationalism', 'nacjonalizm partii'], urban: ['the party of the towns', 'miejski charakter partii'], etatism: ['etatism', 'etatyzm partii']});
  // Z — 1.34: one characteristic or a pair of them ("thanks to unionism and strike action").
  const thanksText = ids => {
    const list = [].concat(ids);
    return L('Available thanks to ' + list.map(id => PROFILE_THANKS[id][0]).join(' and ') + '.',
      (list.length > 1 ? 'Pozwalają nam na to ' : 'Pozwala nam na to ') + list.map(id => PROFILE_THANKS[id][1]).join(' i ') + '.');
  };
  // Z — 1.90 (decision 6A of 13 XII 2026, the user's note „Tu mamy zbyt wiele opcji, najlepiej powinny być 4 max. 5”): the card has five campaigns —
  // „Praca i płace” (the eight-hour day and the high prices in one), „Praca i zasiłek dla bezrobotnych”, „Ziemia dla chłopów”, „W obronie
  // Republiki” and, with multinationality, „Równe prawa narodowości” — and two ticks: with radicalism „Praca i płace” is held together with
  // the KPP, with the worker-peasant alliance „Ziemia dla chłopów” together with the peasant parties. „Ziemia bez wykupu” and „Robotnik i chłop
  // razem” left the card on the user's word („wykup możemy sobie darować”, „Robotnik i chłop razem też możemy usunąć”); the retired campaigns
  // stay defined for the records of older games and for the answer to the stabilisation crisis (prices).
  // Z — 2.43 (stage 3 of the plan of repairs, approved on 1 I 2027; PL-CARDS-2.43): every matter puts somebody off. The groups with a negative
  // weight lose in full in every campaign; „Ziemia dla chłopów” and „Równe prawa narodowości” stir the right (+3), „W obronie Republiki” raises
  // the discontent of the Piłsudczycy (+2) and under the sanacja worsens our relations with it (−2), and „Praca i płace”, „Praca i zasiłek dla
  // bezrobotnych” or „W obronie Republiki” in a cabinet of another premier in which we sit worsens our relations with its party (−3; the −2 is
  // then not added). Whatever the matters, the second campaign in six months wins 60%, the third 35% and each further one 20%. Game values (P).
  const OFFENDED = 0.3, CAMPAIGN_RIGHT = 3, CAMPAIGN_REPUBLIC = Object.freeze({pilsudczycy: 2, sanacja: -2}), CAMPAIGN_OWN_CABINET = -3;
  const CAMPAIGN_TIREDNESS = Object.freeze([1, 0.6, 0.35, 0.2]), CAMPAIGN_MEMORY = 6;
  const recentIssueCampaigns = (S, t) => S.party_orgs.press.campaigns.filter(c => c.kind === 'issue' && c.t <= t && t - c.t < CAMPAIGN_MEMORY).length;
  const campaignTiredness = (S, t) => CAMPAIGN_TIREDNESS[Math.min(CAMPAIGN_TIREDNESS.length - 1, recentIssueCampaigns(S, t))];
  // The constitution adopted without counting the votes after the opposition left the hall (I 1934), or declared adopted by the Marshal without
  // the required half of the deputies (III 1935).
  const UNLAWFUL_MONTHS = 12;
  function unlawfulConstitution(S, t) {
    const c = S.chapter_three && S.chapter_three.constitution;
    return !!c && c.status === 'passed' && t !== undefined && t - c.t < UNLAWFUL_MONTHS && ((c.tries === 1 && c.choice === 'walkout') || c.second === 'marshal');
  }
  const ISSUES = Object.freeze({
    work_wages: Object.freeze({name: ['Work and wages', 'Praca i płace'], key: 'work_wages', record: 'work_wages',
      lead_text: ['We defend the eight-hour day and demand that wages keep up with prices.', 'Bronimy ośmiogodzinnego dnia pracy i żądamy, by płace nadążały za cenami.'],
      groups: Object.freeze({employed_workers: 1, new_middle: 0.5, unemployed: 0.4, old_middle: -OFFENDED, bourgeois_landowners: -0.2}),
      loss_text: [', because the small workshops pay the higher wages too', ', bo wyższe płace płacą także małe warsztaty'], own_cabinet: true,
      directions: Object.freeze(['workers_gains', 'class_independence']),
      situation: S => gainUnderThreat(S) || economy.currencyCrisis(S.economy) || (S.economy.inflation_m || 0) >= HIGH_INFLATION,
      situation_text: ['stronger while the cabinet or the employers threaten the workers’ gains, in a currency crisis and at high inflation',
        'silniejsza, gdy rząd albo pracodawcy zagrażają zdobyczom robotniczym, w czasie kryzysu walutowego i przy wysokiej inflacji']}),
    // Z — 1.95 (the user's note of 14 XII 2026, „Usuńmy te opcje”): the tick „Praca i płace wspólnie z KPP” left the card; the campaign stays
    // defined for the records of older games, and the card „Kontakt z Komunistyczną Partią Polski” stays.
    work_wages_kpp: Object.freeze({name: ['Work and wages, together with the KPP', 'Praca i płace, wspólnie z KPP'], requires: 'radicalism', key: 'work_wages',
      record: 'work_wages', factor: () => KPP_RALLY_FACTOR, toggle: true, retired: true,
      relations: Object.freeze({kpp: KPP_RALLY.relation}), dissent: Object.freeze({centrum: KPP_RALLY.centrum}), right: KPP_RALLY.right,
      lead_text: ['Joint rallies with the KPP reach more workers than our own campaign.', 'Wspólne wiece z KPP docierają do większej liczby robotników niż nasza własna kampania.'],
      effect_text: ['Our relations with the KPP will improve, but the Centre of PPS will protest and the right will grow restless.',
        'Stosunki z KPP się poprawią, ale Centrum PPS zaprotestuje, a prawica się zaniepokoi.'],
      after_text: ['Our relations with the KPP improve, but the Centre of PPS protests and the right grows restless.',
        'Stosunki z KPP się poprawiają, ale Centrum PPS protestuje, a prawica się niepokoi.'],
      groups: Object.freeze({employed_workers: 1, new_middle: 0.5, unemployed: 0.4, bourgeois_landowners: -0.2}),
      directions: Object.freeze(['workers_gains', 'class_independence']),
      situation: S => ISSUES.work_wages.situation(S),
      situation_text: ['stronger while the cabinet or the employers threaten the workers’ gains, in a currency crisis and at high inflation',
        'silniejsza, gdy rząd albo pracodawcy zagrażają zdobyczom robotniczym, w czasie kryzysu walutowego i przy wysokiej inflacji']}),
    eight_hours: Object.freeze({name: ['In defence of the eight-hour day', 'W obronie ośmiogodzinnego dnia pracy'], retired: true,
      groups: Object.freeze({employed_workers: 1, unemployed: 0.3, bourgeois_landowners: -0.2}),
      directions: Object.freeze(['workers_gains', 'class_independence']),
      situation: S => gainUnderThreat(S),
      situation_text: ['stronger while the cabinet or the employers threaten the workers’ gains', 'silniejsza, gdy rząd albo pracodawcy zagrażają zdobyczom robotniczym']}),
    prices: Object.freeze({name: ['Against high prices: wages must keep up with prices', 'Przeciw drożyźnie: płace muszą nadążać za cenami'], retired: true,
      groups: Object.freeze({workers: 0.6, new_middle: 0.5, unemployed: 0.4}),
      directions: Object.freeze(['class_independence']),
      situation: S => economy.currencyCrisis(S.economy) || (S.economy.inflation_m || 0) >= HIGH_INFLATION,
      situation_text: ['stronger in a currency crisis and high inflation', 'silniejsza w czasie kryzysu walutowego i wysokiej inflacji']}),
    land: Object.freeze({name: ['Land for the peasants', 'Ziemia dla chłopów'],
      groups: Object.freeze({rural: 0.6, workers: 0.3, bourgeois_landowners: -0.3}), stirs_right: CAMPAIGN_RIGHT,
      directions: Object.freeze(['parliamentary_socialism']),
      situation: S => Object.keys(S.projects).some(id => S.projects[id] && S.projects[id].type === 'land_program' &&
        ['idea', 'prepared', 'executing'].indexOf(S.projects[id].status) >= 0),
      situation_text: ['stronger while a land reform is prepared or carried out', 'silniejsza, gdy reforma rolna jest przygotowywana albo wykonywana']}),
    republic: Object.freeze({name: ['In defence of the Republic', 'W obronie Republiki'],
      groups: Object.freeze({new_middle: 0.7, workers: 0.4, jewish: 0.4, other_minorities: 0.3}), own_cabinet: true,
      directions: Object.freeze(['democratic_movement']),
      // Z — 2.43: also for a year after a constitution adopted against the law (unlawfulConstitution).
      situation: (S, t) => democraticThreat(S) || unlawfulConstitution(S, t),
      situation_text: ['stronger while democracy is threatened (a coup threat, violence, a breach of the law)', 'silniejsza, gdy demokracji coś zagraża (zamach, przemoc, łamanie prawa)']}),
    unemployed: Object.freeze({name: ['Work and benefits for the unemployed', 'Praca i zasiłek dla bezrobotnych'],
      groups: Object.freeze({unemployed: 1, workers: 0.35, old_middle: -OFFENDED, bourgeois_landowners: -0.2}),
      loss_text: [', who fear new taxes', ', które boją się nowych podatków'], own_cabinet: true,
      directions: Object.freeze(['workers_gains', 'parliamentary_socialism']),
      situation: S => (S.economy.unemployment || 0) >= HIGH_UNEMPLOYMENT,
      situation_text: ['stronger at high unemployment (' + HIGH_UNEMPLOYMENT + '% or more)', 'silniejsza przy wysokim bezrobociu (' + HIGH_UNEMPLOYMENT + '% i więcej)']}),
    // Z — 1.33 (the user's decisions of 25 XI 2026): campaigns opened by an adopted characteristic. The joint campaigns on land share
    // the weariness and the record of „Land for the peasants”; each names its other effects.
    // Z — 1.77: the two joint campaigns are retired (not on the card); they stay defined for the records of older games.
    land_wyzwolenie: Object.freeze({name: ['Land for the peasants, together with PSL “Wyzwolenie”', 'Ziemia dla chłopów, razem z PSL „Wyzwolenie”'],
      requires: 'worker_peasant', retired: true, key: 'land', record: 'land', factor: cell => (cell.class_id === 'rural' ? JOINT_RURAL_FACTOR : 1),
      relations: Object.freeze({psl_wyzwolenie: JOINT_RELATION}),
      effect_text: ['Our relations with PSL “Wyzwolenie” will improve.', 'Nasze stosunki z PSL „Wyzwolenie” się poprawią.'],
      after_text: ['Our relations with PSL “Wyzwolenie” improve.', 'Nasze stosunki z PSL „Wyzwolenie” się poprawiają.'],
      groups: Object.freeze({rural: 0.6, workers: 0.3, bourgeois_landowners: -0.3}),
      directions: Object.freeze(['parliamentary_socialism']),
      situation: S => ISSUES.land.situation(S),
      situation_text: ['stronger while a land reform is prepared or carried out', 'silniejsza, gdy reforma rolna jest przygotowywana albo wykonywana']}),
    land_piast: Object.freeze({name: ['Land for the peasants, together with PSL “Piast”', 'Ziemia dla chłopów, razem z PSL „Piast”'],
      requires: 'worker_peasant', retired: true, key: 'land', record: 'land', factor: cell => (cell.class_id === 'rural' ? JOINT_RURAL_FACTOR : 1),
      relations: Object.freeze({psl_piast: JOINT_RELATION}),
      effect_text: ['Our relations with PSL “Piast” will improve.', 'Nasze stosunki z PSL „Piast” się poprawią.'],
      after_text: ['Our relations with PSL “Piast” improve.', 'Nasze stosunki z PSL „Piast” się poprawiają.'],
      groups: Object.freeze({rural: 0.6, workers: 0.3, bourgeois_landowners: -0.3}),
      directions: Object.freeze(['parliamentary_socialism']),
      situation: S => ISSUES.land.situation(S),
      situation_text: ['stronger while a land reform is prepared or carried out', 'silniejsza, gdy reforma rolna jest przygotowywana albo wykonywana']}),
    // Z — 1.93 (the user's note of 13 XII 2026, „Usuńmy te opcje”): the tick „razem z partiami chłopskimi” left the card; the campaign stays
    // defined for the records of older games, and „Ziemia dla chłopów” is held by PPS alone.
    land_peasants: Object.freeze({name: ['Land for the peasants, together with the peasant parties', 'Ziemia dla chłopów, razem z partiami chłopskimi'],
      requires: 'worker_peasant', retired: true, toggle: true, key: 'land', record: 'land', factor: cell => (cell.class_id === 'rural' ? JOINT_RURAL_FACTOR : 1),
      relations: Object.freeze({psl_wyzwolenie: JOINT_PEASANTS_RELATION, psl_piast: JOINT_PEASANTS_RELATION}),
      lead_text: ['Joint rallies with both PSL reach more peasants than our own campaign.', 'Wspólne wiece z oboma PSL docierają do większej liczby chłopów niż nasza własna kampania.'],
      effect_text: ['Our relations with PSL “Wyzwolenie” and PSL “Piast” will improve.', 'Nasze stosunki z PSL „Wyzwolenie” i PSL „Piast” się poprawią.'],
      after_text: ['Our relations with PSL “Wyzwolenie” and PSL “Piast” improve.', 'Nasze stosunki z PSL „Wyzwolenie” i PSL „Piast” się poprawiają.'],
      groups: Object.freeze({rural: 0.6, workers: 0.3, bourgeois_landowners: -0.3}),
      directions: Object.freeze(['parliamentary_socialism']),
      situation: S => ISSUES.land.situation(S),
      situation_text: ['stronger while a land reform is prepared or carried out', 'silniejsza, gdy reforma rolna jest przygotowywana albo wykonywana']}),
    land_radical: Object.freeze({name: ['Land without compensation', 'Ziemia bez wykupu'], retired: true, key: 'land', record: 'land',
      dissent: Object.freeze({centrum: LAND_RADICAL.centrum}), right: LAND_RADICAL.right,
      lead_text: ['We demand the expropriation of the large estates without compensation.', 'Żądamy wywłaszczenia wielkich majątków bez odszkodowania.'],
      effect_text: ['The Centre of PPS will protest, and the right will grow restless.', 'Centrum PPS zaprotestuje, a prawica się zaniepokoi.'],
      after_text: ['The Centre of PPS protests, and the right grows restless.', 'Centrum PPS protestuje, a prawica się niepokoi.'],
      // Weights (P): the peasants 1.0 against 0.6 of „Ziemia dla chłopów”, so that it is stronger among them also when the plain campaign has
      // the bonus of the direction of parliamentary socialism; the landowners −0.8 against −0.3.
      groups: Object.freeze({rural: 1.0, workers: 0.2, bourgeois_landowners: -0.8}),
      directions: Object.freeze(['class_independence']),
      situation: S => ISSUES.land.situation(S),
      situation_text: ['stronger while a land reform is prepared or carried out', 'silniejsza, gdy reforma rolna jest przygotowywana albo wykonywana']}),
    equal_rights: Object.freeze({name: ['Equal rights for the nationalities', 'Równe prawa narodowości'], requires: 'federalism',
      relations: Object.freeze({jewish_rep: MINORITY_CAMPAIGN_RELATION, other_minorities_rep: MINORITY_CAMPAIGN_RELATION}),
      effect_text: ['Our relations with the clubs of the minorities will improve a little.', 'Stosunki z klubami mniejszości trochę się poprawią.'],
      after_text: ['Our relations with the clubs of the minorities improve a little.', 'Stosunki z klubami mniejszości trochę się poprawiają.'],
      groups: Object.freeze({jewish: 1, other_minorities: 1, new_middle: 0.2, polish_rural: -OFFENDED, polish_old_middle: -OFFENDED}), stirs_right: CAMPAIGN_RIGHT, right_joined: true,
      directions: Object.freeze(['democratic_movement']),
      situation: S => democraticThreat(S),
      situation_text: ['stronger while democracy is threatened (a coup threat, violence, a breach of the law)', 'silniejsza, gdy demokracji coś zagraża (zamach, przemoc, łamanie prawa)']}),
    kpp_rallies: Object.freeze({name: ['Joint rallies with the KPP', 'Wspólne wiece z KPP'], requires: 'radicalism', retired: true, factor: () => KPP_RALLY_FACTOR,
      relations: Object.freeze({kpp: KPP_RALLY.relation}), dissent: Object.freeze({centrum: KPP_RALLY.centrum}), right: KPP_RALLY.right,
      effect_text: ['Our relations with the KPP will improve, but the Centre of PPS will protest and the right will grow restless.',
        'Stosunki z KPP się poprawią, ale Centrum PPS zaprotestuje, a prawica się zaniepokoi.'],
      after_text: ['Our relations with the KPP improve, but the Centre of PPS protests and the right grows restless.',
        'Stosunki z KPP się poprawiają, ale Centrum PPS protestuje, a prawica się niepokoi.'],
      groups: Object.freeze({workers: 0.8, unemployed: 1}),
      directions: Object.freeze(['class_independence']),
      situation: S => (S.economy.unemployment || 0) >= HIGH_UNEMPLOYMENT,
      situation_text: ['stronger at high unemployment (' + HIGH_UNEMPLOYMENT + '% or more)', 'silniejsza przy wysokim bezrobociu (' + HIGH_UNEMPLOYMENT + '% i więcej)']}),
    // Z — 1.34 (the pair of the worker-peasant alliance and radicalism): one campaign to the workers and the peasants at once; at full
    // strength it gave 4.7 points over a chapter against the monthly land campaign, so on the user's word it was toned down to about 3.
    worker_peasant_together: Object.freeze({name: ['Worker and peasant together', 'Robotnik i chłop razem'], requires: ['worker_peasant', 'radicalism'], retired: true,
      groups: Object.freeze({workers: 0.83, rural: 0.83, bourgeois_landowners: -0.3}),
      directions: Object.freeze(['class_independence', 'democratic_movement']),
      situation: S => (S.economy.unemployment || 0) >= HIGH_UNEMPLOYMENT || ISSUES.land.situation(S),
      situation_text: ['stronger at high unemployment or while a land reform is prepared or carried out', 'silniejsza przy wysokim bezrobociu albo gdy reforma rolna jest w toku']}),
  });
  const ISSUE_ORDER = Object.freeze(['work_wages', 'unemployed', 'land', 'republic', 'equal_rights', 'work_wages_kpp', 'land_peasants']);
  // Z — 1.90 (decision 6A): the ticks of the card and the campaign each of them turns into its joint form.
  const ISSUE_TOGGLES = Object.freeze({kpp: Object.freeze({base: 'work_wages', joint: 'work_wages_kpp'}),
    peasants: Object.freeze({base: 'land', joint: 'land_peasants'})});
  const issueUnlocked = (S, id) => !!ISSUES[id] && !ISSUES[id].retired && [].concat(ISSUES[id].requires || []).every(p => rules.profileActive(S, p));
  const issueName = id => L(ISSUES[id].name[0], ISSUES[id].name[1]);
  // Z — 1.33: the name in quotes; a name with a party in quotes gets the inner quotes (»…« in Polish, ‘…’ in English).
  const issueQuoted = id => L('“' + ISSUES[id].name[0].replace(/“([^”]*)”/g, '‘$1’') + '”', '„' + ISSUES[id].name[1].replace(/„([^”]*)”/g, '»$1«') + '”');
  // The Press card: the press campaign reaches the groups of its format (P) and takes half of its gains from the voters of the
  // main opponent of the party's line, where they are (the line steers the press; no relation changes).
  const PRESS_GROUPS = Object.freeze({
    party_journal: Object.freeze({workers: 0.7, unemployed: 0.35}),
    popular: Object.freeze({workers: 0.6, unemployed: 0.3, new_middle: 0.5, old_middle: 0.4}),
  });
  const OPPONENT_SHARE = 0.5;
  const REPORTAGE_TRUST = 3;
  // Z — 0.90 (decisions 1B, 2A, 5A, a and 6(ii) of 24 X 2026; P): the sales of the popular paper, the press support of the
  // campaigns, the confiscations under a government of the right and the moves of the credibility.
  // Z — 2.44: the popular paper pays for itself instead of bringing money (MONEY.press); the reach follows the members and the support (READERS).
  const PRESS_BOOST = 0.25;
  const CONFISCATION_CHANCE = 0.25, CONFISCATION_REACH = 10, CONFISCATION_MONTHS = 2;
  const PRESS_CREDIBILITY = Object.freeze({investigation: 4, reportage: 2, violence: -5, unrevealed_confiscation: -2});
  const PRESS_GROUP_NAMES = Object.freeze({workers: ['workers', 'robotników'], unemployed: ['the unemployed', 'bezrobotnych'],
    new_middle: ['the intelligentsia', 'inteligencji'], old_middle: ['the petty bourgeoisie', 'drobnomieszczaństwa']});

  // Z — 0.99 (the card „Wolności obywatelskie”): the law limiting the confiscation of the press protects our papers for a year.
  function noConfiscation(S, t) {
    const press = S.party_orgs && S.party_orgs.press;
    return !!press && press.no_confiscation_until !== undefined && press.no_confiscation_until !== null && press.no_confiscation_until > t;
  }
  // Z — 0.99: easier rallies and marches make every campaign of PPS work better (×1.10).
  const ASSEMBLY_CAMPAIGN = 1.10;

  function changePressCredibility(S, delta) {
    const press = S.party_orgs.press;
    press.credibility = clip(press.credibility + delta, 0, 100);
    return press.credibility;
  }

  // A government of the right: Chjeno-Piast (the repressive profile of 14.4) or a cabinet whose Interior ZLN or PSChD holds.
  function rightGovernment(S) {
    const c = S.cabinet;
    if (!c || c.status === 'ended') return false;
    return c.configuration_id === 'chjeno_piast' || ['zln', 'pschd'].indexOf((c.portfolios || {}).interior) >= 0;
  }

  // Z — 0.90 (decision 1B): a press campaign or investigation under a government of the right may cost a confiscated issue —
  // one recorded roll, a chance of one in four; the reach falls by 10 for two months. The confiscation is not lawful: an
  // investigation can reveal it.
  function maybeConfiscate(Q, cause) {
    const S = Q.S, t = Q.time;
    if (!rightGovernment(S) || noConfiscation(S, t)) return '';
    if (rules.roll(S, 'press_confiscation:' + cause + ':t' + t) >= CONFISCATION_CHANCE) return '';
    addPressRestriction(Q, {id: 'confiscation:t' + t, event_id: cause, reach_penalty: CONFISCATION_REACH, expires_at: t + CONFISCATION_MONTHS});
    const r = S.party_orgs.press.restrictions.find(x => x.id === 'confiscation:t' + t);
    if (r) { r.confiscation = true; r.lawful = false; r.revealed = false; }
    S.history.reasons.push({t: t, kind: 'press_confiscation', cause: cause});
    return L(' The authorities confiscate this issue: the reach of the press is lower (−' + pressHit(S, CONFISCATION_REACH) + ') for two months.',
      ' Władze konfiskują ten numer: zasięg prasy jest niższy (−' + pressHit(S, CONFISCATION_REACH) + ') przez dwa miesiące.');
  }

  // Z — 0.90 (decision 6(ii)): a campaign of the Campaign card is stronger among the readers of the press — up to +25% with a
  // full reach and credibility.
  function pressBoost(S) {
    const e = pressEffective(S), groups = PRESS_GROUPS[S.party_orgs.press.format === 'popular' ? 'popular' : 'party_journal'];
    return {value: PRESS_BOOST * e.reach / 100 * e.credibility / 100, groups: groups};
  }
  const pressReaders = S => Object.keys(pressBoost(S).groups);
  const readerWords = S => andJoin(pressReaders(S).map(id => L(PRESS_GROUP_NAMES[id][0], PRESS_GROUP_NAMES[id][1])));
  const DEBATE_DISSENT = -3;
  const RALLY_TURNOUT = 0.04;

  const capitalise = text => text.charAt(0).toUpperCase() + text.slice(1);
  // A change in points with one decimal (two below 0.1), as on the card: +1.5, −0.3, +0.04.
  const signed = value => {
    const abs = Math.abs(value);
    const text = abs < 0.005 ? '0' : abs.toFixed(abs < 0.1 ? 2 : 1);
    return (value < -0.005 ? '−' : '+') + (rules.getLanguage() === 'pl' ? text.replace('.', ',') : text);
  };
  const groupName = id => L(electorate.AUDIENCES[id].name, electorate.AUDIENCE_NAMES_PL[id]);

  // The weight of a cell in a bundle of groups: the strongest positive weight of its groups, otherwise the weakest negative one.
  function bundleWeight(bundle, cell) {
    let plus = 0, minus = 0;
    for (const id of Object.keys(bundle)) {
      if (!audienceFilter(id)(cell)) continue;
      if (bundle[id] > plus) plus = bundle[id];
      if (bundle[id] < minus) minus = bundle[id];
    }
    return plus > 0 ? plus : minus;
  }

  // One campaign over a bundle of groups. spec: {key, channel ('unions' | 'press'), bundle, factor(cell),
  // sources (parties the gain is partly taken from), source_share}. Returns the signed points moved in each cell; with apply
  // false nothing changes (the preview of the card), with apply true the cells change and the campaign is recorded.
  function bundleCampaign(Q, spec, apply) {
    const S = Q.S, t = Q.time, parties = S.society.parties;
    const served = projects.programmeFilter(S);
    const moved = {};
    for (const cell of S.society.cells) {
      const w = bundleWeight(spec.bundle, cell);
      if (!w) continue;
      const workers = cell.class_id === 'workers' ? activeEffect(S, 'workers_campaign_multiplier', t) : 1;
      const programme = served && served(cell) ? PROGRAMME_CAMPAIGN_FACTOR : 1;
      const base = electorate.campaignGain(cell, cellReach(S, cell, spec.channel), Q.dissent || 0, spec.key, t) *
        spec.factor(cell) * workers * programme * (w > 0 ? profileCampaignFactor(S, cell) * credibilityFactor(S) *
          // Z — 2.44: the reading rooms of TUR in the villages (level 4).
          (cell.class_id === 'rural' && S.party_orgs.tur.level >= 4 ? TUR_VILLAGE.campaign : 1) : 1);
      const amount = base * Math.abs(w);
      let value;
      if (w < 0) {
        value = -(apply ? electorate.lossForPps(cell, amount, parties) : Math.min(amount, cell.propensity.pps));
      } else {
        const sources = (spec.sources || []).filter(p => cell.propensity[p] > 0);
        const first = sources.length ? amount * (spec.source_share || 0) : 0;
        if (apply) {
          value = electorate.gainForPps(cell, first, parties, sources) + electorate.gainForPps(cell, amount - first, parties);
        } else {
          const room = 100 - cell.propensity.pps;
          const pool = sources.reduce((n, p) => n + cell.propensity[p], 0);
          const one = Math.min(first, pool, room);
          value = one + Math.min(amount - first, room - one);
        }
      }
      if (apply) electorate.recordCampaign(cell, spec.key, t);
      moved[cell.id] = value;
    }
    return moved;
  }

  // The change of the PPS share in each group of the bundle and in the whole electorate, in points.
  function bundleChanges(S, bundle, moved) {
    const change = filter => {
      const cells = S.society.cells.filter(filter);
      const mass = cells.reduce((n, c) => n + c.mass, 0);
      return mass > 0 ? cells.reduce((n, c) => n + c.mass * (moved[c.id] || 0), 0) / mass : 0;
    };
    return {groups: Object.keys(bundle).map(id => ({id: id, change: change(audienceFilter(id))})), total: change(() => true)};
  }

  function changesText(changes) {
    const groups = changes.groups.map(g => capitalise(groupName(g.id)) + ' ' + signed(g.change)).join(' · ');
    return groups + L('; in the whole country ' + signed(changes.total) + ' points', '; razem w kraju ' + signed(changes.total));
  }

  // Z — 0.80 (decision 1A of 20 X 2026): the groups in words — popular, very popular, disliked — with the change of support in a
  // parenthesis that the setting "Numbers in choices" shows or hides; on a result page the same in the past tense.
  const groupGenitive = id => L(electorate.AUDIENCES[id].name, electorate.AUDIENCE_NAMES_PL_GENITIVE[id]);
  const andJoin = list => list.length < 2 ? (list[0] || '') : list.slice(0, -1).join(', ') + L(' and ', ' i ') + list[list.length - 1];
  function changesWords(changes, mode, loss) {
    const sorted = changes.groups.slice().sort((a, b) => b.change - a.change);
    const item = g => groupGenitive(g.id) + ' (' + signed(g.change) + ')';
    const plus = sorted.filter(g => g.change > 0.005), minus = sorted.filter(g => g.change < -0.005);
    const parts = [];
    // Z — 2.43: among the groups that lose, one with „i” in its name stands last, after „oraz”.
    const double = g => / (and|i) /.test(groupGenitive(g.id).replace(/ PPS$/, ''));
    const list = minus.filter(g => !double(g)).concat(minus.filter(double)).map(item);
    const names = list.length > 1 && minus.some(double) ? list.slice(0, -1).join(', ') + L(' and ', ' oraz ') + list[list.length - 1] : andJoin(list);
    if (mode === 'result') {
      if (plus.length) parts.push(L('PPS gains among ', 'PPS zyskuje wśród ') + andJoin(plus.map(item)));
      if (minus.length) parts.push(L('loses among ', 'traci wśród ') + names);
    } else if (mode === 'press') {
      // Z — 1.92 (note 2): „Zyskujemy wyborców wśród robotników i bezrobotnych”.
      if (plus.length) parts.push(L('We win voters among ', 'Zyskujemy wyborców wśród ') + andJoin(plus.map(item)));
    } else {
      // Z — 2.41 (R2 U11): the group the campaign reaches best first, then the others; the word „bardzo popularna” said nothing once every gain was high.
      if (plus.length) parts.push(L('It reaches above all ', 'Trafia przede wszystkim do ') + item(plus[0]) + (plus.length > 1 ? L(', and also ', ', a także do ') + andJoin(plus.slice(1).map(item)) : ''));
      // Z — 2.43: the reason follows the groups that lose.
      if (minus.length) parts.push((plus.length ? L('but puts off part of ', 'ale zniechęca część ') : L('It puts off part of ', 'Zniechęca część ')) + names + (loss ? L(loss[0], loss[1]) : ''));
    }
    return parts.join(mode === 'result' ? L('; ', '; ') : ', ');
  }

  function issueFactor(Q, id) {
    const S = Q.S, issue = ISSUES[id];
    const line = issue.directions.indexOf(S.actors.pps.strategy.direction) >= 0 ? LINE_FACTOR : 1;
    const situation = issue.situation(S, Q.time) ? SITUATION_FACTOR : 1;
    // Z — 1.32 (decision D6A): a campaign on a matter where a reform of PPS is in force.
    const record = recordFactor(S, issue.record || id), extra = issue.factor || (() => 1);
    // Z — 1.98: in chapter III our plan on the crisis makes its campaign stronger while PPS is in opposition (PolishSecurity.crisisPlanCampaign).
    const plan = globalThis.PolishSecurity && globalThis.PolishSecurity.crisisPlanCampaign ? globalThis.PolishSecurity.crisisPlanCampaign(S, id) : 1;
    return cell => line * situation * record * plan * extra(cell) * (inEnvironment(S, {kind: 'cell', class_id: cell.class_id}) ? CHARACTER_FACTOR : 1);
  }

  function issueSpec(Q, id) {
    const issue = ISSUES[id], base = issueFactor(Q, id), boost = pressBoost(Q.S);
    // Z — 2.43: a further campaign within six months wins fewer voters, and puts the offended groups off as much as the first.
    const tired = campaignTiredness(Q.S, Q.time);
    const factor = cell => base(cell) * (bundleWeight(boost.groups, cell) > 0 ? 1 + boost.value : 1) * (bundleWeight(issue.groups, cell) < 0 ? 1 : tired);
    return {key: 'issue:' + (issue.key || id), channel: 'unions', bundle: issue.groups, factor: factor};
  }

  // Z — 2.44 (decision D7): a campaign of meetings and rallies costs a resource besides the month's action (from 0.79 to 2.43 it cost no money).
  const CAMPAIGN_COST = 1;
  function issueCampaignStatus(Q, id) {
    const S = Q.S;
    if (!ISSUES[id]) return no(L('Unknown campaign.', 'Nieznana kampania.'));
    if (ISSUES[id].retired) return no(L('This campaign is no longer offered.', 'Tej kampanii już nie ma na karcie.'));
    if (!issueUnlocked(S, id)) {
      const needed = [].concat(ISSUES[id].requires);
      return no(needed.length > 1 ? L('Only with the characteristics ' + needed.map(profileName).join(' and ') + '.',
        'Tylko przy charakterystykach „' + needed.map(profileName).join('” i „') + '”.') :
        L('Only with the characteristic ' + profileName(needed[0]) + '.', 'Tylko przy charakterystyce „' + profileName(needed[0]) + '”.'));
    }
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    if (S.party_orgs.cash + 1e-9 < CAMPAIGN_COST) return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
    if (!electorate.hasCells(S)) return no(L('The cells of the electorate are not recorded.', 'Ta decyzja nie jest teraz dostępna.'));
    return OK;
  }

  // What strengthens the campaign now: the situation of the country and the party's line.
  function issueBoosts(Q, id) {
    const S = Q.S, issue = ISSUES[id], parts = [];
    // Z — 2.43: for a year after a constitution adopted against the law the card names it as the reason.
    if (id === 'republic' && unlawfulConstitution(S, Q.time)) parts.push(L('the anger at the constitution adopted against the law', 'oburzenie na konstytucję uchwaloną wbrew prawu'));
    else if (issue.situation(S, Q.time)) parts.push(L('the situation of the country', 'sytuacja w kraju'));
    if (issue.directions.indexOf(S.actors.pps.strategy.direction) >= 0) parts.push(L('the direction of the party', 'kierunek partii'));
    // Z — 1.98: our plan on the crisis.
    if (globalThis.PolishSecurity && globalThis.PolishSecurity.crisisPlanCampaign && globalThis.PolishSecurity.crisisPlanCampaign(S, id) > 1) parts.push(L('our plan on the crisis', 'nasz plan na kryzys'));
    return parts;
  }

  const boostsText = boosts => (boosts.length ? L(' It was stronger thanks to ', boosts.length > 1 ? ' Wzmocniły ją ' : boosts[0] === 'sytuacja w kraju' ? ' Wzmocniła ją ' :
    boosts[0].indexOf('oburzenie') === 0 ? ' Wzmocniło ją ' : ' Wzmocnił ją ') + boosts.join(L(' and ', ' i ')) + '.' : '');

  function issuePreview(Q, id) {
    const S = Q.S;
    if (!electorate.hasCells(S)) return '';
    const changes = bundleChanges(S, ISSUES[id].groups, bundleCampaign(Q, issueSpec(Q, id), false));
    const boosts = issueBoosts(Q, id);
    const issue = ISSUES[id];
    // Z — 1.38 (decision D1A): what makes the campaign stronger, and what does so now, in one sentence.
    // Z — 1.77: a campaign with a sentence of its own says it first.
    return (issue.lead_text ? L(issue.lead_text[0], issue.lead_text[1]) + ' ' : '') + changesWords(changes, 'preview', issue.loss_text) + issueRightJoined(issue, changes) + '. ' +
      (boosts.length ? L('Now it is strengthened by ', boosts.length > 1 ? 'Teraz wzmacniają ją ' : 'Teraz wzmacnia ją ') + boosts.join(L(' and ', ' i ')) : capitalise(L(issue.situation_text[0], issue.situation_text[1]))) + '.' +
      (issue.effect_text ? ' ' + L(issue.effect_text[0], issue.effect_text[1]) : '') + issueReactionText(Q, id, changes) + peasantsLandText(S, id) + (issue.requires ? ' ' + thanksText(issue.requires) : '');
  }
  // Z — 2.43: whom the matter angers besides the voters — the right, the Piłsudczycy, the sanacja, and the party of the premier in whose cabinet
  // we sit. The same list makes the sentences of the card and the effects.
  const issueRightJoined = (issue, changes) => (issue.stirs_right && issue.right_joined && changes.groups.some(g => g.change < -0.005) ?
    L(', and the right grows restless (' + signedNum(issue.stirs_right) + ')', ', a prawica się niepokoi (' + signedNum(issue.stirs_right) + ')') : '');
  function issueReactions(S, id) {
    const issue = ISSUES[id], c = S.cabinet, out = {right: issue.stirs_right || 0, pilsudczycy: 0, actor: null, relation: 0, own: false};
    const known = a => (a && S.actors.relations[a] !== undefined ? a : null), governs = !!c && c.status === 'active';
    const camp = governs && c.sanacja && !c.imposed ? known('bbwr') || known('pilsudski') : null;
    if (id === 'republic') {
      const f = factionsOf(S).pilsudczycy;
      if (f && !f.spent) out.pilsudczycy = CAMPAIGN_REPUBLIC.pilsudczycy;
      if (camp) { out.actor = camp; out.relation = CAMPAIGN_REPUBLIC.sanacja; }
    }
    const premier = governs && c.pps_mode === 'member' && c.party !== 'pps' ? camp || known(c.party) : null;
    if (issue.own_cabinet && premier) { out.actor = premier; out.relation = CAMPAIGN_OWN_CABINET; out.own = true; }
    return out;
  }
  function issueReactionText(Q, id, changes) {
    const S = Q.S, issue = ISSUES[id], r = issueReactions(S, id), n = ' (' + signedNum(r.relation) + ')';
    const whom = r.actor ? government.relationsWith(S, r.actor) : '';
    return (r.right && !issueRightJoined(issue, changes) ? ' ' + L('The right grows restless (' + signedNum(r.right) + ').', 'Prawica się niepokoi (' + signedNum(r.right) + ').') : '') +
      (r.pilsudczycy ? ' ' + L('The discontent of the Piłsudczycy rises (' + signedNum(r.pilsudczycy) + ').', 'Niezadowolenie piłsudczyków wzrasta (' + signedNum(r.pilsudczycy) + ').') : '') +
      (!r.actor ? '' : r.own ? ' ' + L('The campaign strikes at a cabinet in which we sit ourselves, so our ' + whom + ' worsen' + n + '.', 'Kampania uderza w rząd, w którym sami zasiadamy, więc ' + whom + ' się pogarszają' + n + '.') :
        ' ' + capitalise(L('our ' + whom + ' worsen' + n + '.', whom + ' się pogarszają' + n + '.')));
  }
  function issueReact(Q, id) {
    const r = issueReactions(Q.S, id), politics = globalThis.PolishPolitics;
    if (r.right && politics && politics.rightMobilise) politics.rightMobilise(Q, r.right, 'campaign:' + id);
    if (r.pilsudczycy) government.factionReaction(Q, 'pilsudczycy', {dissent: r.pilsudczycy}, {id: 'campaign:' + id + ':pilsudczycy:t' + Q.time, kind: 'campaign', reverse: null});
    if (r.actor) government.changeRelation(Q, r.actor, r.relation, 'campaign:' + id);
  }
  // Z — 2.09 (F3A): a campaign for land pleases the peasants of PPS.
  const PEASANTS_LAND_CAMPAIGN = -2;
  const landIssue = id => /^land/.test(String(id));
  const peasantsLandText = (S, id) => (landIssue(id) && peasantsHere(S) ? ' ' + L('The discontent of the peasants of PPS falls (' + signedNum(PEASANTS_LAND_CAMPAIGN) + ').',
    'Niezadowolenie chłopów z PPS spada (' + signedNum(PEASANTS_LAND_CAMPAIGN) + ').') : '');
  const signedNum = v => (v > 0 ? '+' : '−') + Math.abs(v);

  function issueCampaign(Q, id) {
    syncMirrors(Q);
    const status = issueCampaignStatus(Q, id);
    if (!status.available) throw new Error('issueCampaign: ' + status.reason);
    const S = Q.S, t = Q.time;
    rules.commitMainAction(Q, 'party.campaign', {kind: 'issue', topic: id, audience: 'bundle', resource_cost: {R: CAMPAIGN_COST}});
    payFrom(S, CAMPAIGN_COST);
    if (id === 'land') rules.seedProfile(Q, 'worker_peasant', 2, 'campaign_land');
    // Z — 1.77: the radical campaign on land builds the alliance with the peasants and radicalism (P).
    if (id === 'land_radical') { rules.seedProfile(Q, 'worker_peasant', 2, 'campaign_land'); rules.seedProfile(Q, 'radicalism', 1, 'campaign_land_radical'); }
    // Z — 2.43: the reasons and the reactions are read before the campaign changes anything.
    const boosts = issueBoosts(Q, id);
    const moved = bundleCampaign(Q, issueSpec(Q, id), true);
    const changes = bundleChanges(S, ISSUES[id].groups, moved);
    const total = Object.keys(moved).reduce((n, cellId) => n + (S.society.cells.find(c => c.id === cellId).mass * moved[cellId]), 0);
    const side = issueSideEffects(Q, id) + issueReactionText(Q, id, changes), joined = issueRightJoined(ISSUES[id], changes);
    issueReact(Q, id);
    if (landIssue(id) && peasantsHere(S)) government.factionReaction(Q, 'chlopi', {dissent: PEASANTS_LAND_CAMPAIGN}, {id: 'campaign:' + id + ':chlopi:t' + t, kind: 'campaign', reverse: null});
    S.party_orgs.press.campaigns.push({t: t, kind: 'issue', topic: 'issue:' + id, audience: 'bundle'});
    S.history.reasons.push({t: t, kind: 'campaign', campaign: 'issue', topic: 'issue:' + id, audience: 'bundle', moved: total});
    electorate.writeClassMirrors(Q);
    writeMirrors(Q);
    return result(Q, L('The campaign ', 'Kampania ') + issueQuoted(id) + ': ' + changesWords(changes, 'result') + joined + '.' + boostsText(boosts) +
      programmeCampaignNote(S, S.society.cells.filter(c => bundleWeight(ISSUES[id].groups, c) > 0)) + side);
  }

  // Z — 1.33: the relations, the factions and the right moved by a campaign opened by a characteristic; the sentence of the result.
  function issueSideEffects(Q, id) {
    const issue = ISSUES[id];
    if (!issue.after_text) return '';
    for (const party of Object.keys(issue.relations || {}).sort()) {
      const gain = Math.min(issue.relations[party], Math.max(0, CAMPAIGN_RELATION_CEILING - Q.S.actors.relations[party]));
      if (gain > 0) government.changeRelation(Q, party, gain, 'campaign:' + id);
    }
    for (const faction of Object.keys(issue.dissent || {}).sort()) {
      factionReaction(Q, faction, {dissent: issue.dissent[faction]}, {id: 'party.campaign:' + id, kind: 'campaign', reverse: null});
    }
    const politics = globalThis.PolishPolitics;
    if (issue.right && politics && politics.rightMobilise) politics.rightMobilise(Q, issue.right, 'campaign:' + id);
    return ' ' + L(issue.after_text[0], issue.after_text[1]);
  }

  // Z — 1.04 (decisions 4A and 5A of the event audit, 7 XI 2026): the answer to a crisis event can be a campaign of the Campaign
  // card. It costs no action of the month, as every answer to an event, but it is paid with resources (P: 1 R).
  function eventIssueCampaign(Q, id, cost) {
    syncMirrors(Q);
    const S = Q.S, t = Q.time;
    if (!ISSUES[id] || !electorate.hasCells(S)) throw new Error('eventIssueCampaign: ' + id);
    if (S.party_orgs.cash + 1e-9 < cost) throw new Error('eventIssueCampaign: needs ' + cost + ' R');
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - cost);
    if (id === 'land') rules.seedProfile(Q, 'worker_peasant', 2, 'campaign_land');
    const moved = bundleCampaign(Q, issueSpec(Q, id), true);
    const changes = bundleChanges(S, ISSUES[id].groups, moved);
    const total = Object.keys(moved).reduce((n, cellId) => n + (S.society.cells.find(c => c.id === cellId).mass * moved[cellId]), 0);
    S.party_orgs.press.campaigns.push({t: t, kind: 'issue', topic: 'issue:' + id, audience: 'bundle', event: true});
    S.history.reasons.push({t: t, kind: 'campaign', campaign: 'issue', topic: 'issue:' + id, audience: 'bundle', moved: total, event: true});
    electorate.writeClassMirrors(Q);
    writeMirrors(Q);
    const boosts = issueBoosts(Q, id);
    return L('The campaign ', 'Kampania ') + issueQuoted(id) + ': ' + changesWords(changes, 'result') + '.' + boostsText(boosts);
  }

  // ---- Z — 1.07: the characteristics of the party (the user's decisions of 7–8 XI 2026; P) --------------------------------
  // A profile grows from the decisions that build it (rules.seedProfile) and works by itself from its threshold (Z — 1.41, decisions C1A
  // and D4A: no congress adopts it; Z — 2.41 (A15): the rules of the former card of the congress went with the card).
  const PROFILE_PATRON_STRENGTH = 5;
  const PROFILES = Object.freeze({
    unionism: {name: ['Unionism', 'Uzwiązkowienie'], acc: ['unionism', 'uzwiązkowienie'], patron: 'centrum', rivals: {lewica: 5},
      // Z — 1.57 (decision 1A of 4 XII 2026): strike action is part of unionism, so the pole builds and gives what both did.
      builds: ['building the unions and the work in them, courses for trade unionists, the help of the unions, strikes (won ones count more), threats of a strike and factory rallies, and the decisions of our ministries that leave the matter to the unions and the cooperatives',
        'budowa związków i praca w nich, kursy dla związkowców, pomoc związków, strajki (wygrane liczą się bardziej), groźby strajku i wiece w fabrykach oraz decyzje naszych resortów, które zostawiają sprawę związkom i spółdzielniom'],
      gives: ['the unions grow faster and lose half as much trust after a defeat; strikes cost the party half as much; the threat of a strike carries more weight and the workers are ready to fight sooner; a solidarity strike of another union branch',
        'związki rosną szybciej i tracą o połowę mniej zaufania po porażce; strajki kosztują partię o połowę mniej; groźba strajku waży więcej, a robotnicy szybciej są gotowi do walki; strajk solidarnościowy innej gałęzi związków'],
      text: ['The party stakes on the unions and the strike: the unions grow faster and bear lost strikes better, and the threat of a strike carries more weight. The Centre grows stronger, and the Left finds the unions alone too little.',
        'Partia stawia na związki i strajk: związki rosną szybciej i lepiej znoszą przegrane strajki, a groźba strajku waży więcej. Centrum się wzmacnia, a Lewica uważa, że same związki to za mało.']},
    worker_peasant: {name: ['The worker-peasant alliance', 'Sojusz robotniczo-włościański'], acc: ['the worker-peasant alliance', 'sojusz robotniczo-włościański'],
      patron: 'centrum', rivals: {}, relations: {psl_wyzwolenie: 10, zln: -5},
      builds: ['the work in the villages, the campaign “Land for the peasants”, a joint list or a cabinet with PSL “Wyzwolenie” and the land reform', 'praca na wsi, kampania „Ziemia dla chłopów”, wspólna lista albo rząd z PSL „Wyzwolenie” i reforma rolna'],
      gives: ['stronger campaigns in the countryside and closer relations with PSL “Wyzwolenie”; a joint campaign on land with one of the peasant parties', 'mocniejsze kampanie na wsi i bliższe stosunki z PSL „Wyzwolenie”; wspólna kampania o ziemię z jednym ze stronnictw ludowych'],
      text: ['The party goes to the villages together with the peasant movement: campaigns in the countryside are stronger and PSL “Wyzwolenie” comes closer; the landowners and the National Democrats turn hostile.',
        'Partia idzie na wieś razem z ruchem ludowym: kampanie na wsi są mocniejsze, a PSL „Wyzwolenie” bliższe; ziemianie i endecja stają się wrodzy.']},
    // Z — 1.57: the pole of the scale with nationalism is called „Wielonarodowość” (the user's name of 4 XII 2026); the id stays.
    federalism: {name: ['Multinationality', 'Wielonarodowość'], acc: ['multinationality', 'wielonarodowość'], patron: 'lewica', rivals: {centrum: 3},
      // Z — 1.57: the clubs of the minorities by name — the bloc of 1922 is not an actor of the relations, so until 1.56 this part was left out.
      relations: {jewish_rep: 10, other_minorities_rep: 10, zln: -5},
      builds: ['the work among the minorities, the rights of language and schools of the minorities, concessions to their clubs and autonomy', 'praca wśród mniejszości, prawa języka i szkoły mniejszości, ustępstwa wobec ich klubów i autonomia'],
      gives: ['stronger campaigns among the minorities and closer relations with their clubs; the campaign “Equal rights for the nationalities”', 'mocniejsze kampanie wśród mniejszości i bliższe stosunki z ich klubami; kampania „Równe prawa narodowości”'],
      text: ['The party sees Poland as a state of many nations and stands for their equal rights and self-government: the minorities trust it more; the National Democrats attack, and the Centre is uneasy.',
        'Partia uznaje Polskę za państwo wielu narodów i staje za ich równymi prawami i samorządem: mniejszości bardziej jej ufają; endecja atakuje, a Centrum jest zaniepokojone.']},
    parliamentarism: {name: ['Parliamentarism', 'Parlamentaryzm'], acc: ['parliamentarism', 'parlamentaryzm'], patron: 'centrum', rivals: {lewica: 3, pilsudczycy: 3},
      builds: ['bills of the legislative initiative (adopted ones count twice), constitutional motions, the defence of the Sejm and the work in the town councils', 'ustawy z inicjatywy (przyjęte liczą się podwójnie), wnioski konstytucyjne, obrona Sejmu i praca w radach miejskich'],
      gives: ['the bills of our initiative pass more easily; in opposition, once a year, a Sejm committee of inquiry into the government', 'ustawy z naszej inicjatywy łatwiej przechodzą; w opozycji raz w roku sejmowa komisja śledcza w sprawie rządu'],
      text: ['The party binds its fate to the Sejm: the bills of our initiative pass more easily. The Centre grows stronger; the Left and the Piłsudczycy grow impatient.',
        'Partia wiąże swój los z Sejmem: ustawy z naszej inicjatywy łatwiej przechodzą. Centrum się wzmacnia, a Lewica i Piłsudczycy się niecierpliwią.']},
    strike_action: {name: ['Strike action', 'Akcja strajkowa'], acc: ['strike action', 'akcję strajkową'], patron: 'lewica', rivals: {centrum: 5}, business: 5,
      builds: ['strikes (won ones count twice), threats of a strike and factory rallies', 'strajki (wygrane liczą się podwójnie), groźby strajku i wiece w fabrykach'],
      gives: ['a stronger threat of a strike and workers who are ready to fight sooner; a solidarity strike of another union branch', 'skuteczniejsza groźba strajku i robotnicy szybciej gotowi do walki; strajk solidarnościowy innej gałęzi związków'],
      text: ['The party makes the strike its main weapon: the threat of a strike carries more weight, and the workers are ready sooner. The Left grows stronger; the Centre and the employers are alarmed.',
        'Partia czyni strajk swoją główną bronią: groźba strajku waży więcej, a robotnicy szybciej są gotowi. Lewica się wzmacnia, a Centrum i przemysłowcy są zaniepokojeni.']},
    militarism: {name: ['Militarism', 'Militaryzm'], acc: ['militarism', 'militaryzm'], patron: 'pilsudczycy', rivals: {centrum: 5},
      builds: ['recruiting and training the Milicja, the Akcja Socjalistyczna and guarding rallies', 'werbunek i szkolenie Milicji, Akcja Socjalistyczna i ochrona wieców'],
      gives: ['a stronger Milicja when it comes to a fight in a coup; a one-off recruitment of former soldiers', 'mocniejsza Milicja, gdy dojdzie do walki w czasie zamachu; jednorazowy zaciąg byłych żołnierzy do Milicji'],
      text: ['The party arms its self-defence: the Milicja counts for more when it comes to a fight. The Piłsudczycy grow stronger, and the Centre fears the authorities’ suspicion.',
        'Partia zbroi swoją samoobronę: Milicja liczy się bardziej, gdy dojdzie do walki. Piłsudczycy się wzmacniają, a Centrum obawia się podejrzliwości władz.']},
    reformism: {name: ['Reformism', 'Reformizm'], acc: ['reformism', 'reformizm'], patron: 'centrum', rivals: {lewica: 8},
      builds: ['the decisions of our ministries, the months in the cabinet and the work in the town councils', 'decyzje naszych resortów, miesiące w rządzie i praca w radach miejskich'],
      gives: ['dearer decisions of the ministries cost one unit less, and the partners object less; while we tolerate a cabinet, we can demand a reform of ours, and at the forming of a cabinet our shadow cabinet brings more influence points', 'droższe decyzje resortów kosztują o jedną jednostkę mniej, a partnerzy słabiej się sprzeciwiają; przy tolerowaniu rządu możemy żądać naszej reformy, a przy tworzeniu rządu nasz gabinet cieni daje więcej punktów wpływu'],
      text: ['The party chooses reform step by step through the state: our ministries do more for less, and the partners accept it more easily. The Centre grows stronger; the Left protests loudly.',
        'Partia wybiera reformę krok po kroku przez państwo: nasze resorty robią więcej za mniej, a partnerzy łatwiej to przyjmują. Centrum się wzmacnia, a Lewica głośno protestuje.']},
    radicalism: {name: ['Radicalism', 'Radykalizm'], acc: ['radicalism', 'radykalizm'], patron: 'lewica', rivals: {centrum: 8}, relations: {kpp: 10}, business: 5,
      builds: ['the line “No coalition with bourgeois parties” or of workers’ councils, the cooperation with the KPP, a strike for the cabinet’s resignation and works councils', 'linia „Bez koalicji z partiami burżuazyjnymi” albo rad robotniczych, współpraca z KPP, strajk o dymisję rządu i rady zakładowe'],
      gives: ['stronger campaigns among the workers and the unemployed, closer relations with the KPP and a cheaper socialisation; joint rallies with the KPP', 'mocniejsze kampanie wśród robotników i bezrobotnych, bliższe stosunki z KPP i tańsze uspołecznienie; wspólne wiece z KPP'],
      text: ['The party breaks with reformism and bets on the class struggle and the councils: the workers and the unemployed listen more readily, and the communists come closer. The Left grows stronger; the Centre and the employers are alarmed.',
        'Partia zrywa z reformizmem i stawia na walkę klasową i rady: robotnicy i bezrobotni chętniej słuchają, a komuniści się zbliżają. Lewica się wzmacnia, a Centrum i przemysłowcy są zaniepokojeni.']},
    // Z — 1.57 (decisions 2A and 3A of 4 XII 2026): the poles at the other end of the scales of federalism, of the worker-peasant
    // alliance and of unionism. What they give is a device of the game, not a claim about the history of PPS.
    nationalism: {name: ['Nationalism', 'Nacjonalizm'], acc: ['nationalism', 'nacjonalizm'], patron: 'pilsudczycy', rivals: {lewica: 5},
      relations: {npr: 5, pschd: 5, jewish_rep: -10, other_minorities_rep: -10},
      builds: ['Polonisation on the card of the line on the Slavic minorities, no cooperation with the Jewish organisations, the dominance of the Polish language in the schools and the protection of the eastern border in our ministries, silence about the repressions of the minorities or a part in them, and accepting the softened bills of the right',
        'polonizacja na karcie linii o mniejszościach słowiańskich, brak współpracy z organizacjami żydowskimi, dominacja języka polskiego w szkołach i ochrona granicy wschodniej w naszych resortach, milczenie o represjach wobec mniejszości albo udział w nich oraz zgoda na złagodzone ustawy prawicy'],
      gives: ['stronger Piłsudczycy, a closer NPR and Christian Democracy and stronger campaigns among the Polish petty bourgeoisie; the clubs of the minorities move away',
        'silniejsi piłsudczycy, bliższe NPR i chadecja oraz mocniejsze kampanie wśród polskiego drobnomieszczaństwa; kluby mniejszości się oddalają'],
      text: ['The party sees Poland as the state of the Poles: the Piłsudczycy grow stronger, and NPR and the Christian Democrats come closer; the minorities turn away.',
        'Partia widzi w Polsce państwo Polaków: piłsudczycy się wzmacniają, a NPR i chadecja się zbliżają; mniejszości się odwracają.']},
    urban: {name: ['The party of the towns', 'Partia miast'], acc: ['the party of the towns', 'partię miast'], patron: 'centrum', rivals: {},
      relations: {psl_wyzwolenie: -5, psl_piast: -5},
      builds: ['the lines “A workers’ party” and “A broad democratic party” on the card Character of the Party and the organising in industry',
        'linie „Partia robotnicza” i „Szeroka partia demokratyczna” na karcie „Kogo reprezentujemy” oraz organizowanie przemysłu'],
      gives: ['the intelligentsia in the towns slowly leans towards PPS, and campaigns among the workers and the intelligentsia in the towns are stronger; campaigns in the villages are weaker, and the peasant parties move away',
        'inteligencja w miastach powoli przechyla się ku PPS, a kampanie wśród robotników i inteligencji w miastach są mocniejsze; kampanie na wsi są słabsze, a stronnictwa ludowe się oddalają'],
      text: ['The party stakes on the towns: the workers and the intelligentsia listen more readily; the villages are left to the peasant parties.',
        'Partia stawia na miasta: robotnicy i inteligencja chętniej słuchają; wieś zostaje stronnictwom ludowym.']},
    etatism: {name: ['Etatism', 'Etatyzm'], acc: ['etatism', 'etatyzm'], patron: 'centrum', rivals: {lewica: 5},
      builds: ['the decisions of our ministries of the economy and of social affairs that the state carries out itself, and the budget plans of PPS',
        'decyzje naszych resortów gospodarczych i społecznych, które państwo wykonuje samo, oraz budżetowe plany PPS'],
      gives: ['the reforms of our ministries win more voters; the unions grow more slowly, and the Left is unhappy',
        'reformy naszych resortów zyskują więcej wyborców; związki rosną wolniej, a Lewica jest niezadowolona'],
      text: ['The party carries out its reforms through the state: our ministries do more; the unions lose their weight, and the Left protests.',
        'Partia przeprowadza reformy przez państwo: nasze resorty robią więcej; związki tracą na znaczeniu, a Lewica protestuje.']},
  });
  const profileName = id => L(PROFILES[id].name[0], PROFILES[id].name[1]);
  const profileNameLower = id => profileName(id).charAt(0).toLowerCase() + profileName(id).slice(1);
  const adoptedProfiles = S => (rules.profileState(S) ? rules.profileState(S).adopted.map(a => a.id) : []);

  // Z — 1.41 (decisions C1A and D4A): a characteristic starts to work by itself when its indicator passes the threshold; its patron
  // faction grows stronger, its rivals protest and the parties it concerns react — the effects of the former resolution of a congress.
  // A characteristic that fades or is crowded out stops without further effects.
  rules.registerProfileHook((Q, gained) => {
    const S = Q.S, t = Q.time;
    if (!S || !S.actors || !S.actors.pps || !S.actors.pps.factions) return;
    for (const id of gained) {
      const spec = PROFILES[id];
      if (!spec) continue;
      const cause = {id: 'profile:on:' + id + ':t' + t, kind: 'profile', reverse: null};
      government.factionReaction(Q, spec.patron, {strength: PROFILE_PATRON_STRENGTH}, cause);
      for (const f of Object.keys(spec.rivals || {})) government.factionReaction(Q, f, {dissent: spec.rivals[f]}, cause);
      // A party that does not exist yet (the bloc of the minorities before the election of 1922) is left out.
      for (const actor of Object.keys(spec.relations || {})) {
        if (S.actors.relations && Object.prototype.hasOwnProperty.call(S.actors.relations, actor)) government.changeRelation(Q, actor, spec.relations[actor], cause.id);
      }
      if (spec.business) economy.changeBusinessPressure(S, spec.business, cause.id, t, 'profile');
    }
  });

  // The views: the overview line, the section of the Party tab (active profiles in red, the others grey, a tooltip with what
  // builds and what gives each one), the page of the library and the sentence of the chapter report.
  const escapeAttr = text => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  function profileTooltip(id) {
    return L('Built by: ' + PROFILES[id].builds[0] + '. Gives: ' + PROFILES[id].gives[0] + '.', 'Buduje: ' + PROFILES[id].builds[1] + '. Daje: ' + PROFILES[id].gives[1] + '.');
  }
  // Z — 1.20 (decisions 1A–4A of 22 XI 2026): each characteristic in its own block, with what it gives and what builds it on lines of
  // their own. Z — 1.57 (decisions 1A–8A of 4 XII 2026): the five scales. A block of a scale: the two poles at its ends (the working one
  // in the red ink), a printed rule with the middle, the two marks of the threshold and the marker; the state in a word, never a number;
  // then each pole with what it gives and what builds it. The scales keep their order; the heading counts the working poles against five.
  const PROFILE_SCALE_FULL = 20;
  // Z — 2.41 (D1): the dative of the state of a scale („skłania się ku radykalizmowi”); PROFILE_THANKS has the nominative now.
  const PROFILE_DATIVE = Object.freeze({unionism: 'uzwiązkowieniu', worker_peasant: 'sojuszowi robotniczo-włościańskiemu', federalism: 'wielonarodowości',
    parliamentarism: 'parlamentaryzmowi', strike_action: 'uzwiązkowieniu', militarism: 'militaryzmowi', reformism: 'reformizmowi', radicalism: 'radykalizmowi',
    nationalism: 'nacjonalizmowi', urban: 'partii miast', etatism: 'etatyzmowi'});
  const profileDative = id => L(PROFILE_THANKS[id][0], PROFILE_DATIVE[id]);
  // The state of a scale: the pole the marker leans to (or none) and the words for it.
  function scaleState(S, scale) {
    const P = rules.profileState(S), seeds = P ? P.seeds : {};
    const position = (seeds[scale.right] || 0) - (seeds[scale.left] || 0);
    const lean = position > 0 ? scale.right : position < 0 ? scale.left : null, depth = Math.abs(position);
    if (lean && rules.profileActive(S, lean)) {
      const since = rules.profileAdoptedAt(S, lean), next = since + rules.PROFILE_STAGE_MONTHS;
      return {key: 'adopted', lean: lean, position: position, word: L('works: ' + profileNameLower(lean) + ', since ' + rules.yearOf(since) +
        '; stronger from ' + rules.yearOf(next), 'działa: ' + profileNameLower(lean) + ', od ' + rules.yearOf(since) + '; silniej od ' + rules.yearOf(next))};
    }
    if (!lean || depth < 0.5) return {key: 'none', lean: null, position: position, word: L('in the middle', 'na środku')};
    const toward = profileDative(lean);
    if (depth >= rules.PROFILE_LOSS) return {key: 'growing', lean: lean, position: position, word: L('leans towards ' + toward + ', close to the threshold', 'skłania się ku ' + toward + ', blisko progu')};
    if (depth >= 3) return {key: 'growing', lean: lean, position: position, word: L('leans towards ' + toward, 'skłania się ku ' + toward)};
    return {key: 'growing', lean: lean, position: position, word: L('slightly towards ' + toward, 'lekko ku ' + toward)};
  }
  function scaleRule(position) {
    const at = x => Math.round(10 * (50 + 50 * Math.max(-1, Math.min(1, x / PROFILE_SCALE_FULL)))) / 10;
    const threshold = rules.PROFILE_THRESHOLD;
    return '<span class="pl-axis-rule"><span class="pl-axis-mid"></span><span class="pl-axis-mark" style="left:' + at(-threshold) + '%"></span>' +
      '<span class="pl-axis-mark" style="left:' + at(threshold) + '%"></span><span class="pl-axis-dot" style="left:' + at(position) + '%"></span></span>';
  }
  // Z — 1.61 (decision 9A of 5 XII 2026): the Party tab says in one sentence what each end of a scale gives; what builds the ends and
  // the longer descriptions stay in the Library.
  const SCALE_SENTENCES = Object.freeze({
    method: ['Radicalism strengthens the campaigns among the workers and the unemployed and brings the KPP closer, and reformism lowers the cost of the dearer decisions of the ministries and softens the objections of the partners.',
      'Radykalizm wzmacnia kampanie wśród robotników i bezrobotnych i zbliża KPP, a reformizm obniża koszt droższych decyzji resortów i łagodzi sprzeciw partnerów.'],
    power: ['Parliamentarism helps our bills pass, and militarism strengthens the Milicja in a fight during a coup.',
      'Parlamentaryzm ułatwia przyjęcie naszych ustaw, a militaryzm wzmacnia Milicję w walce w czasie zamachu.'],
    nations: ['Nationalism strengthens the Piłsudczycy and brings NPR, the Christian Democrats and the Polish petty bourgeoisie closer, and multinationality brings the national minorities and their clubs closer.',
      'Nacjonalizm wzmacnia piłsudczyków i zbliża NPR, chadecję i polskie drobnomieszczaństwo, a wielonarodowość zbliża mniejszości narodowe i ich kluby.'],
    base: ['The party of the towns draws the intelligentsia and strengthens the campaigns in the towns, and the worker-peasant alliance strengthens the campaigns in the villages and brings PSL “Wyzwolenie” closer.',
      'Partia miast przyciąga inteligencję i wzmacnia kampanie w miastach, a sojusz robotniczo-włościański wzmacnia kampanie na wsi i zbliża PSL „Wyzwolenie”.'],
    organisation: ['Etatism wins more voters for the reforms of our ministries, and unionism speeds up the growth of the unions and strengthens the threat of a strike.',
      'Etatyzm daje reformom naszych resortów więcej wyborców, a uzwiązkowienie przyspiesza wzrost związków i wzmacnia groźbę strajku.'],
  });
  function profileView(Q) {
    const S = Q.S, own = adoptedProfiles(S);
    const pole = (id, state, side) => '<span class="pl-axis-pole pl-axis-' + side + (state.key === 'adopted' && state.lean === id ? ' pl-axis-on' : '') + '">' + profileName(id) + '</span>';
    Q.pl_profile_html = '<span class="pl-profiles"><span class="pl-profile-count">' + L('Working: ', 'Działają: ') + own.length + L(' of ', ' z ') +
      rules.PROFILE_MAX + '</span>' + rules.PROFILE_SCALES.map(scale => {
        const state = scaleState(S, scale);
        return '<span class="pl-profile pl-axis pl-profile-' + state.key + '"><span class="pl-axis-head">' + pole(scale.left, state, 'left') +
          pole(scale.right, state, 'right') + '</span>' + scaleRule(state.position) + '<span class="pl-profile-state">' + state.word + '</span>' +
          '<span class="pl-profile-line">' + escapeAttr(L(SCALE_SENTENCES[scale.id][0], SCALE_SENTENCES[scale.id][1])) + '</span></span>';
      }).join('') + '</span>';
    // Z — 1.57: the names in the nominative (the accusative of the party of the towns differs).
    Q.pl_top_profile = own.length ? L('Characteristics: ', 'Charakterystyka: ') + own.map(id => profileNameLower(id)).join(', ') : '';
  }
  // The Library: each scale with its two poles, what they give and what builds them.
  function profileLibrary(Q) {
    Q.pl_profile_library = rules.PROFILE_SCALES.map(scale => '<strong>' + profileName(scale.left) + ' — ' + profileName(scale.right) + '.</strong> ' +
      [scale.left, scale.right].map(id => profileName(id) + (rules.profileActive(Q.S, id) ? L(' (works)', ' (działa)') : '') + '. ' +
        L(PROFILES[id].text[0], PROFILES[id].text[1]) + ' ' + profileTooltip(id)).join(' ')).join('<br><br>');
  }
  // Z — 1.41: the balance names the characteristics that work at the end of the chapter, and since when.
  function profileSummary(S) {
    const P = rules.profileState(S);
    const own = P ? P.adopted : [];
    if (!own.length) return L('No characteristic of the party works at the end of the chapter.', 'Na koniec rozdziału nie działa żadna charakterystyka partii.');
    return L('Working: ', 'Działają: ') + own.map(a => profileNameLower(a.id) + L(' (since ', ' (od ') + rules.yearOf(a.t) + ')').join(L(' and ', ' i ')) + '.';
  }
  // Z — 1.41: the line of the month page — the characteristics that started or stopped working since the last page.
  function profileNotices(Q) {
    const S = Q.S, P = rules.profileState(S);
    if (!P || !P.changes) return '';
    const fresh = P.changes.filter(c => c.t >= Q.time - 1 && (c.shown_at === undefined || c.shown_at === Q.time));
    if (!fresh.length) return '';
    for (const c of fresh) c.shown_at = Q.time;
    const on = fresh.filter(c => c.on).map(c => profileNameLower(c.id)), off = fresh.filter(c => !c.on).map(c => profileNameLower(c.id));
    const parts = [];
    if (on.length) parts.push(L((on.length > 1 ? 'start' : 'starts') + ' to work: ', (on.length > 1 ? 'zaczynają' : 'zaczyna') + ' działać ') + on.join(L(' and ', ' i ')));
    if (off.length) parts.push(L((off.length > 1 ? 'stop' : 'stops') + ' working: ', (off.length > 1 ? 'przestają' : 'przestaje') + ' działać ') + off.join(L(' and ', ' i ')));
    return parts.join('; ') + '.';
  }
  // The effects on campaigns in the cells of an adopted profile's groups: +25% until 1.32; Z — 1.33: +40%, then +60%.
  function profileCampaignFactor(S, cell) {
    let factor = 1;
    if (cell.class_id === 'rural') factor *= rules.profileFactor(S, 'worker_peasant');
    if (cell.identity_id === 'jewish' || cell.identity_id === 'other_minorities') factor *= rules.profileFactor(S, 'federalism');
    if (cell.class_id === 'workers' || cell.class_id === 'unemployed') factor *= rules.profileFactor(S, 'radicalism');
    // Z — 1.57 (2A, 3A): nationalism among the Polish petty bourgeoisie; the party of the towns above all among the intelligentsia
    // (the user's note of 4 XII 2026), half as much among the workers, who all live in the towns in this model, and a quarter less in
    // the villages.
    if (cell.class_id === 'old_middle' && cell.identity_id === 'polish') factor *= rules.profileFactor(S, 'nationalism');
    if (cell.class_id === 'new_middle') factor *= rules.profileFactor(S, 'urban');
    if (cell.class_id === 'workers') factor *= 1 + rules.profileBonus(S, 'urban') / 2;
    if (cell.class_id === 'rural') factor *= 1 - rules.profileBonus(S, 'urban') / 4;
    // Z — 1.79 (decision C2 of 12 XII 2026; P): from a relation with the Church of 60 the parish priests stop fighting our campaigns among the
    // Polish peasants and petty bourgeoisie, so they reach them more strongly (+15%).
    if (cell.identity_id === 'polish' && (cell.class_id === 'rural' || cell.class_id === 'old_middle') && government.churchFriendly(S)) factor *= CHURCH_CAMPAIGN;
    return factor;
  }
  const CHURCH_CAMPAIGN = 1.15;
  const URBAN_DRIFT = 0.5;
  // The months that build a profile: reformism for each month in the cabinet, the alliance for a cabinet with PSL "Wyzwolenie".
  function profileMonth(Q) {
    const S = Q.S, cabinet = S.cabinet;
    if (cabinet && cabinet.status === 'active' && cabinet.partner_ids.indexOf('pps') >= 0) {
      rules.seedProfile(Q, 'reformism', 0.5, 'month_in_cabinet');
      if (cabinet.partner_ids.indexOf('psl_wyzwolenie') >= 0) rules.seedProfile(Q, 'worker_peasant', 0.5, 'cabinet_with_wyzwolenie');
    }
    // Z — 1.57 (2A; the user's note of 4 XII 2026): the party of the towns slowly draws the intelligentsia — every month 0.2 points of
    // its support in each cell of the intelligentsia, up to 0.4 when the pole has worked for four years. A device of the game.
    const urbanBonus = rules.profileBonus(S, 'urban');
    if (urbanBonus > 0 && electorate.hasCells(S)) {
      for (const cell of S.society.cells) if (cell.class_id === 'new_middle') electorate.gainForPps(cell, URBAN_DRIFT * urbanBonus, S.society.parties);
      electorate.writeClassMirrors(Q);
    }
    // Z — 1.41 (decisions C3B, C4A): the indicators fade, the announced line feeds them, and the working characteristics are updated.
    rules.profileSettle(Q);
  }

  // Rallies before an election: in the last three months before the vote, the groups of the party — the workers and the groups
  // of the character of the party — turn out more (+0.04 up to 0.90) until the election (5.3).
  function rallyFilter(S) {
    return cell => cell.class_id === 'workers' || inEnvironment(S, {kind: 'cell', class_id: cell.class_id});
  }

  function rallyGroupsText(S) {
    const base = S.actors.pps.strategy.electoral_base;
    return base === 'workers_peasants' ? L('the workers and the peasants', 'robotników i chłopów') :
      base === 'broad_democratic' ? L('the workers, the intelligentsia and the petty bourgeoisie', 'robotników, inteligencji i drobnomieszczaństwa') :
        L('the workers', 'robotników');
  }

  function rallyWindow(Q) {
    const next = Q.S && Q.S.parliament && Q.S.parliament.next_election;
    const left = next ? next.time - Q.time : -1;
    return left >= 0 && left <= 3;
  }

  function rallyStatus(Q) {
    const S = Q.S;
    if (!rallyWindow(Q)) return no(L('Only in the last three months before a Sejm election.', 'Tylko w ostatnich trzech miesiącach przed wyborami do Sejmu.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    if (!electorate.hasCells(S)) return no(L('The cells of the electorate are not recorded.', 'Ta decyzja nie jest teraz dostępna.'));
    return OK;
  }

  function electionRallies(Q) {
    syncMirrors(Q);
    const status = rallyStatus(Q);
    if (!status.available) throw new Error('electionRallies: ' + status.reason);
    const S = Q.S;
    rules.commitMainAction(Q, 'party.turnout', {kind: 'turnout', topic: null, audience: 'party_groups', resource_cost: {R: 0}});
    electorate.addTurnout(S, rallyFilter(S), RALLY_TURNOUT);
    electorate.writeClassMirrors(Q);
    writeMirrors(Q);
    return result(Q, L('Rallies before the election: the turnout of ' + rallyGroupsText(S) + ' rises by 0.04 until the vote.',
      'Wiece przed wyborami: frekwencja ' + rallyGroupsText(S) + ' rośnie do dnia głosowania.'));
  }

  function campaignView(Q) {
    syncMirrors(Q);
    partyDisplay(Q);
    for (const id of ISSUE_ORDER) {
      Q['pl_issue_' + id + '_why'] = issueCampaignStatus(Q, id).reason;
      Q['pl_issue_' + id + '_effect'] = issuePreview(Q, id);
    }
    // Z — 1.90 (decision 6A): the ticks, what each adds, and the campaign the option carries out with the tick.
    for (const tick of Object.keys(ISSUE_TOGGLES)) {
      const pair = ISSUE_TOGGLES[tick], on = Q['pl_camp_' + tick] === 1 && issueUnlocked(Q.S, pair.joint);
      Q['pl_camp_' + tick + '_mark'] = on ? '■' : '□';
      Q['pl_camp_' + tick + '_shown'] = issueUnlocked(Q.S, pair.joint) ? 1 : 0;
      Q['pl_camp_' + pair.base + '_id'] = on ? pair.joint : pair.base;
      Q['pl_issue_' + pair.base + '_shown_effect'] = Q['pl_issue_' + (on ? pair.joint : pair.base) + '_effect'];
      const joint = ISSUES[pair.joint];
      // The tick costs nothing in itself; its line says so, as every decision of a card does (the user's rule of 1.17).
      Q['pl_camp_' + tick + '_line'] = L('Cost: ' + rules.units(0) + '. ', 'Koszt: ' + rules.units(0, 'resources', 'nom') + '. ') +
        L(joint.lead_text[0], joint.lead_text[1]) + ' ' + L(joint.effect_text[0], joint.effect_text[1]) + ' ' + thanksText(joint.requires);
    }
    Q.pl_rally_open = rallyWindow(Q) ? 1 : 0;
    Q.pl_rally_why = rallyStatus(Q).reason;
    Q.pl_rally_groups = rallyGroupsText(Q.S);
    // Z — 1.38 (decision D1A of 25 XI 2026): the direction and the press in one sentence, the press in words.
    const boost = Math.round(100 * pressBoost(Q.S).value);
    const much = boost < 8 ? L('a little', 'trochę') : boost < 15 ? L('clearly', 'wyraźnie') : L('much', 'mocno');
    Q.pl_campaign_press = boost > 0 ? L('the party press makes a campaign ' + much + ' stronger among its readers, ' + readerWords(Q.S),
      'prasa partyjna ' + much + ' wzmacnia kampanię wśród swoich czytelników: ' + readerWords(Q.S)) : '';
    Q.pl_campaign_line = L('The direction of the party: ', 'Kierunek partii: ') + stanceValue('direction', Q.S.actors.pps.strategy.direction) +
      (Q.pl_campaign_press ? '; ' + Q.pl_campaign_press : '') + '.' +
      // Z — 2.43: the card says that a campaign so soon after the last one wins fewer people.
      (recentIssueCampaigns(Q.S, Q.time) ? ' ' + L('We have already held a campaign in the last six months, so the next one will win fewer people.', 'W ostatnim półroczu prowadziliśmy już kampanię, więc następna przekona mniej ludzi.') : '');
  }

  // The Press card. A working press is paid and reaches someone (13.2).
  function pressWorking(S) {
    return S.party_orgs.press.reach > 0;
  }

  function pressActionStatus(Q, option) {
    const S = Q.S;
    if (!pressWorking(S)) return no(L('Needs a working party press.', 'Wymaga działającej prasy partyjnej.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    if (option !== 'debate' && S.party_orgs.cash + 1e-9 < 1) return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
    if (option !== 'debate' && !electorate.hasCells(S)) return no(L('The cells of the electorate are not recorded.', 'Ta decyzja nie jest teraz dostępna.'));
    return OK;
  }

  function pressSpec(Q) {
    const S = Q.S, t = Q.time, press = S.party_orgs.press;
    const credibility = 0.5 + 0.5 * pressEffective(S).credibility / 100;
    const multiplier = activeEffect(S, 'press_campaign_multiplier', t);
    return {key: 'press', channel: 'press', bundle: PRESS_GROUPS[press.format === 'popular' ? 'popular' : 'party_journal'],
      factor: () => credibility * multiplier, sources: polemicAddressees(Q), source_share: OPPONENT_SHARE};
  }

  // Z — 1.85: the reportage on the card and its result. Z — 1.92 (the user's note 2 of 13 XII 2026): whole sentences, and the main
  // opponent in the nominative („traci nasz główny przeciwnik, endecja”).
  function opponentText(Q) {
    const ids = polemicAddressees(Q), several = ids.length > 1;
    return ids.length ? L(', and half of them ' + (several ? 'come from our main opponents, ' : 'comes from our main opponent, ') + government.plainParties(ids),
      ', a połowę z nich ' + (several ? 'tracą nasi główni przeciwnicy, ' : 'traci nasz główny przeciwnik, ') + government.plainParties(ids)) :
      L(', taken from all other parties alike', ', po równo kosztem wszystkich innych partii');
  }
  function opponentResult(Q, lang) {
    const ids = polemicAddressees(Q), several = ids.length > 1;
    if (!ids.length) return lang === 'en' ? 'come from all other parties alike' : 'tracą po równo wszystkie inne partie';
    return lang === 'en' ? 'come from ' + (several ? 'our main opponents, ' : 'our main opponent, ') + government.plainParties(ids) :
      (several ? 'tracą nasi główni przeciwnicy, ' : 'traci nasz główny przeciwnik, ') + government.plainParties(ids);
  }
  const describe = id => government.describeParty(id);

  function pressCampaignPreview(Q) {
    const S = Q.S;
    if (!electorate.hasCells(S)) return '';
    const spec = pressSpec(Q);
    return changesWords(bundleChanges(S, spec.bundle, bundleCampaign(Q, spec, false)), 'press') + opponentText(Q) + '.';
  }

  function pressCampaign(Q) {
    syncMirrors(Q);
    const status = pressActionStatus(Q, 'campaign');
    if (!status.available) throw new Error('pressCampaign: ' + status.reason);
    const S = Q.S, t = Q.time;
    rules.commitMainAction(Q, 'party.campaign', {kind: 'press', topic: null, audience: 'press_groups', resource_cost: {R: 1}});
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - 1);
    const spec = pressSpec(Q);
    const moved = bundleCampaign(Q, spec, true);
    const total = Object.keys(moved).reduce((n, cellId) => n + (S.society.cells.find(c => c.id === cellId).mass * moved[cellId]), 0);
    S.party_orgs.press.campaigns.push({t: t, kind: 'press', topic: 'press', audience: 'press_groups'});
    S.history.reasons.push({t: t, kind: 'campaign', campaign: 'press', topic: 'press', audience: 'press_groups', moved: total});
    // Z — 1.85 (decision 5A of 13 XII 2026): the campaign and the reportage are one option, „Reportage on the conditions of work and life”:
    // the votes of the campaign at once and the credibility of the reportage; the trust of the workers and the unemployed (+3) is gone.
    changePressCredibility(S, PRESS_CREDIBILITY.reportage);
    const confiscated = maybeConfiscate(Q, 'press_campaign');
    electorate.writeClassMirrors(Q);
    writeMirrors(Q);
    return result(Q, L('Reportage on the conditions of work and life: ', 'Reportaże o warunkach pracy i życia: ') + changesWords(bundleChanges(S, spec.bundle, moved), 'result') + L('; ', '; ') +
      L('half of the new votes ' + opponentResult(Q, 'en'), 'połowę nowych głosów ' + opponentResult(Q, 'pl')) +
      L('. The press gains credibility (+' + PRESS_CREDIBILITY.reportage + ').', '. Prasa zyskuje na wiarygodności (+' + PRESS_CREDIBILITY.reportage + ').') + confiscated);
  }

  // Reportage on the conditions of work and life: the trust of the workers and the unemployed in PPS +3 (P), so the next
  // campaigns among them are stronger; no votes at once.
  function pressReportage(Q) {
    syncMirrors(Q);
    const status = pressActionStatus(Q, 'reportage');
    if (!status.available) throw new Error('pressReportage: ' + status.reason);
    const S = Q.S;
    rules.commitMainAction(Q, 'party.press_reportage', {resource_cost: {R: 1}});
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - 1);
    electorate.changeCells(S, cell => cell.class_id === 'workers' || cell.employment === 'unemployed', {trust_pps: REPORTAGE_TRUST});
    changePressCredibility(S, PRESS_CREDIBILITY.reportage);
    electorate.writeClassMirrors(Q);
    writeMirrors(Q);
    return result(Q, L('Reportage on the conditions of work and life: the workers and the unemployed trust PPS more, so the next campaigns among them ' +
      'are stronger, and the readers trust the press more.', 'Reportaże o warunkach pracy i życia: robotnicy i bezrobotni bardziej ufają PPS, więc następne ' +
      'kampanie wśród nich będą mocniejsze, a czytelnicy bardziej ufają prasie.'));
  }

  // An open debate in the columns of the press: every faction may speak; its dissent −3 (P, after the German Media card).
  function pressDebate(Q) {
    syncMirrors(Q);
    const status = pressActionStatus(Q, 'debate');
    if (!status.available) throw new Error('pressDebate: ' + status.reason);
    const t = Q.time;
    rules.commitMainAction(Q, 'party.press_debate', {});
    for (const id of factionIds(factionsOf(Q.S))) government.factionReaction(Q, id, {dissent: DEBATE_DISSENT}, {id: 'party.press_debate:' + id + ':t' + t, kind: 'press_debate', reverse: null});
    writeMirrors(Q);
    return result(Q, L('An open debate in the party press: every faction’s dissent −3.', 'Frakcje spierają się na łamach „Robotnika”, a niezadowolenie każdej z nich spada (−3).'));
  }

  // Z — 0.90 (decision 4A of 24 X 2026 with the user's note that the descriptions were too terse): the card says in full
  // sentences what the press is, whom it reaches, how far its readers trust it and what each option does.
  function pressView(Q) {
    syncMirrors(Q);
    partyDisplay(Q);
    const S = Q.S, press = S.party_orgs.press, effective = pressEffective(S), popular = press.format === 'popular';
    // Z — 1.85 (decision 4A of 13 XII 2026): the card names the paper, „Robotnik”, the central organ of PPS.
    const it = 'mu';
    const trust = effective.credibility >= 70 ? L('trust it well', 'dobrze ' + it + ' ufają') : effective.credibility >= 50 ? L('trust it moderately', 'umiarkowanie ' + it + ' ufają') :
      L('trust it little', 'mało ' + it + ' ufają');
    const boost = Math.round(100 * pressBoost(S).value);
    const active = press.restrictions.filter(r => r.status === 'active' && r.confiscation && S.turn.last_settled_time + 1 < r.expires_at);
    Q.pl_press_intro = L((popular ? 'Robotnik, our popular paper,' : 'Robotnik, our party journal,') + ' reaches ' + fmt(effective.reach) + ' of every 100 ' + readerWords(S) +
      ', and its readers ' + trust + '. It makes every campaign of ours among them stronger by ' + boost + '%.',
      (popular ? '„Robotnik”, nasza gazeta popularna,' : '„Robotnik”, nasze pismo partyjne,') + ' dociera do ' + (effective.reach >= 60 ? 'większości' : effective.reach >= 35 ? 'sporej części' : 'niewielkiej części') + ' ' + readerWords(S) +
      ', a czytelnicy ' + trust + '. Wzmacnia każdą naszą kampanię wśród nich.') +
      (popular ? L(' Its sales cover its costs.', ' Utrzymuje się ze sprzedaży.') : L(' The party adds to it every year.', ' Partia co roku do niego dopłaca.')) +
      L(' The more members and supporters PPS has, the more people read Robotnik.', ' Im więcej PPS ma członków i zwolenników, tym więcej osób czyta „Robotnika”.') +
      (active.length ? L(' An issue is confiscated until ' + rules.monthOf(active[0].expires_at) + '/' + rules.yearOf(active[0].expires_at) + '.',
        ' Numer jest skonfiskowany do ' + rules.monthYear(active[0].expires_at, 'gen') + '.') : '');
    const risk = rightGovernment(S) && !noConfiscation(S, Q.time) ? L(' The government of the right may confiscate the issue.', ' Rząd prawicy może skonfiskować numer.') : '';
    Q.pl_press_campaign_effect = rules.monthCost(1) + pressCampaignPreview(Q) +
      L(' The press also gains credibility (+' + PRESS_CREDIBILITY.reportage + ').', ' Prasa zyskuje też na wiarygodności (+' + PRESS_CREDIBILITY.reportage + ').') + risk;
    Q.pl_press_campaign_why = pressActionStatus(Q, 'campaign').reason;
    Q.pl_press_reportage_why = pressActionStatus(Q, 'reportage').reason;
    Q.pl_press_debate_why = pressActionStatus(Q, 'debate').reason;
    const target = pressInvestigationTarget(S);
    Q.pl_press_investigation_line = target ? L('Cost: 1 resource. We reveal ' + target.subject + '; the press gains credibility (+' + PRESS_CREDIBILITY.investigation + ').',
      'Koszt: 1 jednostka środków. Ujawniamy sprawę: ' + rules.storedText(target.subject) + '; prasa zyskuje na wiarygodności (+' + PRESS_CREDIBILITY.investigation + ').') + risk : '';
    Q.pl_media_investigation_why = pressInvestigationStatus(Q).reason;
    Q.pl_media_format_why = pressFormatStatus(Q).reason;
    Q.pl_media_format_title = popular ? L('Turn Robotnik back into a party journal', 'Przywróć „Robotnikowi” charakter pisma partyjnego') :
      L('Turn Robotnik into a popular paper', 'Przekształć „Robotnika” w gazetę popularną');
    Q.pl_media_format_line = popular ?
      // Z — 1.92 (the user's note 1 of 13 XII 2026): whole sentences about Robotnik and its readers.
      L('Cost: 1 resource and the month\'s decision. Robotnik will lose some of its readers (at most 60 of 100), and the party will have to add to it again, but its readers will trust it more (+5).',
        'Koszt: 1 jednostka środków i decyzja miesiąca. „Robotnik” straci część czytelników i partia znów będzie musiała do niego dopłacać, ale czytelnicy będą mu bardziej ufać (+5).') :
      L('Cost: 1 resource and the month\'s decision. Robotnik will win more readers (+10), also among the intelligentsia and the petty bourgeoisie, and will pay for itself, but its readers will trust it less (−5).' +
        (press.popular_adopted ? '' : ' The Centre of PPS will not like this decision (+3).'),
        'Koszt: 1 jednostka środków i decyzja miesiąca. „Robotnik” zdobędzie więcej czytelników (+10), także wśród inteligencji i drobnomieszczaństwa, i sam na siebie zarobi, ale czytelnicy będą mu mniej ufać (−5).' +
        (press.popular_adopted ? '' : ' Ta decyzja nie spodoba się Centrum PPS (+3).'));
  }

  // A press investigation needs a real case and evidence (13.2). P (stage 7): the evidence is the record of the case
  // in the journal of 15.2 — an open case of violence or an active unlawful restriction, not yet revealed; never a
  // case of the PPS organisations themselves, never the political dispute about the army, never an invented scandal.
  function pressInvestigationTarget(S) {
    const P = S.politics;
    if (!P) return null;
    const cases = Object.keys(P.cases).sort().map(id => P.cases[id])
      .filter(c => c.status === 'open' && !c.press_revealed_at && c.suspected !== 'pps' && c.kind !== 'military' && c.kind !== 'pps_violence');
    if (cases.length) return {kind: 'case', id: cases[0].id, subject: cases[0].subject};
    // Z — 0.90 (decision 1B): an unlawful confiscation of our own press can be revealed as well.
    const restrictions = Object.keys(P.restrictions).sort().map(id => P.restrictions[id])
      .filter(r => r.status === 'active' && !r.lawful && !r.press_revealed_at);
    return restrictions.length ? {kind: 'restriction', id: restrictions[0].id, subject: 'the ' + restrictions[0].kind.replace(/_/g, ' ') + ' against ' +
      restrictions[0].target} : null;
  }

  function pressInvestigationStatus(Q) {
    const S = Q.S;
    if (!pressInvestigationTarget(S)) return no(L('Needs an open case with evidence: a recorded case of violence or an unlawful restriction not yet revealed.', 'Wymaga otwartej sprawy z dowodami: znanego przypadku przemocy albo bezprawnego ograniczenia, którego jeszcze nie ujawniono.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    if (S.party_orgs.cash + 1e-9 < 1) return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
    return OK;
  }

  // 1 T, 1 R: press credibility +4; the revealed fact is recorded once with its case (13.2).
  function pressInvestigation(Q) {
    syncMirrors(Q);
    const status = pressInvestigationStatus(Q);
    if (!status.available) throw new Error('pressInvestigation: ' + status.reason);
    const S = Q.S, target = pressInvestigationTarget(S), t = Q.time;
    rules.commitMainAction(Q, 'party.press_investigation', {target: target.id, resource_cost: {R: 1}});
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - 1);
    changePressCredibility(S, PRESS_CREDIBILITY.investigation);
    const record = target.kind === 'case' ? S.politics.cases[target.id] : S.politics.restrictions[target.id];
    record.press_revealed_at = t;
    if (record.kind === 'press_confiscation' && record.source_id) {
      const own = S.party_orgs.press.restrictions.find(r => r.id === record.source_id);
      if (own) own.revealed = true;
    }
    S.history.reasons.push({t: t, kind: 'press_investigation', target_kind: target.kind, target_id: target.id});
    const confiscated = maybeConfiscate(Q, 'press_investigation');
    writeMirrors(Q);
    return result(Q, L('The party press documents ' + target.subject + '; the readers trust it more. The fact is recorded once; nothing is invented.',
      'Prasa partyjna dokumentuje sprawę: ' + rules.storedText(target.subject) + '. Czytelnicy bardziej jej ufają. Ujawniamy tylko prawdziwe fakty.') + confiscated);
  }

  function mediaView(Q) {
    syncMirrors(Q);
    partyDisplay(Q);
    Q.pl_media_format_why = pressFormatStatus(Q).reason;
    Q.pl_media_format_next = Q.S.party_orgs.press.format === 'popular' ? L('the party journal', 'pismo partyjne') : L('a popular format', 'gazeta popularna');
    Q.pl_media_campaign_why = campaignStatus(Q, 'press').reason;
    Q.pl_media_unions_why = campaignStatus(Q, 'unions').reason;
    Q.pl_media_polemic_why = campaignStatus(Q, 'polemic').reason;
    Q.pl_media_turnout_why = campaignStatus(Q, 'turnout').reason;
    Q.pl_media_investigation_why = pressInvestigationStatus(Q).reason;
    const addressees = polemicAddressees(Q);
    Q.pl_media_addressees = addressees.length ? addressees.map(id => government.ACTOR_PROFILES[id].name).join(L(' and ', ' i ')) : L('no one', 'brak');
  }

  function audienceView(Q, kind, topic) {
    for (const id of Object.keys(electorate.AUDIENCES)) Q['pl_aud_' + id + '_why'] = campaignStatus(Q, kind, topic, id).reason;
    // Z — 0.57: the groups where the programme of PPS strengthens a campaign (empty without a programme or for mobilisation).
    Q.pl_aud_programme = kind === 'turnout' ? '' : andList(programmeGroupNames(Q.S));
  }

  // ---- Results of policy for the cells: 5.4 ---------------------------------------------------------

  // Once per project: the trust entries kept by stage 4 (`pending_effects`, system trust) are applied to
  // their recipients, and the first full execution of a project PPS answers for gives the reward of 5.4:
  // trust +4 × share (unless the project has its own trust entry) and a one-off +1 pp × share.
  function settleRewards(Q, t) {
    const S = Q.S;
    if (!electorate.hasCells(S)) return;
    const parties = S.society.parties;
    for (const id of Object.keys(S.projects).sort()) {
      const project = S.projects[id];
      if (!project || !Array.isArray(project.pending_effects)) continue;
      for (const effect of project.pending_effects) {
        if (effect.system !== 'trust' || effect.stage !== 5 || effect.applied_at !== undefined) continue;
        const labels = effect.note === 'excluded cells' || effect.note === 'intelligentsia covered' ? [effect.note] : effect.beneficiaries;
        const filter = electorate.filterOfList(labels);
        if (filter) electorate.changeCells(S, filter, {trust_pps: effect.value});
        effect.applied_at = t;
      }
      const share = (project.responsibility && project.responsibility.pps) || 0;
      if (!(share > 0) || project.first_effect_time === null || project.first_effect_time === undefined || project.first_effect_time > t) continue;
      if (project.last_coverage !== null && project.last_coverage !== undefined && project.last_coverage < 1) continue;
      if (project.effects_applied.indexOf('reward:5.4') >= 0) continue;
      project.effects_applied.push('reward:5.4');
      const filter = electorate.filterOfList(project.beneficiaries);
      if (!filter) continue;
      if (!project.pending_effects.some(e => e.system === 'trust')) electorate.changeCells(S, filter, {trust_pps: 4 * share});
      for (const cell of S.society.cells.filter(filter)) electorate.gainForPps(cell, share, parties);
      S.history.reasons.push({t: t, kind: 'policy_reward', project_id: project.id, share: share});
    }
    electorate.writeClassMirrors(Q);
  }

  // A broken own promise of PPS (5.4, 9.2): trust −8 and −2 pp among its recipients, once per obligation.
  function settleBrokenPromises(Q) {
    const S = Q.S;
    if (!electorate.hasCells(S)) return;
    const done = S.actors.pps.applied;
    for (const id of Object.keys(S.agreements).sort()) {
      const agreement = S.agreements[id];
      for (const o of agreement.obligations || []) {
        if (o.status !== 'breached' || !government.ppsResponsible(S, agreement, o)) continue;
        const key = 'cells:broken:' + o.id;
        if (done.indexOf(key) >= 0) continue;
        done.push(key);
        const filter = electorate.filterOfList(o.beneficiaries);
        if (!filter) continue;
        electorate.changeCells(S, filter, {trust_pps: -8});
        for (const cell of S.society.cells.filter(filter)) electorate.lossForPps(cell, 2, S.society.parties);
        S.history.reasons.push({t: Q.time, kind: 'broken_promise_cells', obligation_id: o.id});
      }
    }
    electorate.writeClassMirrors(Q);
  }

  // Called by post_event after the agreements of the month (4.2 step 6).
  function afterAgreements(Q) {
    if (!partyReady(Q)) return;
    settleBrokenPromises(Q);
  }

  // ---- The PPS club: frozen seats of the factions and splinter clubs (10.2, M16) -------------------------

  function ppsClub(S) {
    return S.parliament.clubs.find(club => club.id === 'pps') || null;
  }

  // After each election, and at the opening, the PPS club is divided among the factions by largest remainders
  // of their strength that day, ties by ID; later only a real transfer changes it (Z — 0.27, M16).
  function allocateFactionSeats(seats, factions) {
    const rows = factionIds(factions).map(id => ({id: id, exact: seats * factions[id].strength / 100}));
    const out = {};
    let assigned = 0;
    for (const row of rows) { out[row.id] = Math.floor(row.exact); assigned += out[row.id]; }
    rows.sort((a, b) => (b.exact - Math.floor(b.exact)) - (a.exact - Math.floor(a.exact)) || (a.id < b.id ? -1 : 1));
    for (let i = 0; i < seats - assigned; i++) out[rows[i].id] += 1;
    return out;
  }

  function ensureFactionSeats(Q) {
    const S = Q.S, club = ppsClub(S);
    if (!club || club.faction_seats) return club;
    club.faction_seats = allocateFactionSeats(club.seats, factionsOf(S));
    club.faction_seats_at = Q.time;
    return club;
  }

  // MPs who leave with a group go to one technically named splinter club of that faction (no historical name);
  // it abstains in votes and joins no offer (P).
  function transferMPs(Q, factionId, count, reason, caseId) {
    const S = Q.S, club = ensureFactionSeats(Q);
    if (!club || !(count > 0)) return 0;
    const moving = Math.min(count, club.faction_seats[factionId], club.seats);
    if (!(moving > 0)) return 0;
    club.seats -= moving;
    club.faction_seats[factionId] -= moving;
    // Z — 2.09 (F4A): the peasants who leave PPS restore the club of PSL „Wyzwolenie”.
    if (factionId === 'chlopi') {
      let home = S.parliament.clubs.find(c => c.id === 'psl_wyzwolenie');
      if (!home) {
        home = {id: 'psl_wyzwolenie', electoral_party_id: 'psl_wyzwolenie', seats: 0, members_profile: 'party_default_v1', discipline: 1, issue_positions: {},
          government_commitment: null};
        S.parliament.clubs.push(home);
      }
      home.seats += moving;
      S.parliament.transfers.push({t: Q.time, from: 'pps', to: 'psl_wyzwolenie', seats: moving, reason: reason, case_id: caseId || null});
      return moving;
    }
    // Z — 1.52 (decision E1A of 3 XII 2026): once BBWR exists, the Piłsudczycy who leave form the club of PPS – dawna Frakcja Rewolucyjna, which
    // votes with the camp of Piłsudski (PL-PPS-SPLIT-1928: nine deputies in X 1928).
    // Z — 1.54: on the path L too, where the club stands outside the cabinet, with the arrested Piłsudski.
    const dfr = factionId === 'pilsudczycy' && ((Array.isArray(Q.parties) && Q.parties.indexOf('bbwr') >= 0) ||
      (rules.chapterNumber(S) === 2 && !!S.chapter_two && S.chapter_two.path === 'L'));
    // Z — 1.90 (the user's note of 13 XII 2026): the second splitters join the party of the first, so the club of the faction is used again.
    const existing = S.parliament.clubs.find(c => c.splinter_of === 'pps' && c.faction === factionId);
    const id = existing ? existing.id : dfr ? 'pps_dfr' : 'pps_split_' + factionId;
    let splinter = S.parliament.clubs.find(c => c.id === id);
    if (!splinter) {
      splinter = {id: id, electoral_party_id: 'pps', seats: 0, members_profile: 'splinter_v1', discipline: 1, issue_positions: {},
        government_commitment: null, splinter_of: 'pps', faction: factionId};
      S.parliament.clubs.push(splinter);
      if (dfr && S.cabinet && S.cabinet.sanacja && S.cabinet.supporter_ids.indexOf(id) < 0) S.cabinet.supporter_ids = S.cabinet.supporter_ids.concat([id]);
    }
    splinter.seats += moving;
    S.parliament.transfers.push({t: Q.time, from: 'pps', to: id, seats: moving, reason: reason, case_id: caseId || null});
    return moving;
  }

  // ---- A group leaves: the one account of a split and a purge (10.2, 10.9; M16) --------------------------

  // P manifests: the voters of a leaving Lewica go to the KPP (10.2), of the other factions to "Inne".
  const DEPARTURE_RECIPIENT = Object.freeze({lewica: 'kpp', centrum: 'other', pilsudczycy: 'other', zwiazkowcy: 'other', chlopi: 'psl_wyzwolenie'});

  function departurePreview(Q, factionId, share) {
    const S = Q.S, f = factionsOf(S)[factionId], club = ensureFactionSeats(Q);
    const removed = share * f.strength / 100;
    const national = electorate.votes(S).pps;
    return {share: share, removed_share: removed, members_after: S.party_orgs.apparatus.member_index * (1 - removed),
      pps_after: 100 * national * (1 - removed), pps_before: 100 * national, mps: club ? Math.round(share * club.faction_seats[factionId]) : 0,
      recipient: departureRecipient(Q, factionId)};
  }
  // Z — 1.51: once BBWR exists, the voters of departing Piłsudczycy go to it.
  function departureRecipient(Q, factionId) {
    return factionId === 'pilsudczycy' && Array.isArray(Q.parties) && Q.parties.indexOf('bbwr') >= 0 ? 'bbwr' : DEPARTURE_RECIPIENT[factionId];
  }

  function applyDeparture(Q, factionId, share, dissentDrop, kind, caseId) {
    const S = Q.S, factions = factionsOf(S), f = factions[factionId];
    const club = ensureFactionSeats(Q);
    const removed = share * f.strength / 100, departing = share * f.strength;
    const mps = club ? Math.round(share * club.faction_seats[factionId]) : 0;
    f.strength = f.strength * (1 - share);
    f.dissent = Math.max(0, f.dissent - dissentDrop);
    normalizeFactions(factions);
    S.party_orgs.apparatus.member_index = S.party_orgs.apparatus.member_index * (1 - removed);
    const to = departureRecipient(Q, factionId);
    // Z — 2.09 (F4A): the peasants take back to PSL „Wyzwolenie” the voters it brought, as many as the part of the faction that leaves.
    const security = globalThis.PolishSecurity;
    if (factionId === 'chlopi' && security && security.peasantsDepart) security.peasantsDepart(Q, departing);
    else for (const cell of S.society.cells) electorate.transfer(cell, 'pps', to, cell.propensity.pps * removed);
    const moved = transferMPs(Q, factionId, mps, kind, caseId);
    const manifest = {id: kind + '-' + factionId + '-t' + Q.time, case_id: caseId || null, kind: kind, faction: factionId, share: share,
      removed_share: removed, recipient: to, mps: moved, advisor_ids: []};
    (S.faction_cases.manifests = S.faction_cases.manifests || []).push(manifest);
    S.history.reasons.push({t: Q.time, kind: 'faction_departure', departure: kind, faction: factionId, removed_share: removed, mps: moved});
    electorate.writeClassMirrors(Q);
    writeMirrors(Q);
    return manifest;
  }

  // ---- Z — 1.90: the parties of the splitters and their return (the user's note of 13 XII 2026) -------------------------------
  // „Piłsudczycy opuszczali moją partię 5 razy”: a faction splits at most twice. The first split founds a party of its own, named after the
  // plans of the project (MECHANICS_MAP 10.2 and the Library: PPS-L, PPS – dawna Frakcja Rewolucyjna, Socjaldemokratyczna Partia Pracy); a
  // second split joins it. After the first split the discontent of the faction falls by 20, as before; after the second the faction is very
  // weak (70% of it leaves) and its discontent no longer counts. Three years after the first split, with good relations (60 or more), the party can return
  // to PPS on the card „Zjednoczenie”. The relation starts at 25 and moves every month: +1.5 while the cause of the split is gone, −1 while it
  // lasts (a split in a coup has no cause). Game values (P); the names before their historical dates are alternate history (PL-CARDS-1.90).
  const MAX_SPLITS = 2;
  const SPLIT_SHARES = Object.freeze([0.40, 0.70]);
  const SPLIT_DISSENT_DROP = 20, REUNION_DISSENT = 30;
  const SPLINTER_RELATION = Object.freeze({start: 25, gain: 1.5, loss: 1, reunion: 60, months: 36});
  const SPLINTER_PARTY = Object.freeze({
    lewica: Object.freeze({en: 'PPS-Left', pl: 'PPS-Lewica', gen: 'PPS-Lewicy', ins: 'PPS-Lewicą'}),
    centrum: Object.freeze({en: 'the Social Democratic Labour Party', pl: 'Socjaldemokratyczna Partia Pracy', gen: 'Socjaldemokratycznej Partii Pracy',
      ins: 'Socjaldemokratyczną Partią Pracy'}),
    pilsudczycy: Object.freeze({en: 'PPS – the former Revolutionary Faction', pl: 'PPS – dawna Frakcja Rewolucyjna', gen: 'PPS – dawnej Frakcji Rewolucyjnej',
      ins: 'PPS – dawną Frakcją Rewolucyjną'}),
    // Z — 1.98 (decision 3 of 17 XII 2026): the party of the trade unionists, a name of the game; the unionists of PPS never split historically.
    zwiazkowcy: Object.freeze({en: 'the Polish Labour Party', pl: 'Polska Partia Pracy', gen: 'Polskiej Partii Pracy', ins: 'Polską Partią Pracy'}),
    // Z — 2.09 (F4A): the peasants restore PSL „Wyzwolenie” (the party itself, not a club of splitters).
    chlopi: Object.freeze({en: 'PSL “Wyzwolenie”', pl: 'PSL „Wyzwolenie”', gen: 'PSL „Wyzwolenie”', ins: 'PSL „Wyzwolenie”'})});
  // Who in PPS dislikes the return of the splitters (+5) and who is glad when they stay apart (−3).
  const REUNION_RIVAL = Object.freeze({lewica: 'pilsudczycy', centrum: 'lewica', pilsudczycy: 'lewica', zwiazkowcy: 'lewica', chlopi: 'lewica'});
  const REUNION_RIVAL_DISSENT = 5, APART_RIVAL_CALM = 3;
  const REUNION_CONTENT_PL = Object.freeze({lewica: 'Lewica PPS jest z tego zadowolona.', centrum: 'Centrum PPS jest z tego zadowolone.',
    pilsudczycy: 'Piłsudczycy są z tego zadowoleni.', zwiazkowcy: 'Związkowcy są z tego zadowoleni.', chlopi: 'Chłopi z PPS są z tego zadowoleni.'});
  const splintersOf = S => (S.faction_cases.splinters = S.faction_cases.splinters || {});
  const splitCount = (S, factionId) => ((splintersOf(S)[factionId] || {}).splits || 0);
  function splinterPartyName(factionId, form) {
    const name = SPLINTER_PARTY[factionId];
    if (!name) return '';
    return L(name.en, name[form || 'pl']);
  }
  // The name of a club of the splitters in the Sejm (the hemicycle, the list of the clubs).
  function splinterClubName(S, clubId) {
    const club = S && S.parliament && S.parliament.clubs.find(c => c.id === clubId);
    const faction = club && club.faction ? club.faction : clubId === 'pps_dfr' ? 'pilsudczycy' : String(clubId).replace(/^pps_split_/, '');
    return SPLINTER_PARTY[faction] ? splinterPartyName(faction) : L('The splinter of PPS', 'Rozłamowcy z PPS');
  }

  // A split of a faction (the card of the faction, or the coup): 40% leaves the first time, 70% the second; null after two.
  function factionSplit(Q, factionId, kind, caseId, cause) {
    const S = Q.S, f = factionsOf(S)[factionId], records = splintersOf(S);
    // Z — 2.09 (F4A): the peasants leave PPS all together and restore PSL „Wyzwolenie”, with all their MPs; there is no party of splitters to
    // come back from, and the faction is gone.
    if (factionId === 'chlopi') {
      if (f.spent) return null;
      const out = applyDeparture(Q, 'chlopi', 1, f.dissent, kind, caseId);
      f.spent = true;
      f.dissent = 0;
      for (const r of f.reactions) r.closed = true;
      out.peasants_left = true;
      out.splinter_split = 1;
      writeMirrors(Q);
      return out;
    }
    const before = records[factionId] ? records[factionId].splits : 0;
    if (before >= MAX_SPLITS) return null;
    const share = SPLIT_SHARES[before], lost = f.strength * share;
    const drop = before === 0 ? SPLIT_DISSENT_DROP : f.dissent;
    const manifest = applyDeparture(Q, factionId, share, drop, kind, caseId);
    const record = records[factionId] || (records[factionId] = {faction: factionId, founded_at: Q.time, splits: 0, lost_strength: 0,
      relation: SPLINTER_RELATION.start, cause: cause ? copy(cause) : null, reunited_at: null, apart_at: null});
    record.splits += 1;
    record.lost_strength = round(record.lost_strength + lost, 4);
    if (before === 0 && cause) record.cause = copy(cause);
    if (record.splits >= MAX_SPLITS) {
      f.spent = true;
      f.dissent = 0;
      for (const r of f.reactions) r.closed = true;
    }
    manifest.splinter_party = factionId;
    manifest.splinter_split = record.splits;
    // Z — 1.98 (docs/POLISH_CHAPTER3_4_OUTLINE.md §3.5): the trade unionists take one branch with them, the one where PPS was strongest when they
    // first left; each split halves the reach of PPS there (P).
    if (factionId === 'zwiazkowcy' && S.unions) {
      if (!record.branch) record.branch = BRANCHES.reduce((best, b) => S.unions[b].reach > S.unions[best].reach ? b : best, BRANCHES[0]);
      const union = S.unions[record.branch], before = union.reach;
      union.reach = round(union.reach / 2, 4);
      manifest.branch = record.branch;
      manifest.branch_reach = [before, union.reach];
      S.history.reasons.push({t: Q.time, kind: 'unionists_branch', branch: record.branch, reach: union.reach});
    }
    writeMirrors(Q);
    return manifest;
  }
  // Z — 1.98: where the trade unionists take their branch (the sentence of a split and its preview).
  const BRANCH_WHERE = Object.freeze({industry: ['in industry', 'w przemyśle'], rail: ['on the railways', 'na kolei'],
    farm_labour: ['among the farm workers', 'wśród robotników rolnych']});
  function branchTakenText(manifest) {
    if (!manifest || !manifest.branch) return '';
    const w = BRANCH_WHERE[manifest.branch];
    return ' ' + L('They take part of the union ' + w[0] + ' with them: the reach of PPS there falls by half.',
      'Zabierają ze sobą część związku ' + w[1] + ': zasięg PPS spada tam o połowę.');
  }
  // The sentence of a split: the first founds the party, the second joins it.
  function splitText(Q, factionId, manifest, dissolved) {
    // Z — 2.09 (F4A): the peasants restore PSL „Wyzwolenie”.
    if (factionId === 'chlopi') {
      return L('The peasants leave PPS and restore PSL “Wyzwolenie”' + (dissolved ? '; its candidates will stand on its lists' : ', with ' + manifest.mps + (manifest.mps === 1 ? ' MP' : ' MPs')) +
        ', and part of our voters in the countryside go with them.',
        'Chłopi odchodzą z PPS i odtwarzają PSL „Wyzwolenie”' + (dissolved ? '; jego kandydaci wystartują z jego list' : '; do jego klubu przechodzi ' + mpsText(manifest.mps)) +
        ', a z nimi część naszych wyborców na wsi.');
    }
    const second = manifest.splinter_split >= 2, party = splinterPartyName(factionId);
    if (second) {
      return L('More of ' + FACTION_NAMES[factionId] + ' leave PPS and join ' + party + (dissolved ? '.' : ', with ' + manifest.mps + (manifest.mps === 1 ? ' MP.' : ' MPs.')) +
        ' What is left of the faction in PPS is weak, and its discontent no longer counts.',
        'Kolejni ' + FACTION_PEOPLE_PL[factionId] + ' odchodzą z PPS i przechodzą do ' + splinterPartyName(factionId, 'gen') +
        (dissolved ? '.' : '; z nimi ' + mpsText(manifest.mps) + '.') + ' To, co zostało z frakcji w PPS, jest słabe, a jej niezadowolenie już się nie liczy.') +
        branchTakenText(manifest);
    }
    return L('Part of ' + FACTION_NAMES[factionId] + ' leaves PPS and founds a new party, ' + party + (dissolved ? '; its candidates will stand on its lists.' :
      '; ' + manifest.mps + (manifest.mps === 1 ? ' MP forms' : ' MPs form') + ' its club.'),
      'Część ' + FACTION_GEN_PL[factionId] + ' odchodzi z PPS i zakłada nową partię: ' + party + (dissolved ? '; jej kandydaci wystartują z jej list.' :
      '; do jej klubu przechodzi ' + mpsText(manifest.mps) + '.')) + branchTakenText(manifest);
  }

  // Once a month: the relation with each party of the splitters.
  function settleSplinters(Q, t) {
    const S = Q.S, records = splintersOf(S);
    for (const id of Object.keys(records).sort()) {
      const r = records[id];
      if (r.reunited_at !== null) continue;
      const live = !!r.cause && reverseLive(Q, r.cause);
      r.relation = round(clip(r.relation + (live ? -SPLINTER_RELATION.loss : SPLINTER_RELATION.gain), 0, 100), 2);
    }
  }
  // The card „Zjednoczenie”: a party of the splitters three years old, with relations of 60 or more, not yet back.
  function reunionCandidate(Q) {
    const S = Q.S;
    if (!S || !partyReady(Q) || S.chapter.status === 'ended') return null;
    const records = splintersOf(S);
    return Object.keys(records).sort().map(id => records[id]).find(r => r.reunited_at === null &&
      Q.time - r.founded_at >= SPLINTER_RELATION.months && r.relation >= SPLINTER_RELATION.reunion &&
      (r.apart_at === null || r.apart_at === undefined || Q.time - r.apart_at >= 12)) || null;
  }
  function reunionAvailable(Q) {
    return !!reunionCandidate(Q);
  }
  function reunionView(Q) {
    const S = Q.S, r = reunionCandidate(Q);
    if (!r) return;
    const club = S.parliament.clubs.find(c => c.splinter_of === 'pps' && c.faction === r.faction);
    const seats = club ? club.seats : 0;
    Q.pl_reu_party = splinterPartyName(r.faction);
    Q.pl_reu_party_ins = splinterPartyName(r.faction, 'ins');
    Q.pl_reu_when = rules.monthYear(r.founded_at, 'gen');
    Q.pl_reu_rival = L(FACTION_NAMES[REUNION_RIVAL[r.faction]], FACTION_GEN_PL[REUNION_RIVAL[r.faction]]);
    Q.pl_reu_back = seats > 0 ? L(seats + (seats === 1 ? ' MP returns' : ' MPs return') + ' to our club, and ' + FACTION_NAMES[r.faction] + ' grow stronger in PPS.',
      'Do naszego klubu wraca ' + mpsText(seats) + ', a ' + FACTION_PEOPLE_PL[r.faction] + ' znów są silniejsi w PPS.') :
      L(FACTION_NAMES[r.faction] + ' grow stronger in PPS again.', FACTION_PEOPLE_PL_CAP[r.faction] + ' znów są silniejsi w PPS.');
  }
  function reunionChoose(Q, option) {
    syncMirrors(Q);
    const S = Q.S, r = reunionCandidate(Q), t = Q.time;
    if (!r) throw new Error('reunionChoose: no party of splitters can return now');
    const rival = REUNION_RIVAL[r.faction];
    S.history.actions.push({t: t, action_id: 'party.reunion.' + option, faction: r.faction, cost_t: 0});
    rules.startCardRest(Q);
    if (option === 'apart') {
      r.apart_at = t;
      government.factionReaction(Q, rival, {dissent: -Math.min(APART_RIVAL_CALM, factionsOf(S)[rival].dissent)}, {id: 'reunion_apart:' + r.faction + ':t' + t, kind: 'reunion', reverse: null});
      writeMirrors(Q);
      return result(Q, L('We stay apart from ' + splinterPartyName(r.faction) + '. ' + FACTION_NAMES[rival] + ' are content.',
        'Zostajemy osobno: ' + splinterPartyName(r.faction) + ' działa dalej na własną rękę. ' + REUNION_CONTENT_PL[rival]));
    }
    if (option !== 'unite') throw new Error('reunionChoose: unknown option ' + option);
    const f = factionsOf(S)[r.faction];
    const club = S.parliament.clubs.find(c => c.splinter_of === 'pps' && c.faction === r.faction), pps = ensureFactionSeats(Q);
    const seats = club ? club.seats : 0;
    if (club && seats > 0 && pps) {
      club.seats = 0;
      pps.seats += seats;
      pps.faction_seats[r.faction] = (pps.faction_seats[r.faction] || 0) + seats;
      S.parliament.transfers.push({t: t, from: club.id, to: 'pps', seats: seats, reason: 'reunion', case_id: null});
    }
    f.strength += r.lost_strength / 2;
    f.spent = false;
    f.dissent = Math.max(f.dissent, REUNION_DISSENT);
    normalizeFactions(factionsOf(S));
    r.reunited_at = t;
    government.factionReaction(Q, rival, {dissent: REUNION_RIVAL_DISSENT}, {id: 'reunion:' + r.faction + ':t' + t, kind: 'reunion', reverse: null});
    S.history.reasons.push({t: t, kind: 'reunion', faction: r.faction, seats: seats});
    writeMirrors(Q);
    return result(Q, L(capitalise(splinterPartyName(r.faction)) + ' returns to PPS.' + (seats > 0 ? ' ' + seats + (seats === 1 ? ' MP returns' : ' MPs return') + ' to our club.' : '') +
      ' ' + FACTION_NAMES[r.faction] + ' grow stronger again, but they come back discontented, and the discontent of ' + FACTION_NAMES[rival] + ' rises (+' + REUNION_RIVAL_DISSENT + ').',
      splinterPartyName(r.faction) + ' wraca do PPS.' + (seats > 0 ? ' Do naszego klubu wraca ' + mpsText(seats) + '.' : '') + ' ' + FACTION_PEOPLE_PL_CAP[r.faction] +
      ' znów są silniejsi, ale wracają niezadowoleni, a niezadowolenie ' + FACTION_GEN_PL[rival] + ' wzrasta (+' + REUNION_RIVAL_DISSENT + ').'));
  }

  // ---- Faction cases and the E3 card (10.2, decision 3A; card 9.10) ------------------------------------

  const casesOf = S => (S.faction_cases.list = S.faction_cases.list || []);
  const activeCase = (S, factionId) => casesOf(S).find(c => c.faction === factionId && (c.status === 'open' || c.status === 'postponed')) || null;

  // A reversible cause still describes the present situation (decision 3A).
  function reverseLive(Q, reverse) {
    const S = Q.S;
    if (!reverse) return false;
    if (reverse.kind === 'strategy') return S.actors.pps.strategy[reverse.field] === reverse.objection;
    if (reverse.kind === 'press_format') return S.party_orgs.press.format === 'popular';
    if (reverse.kind === 'leave_cabinet') {
      const cabinet = S.cabinet;
      return !!cabinet && cabinet.id === reverse.cabinet_id && cabinet.status === 'active' &&
        (cabinet.partner_ids.indexOf('pps') >= 0 || cabinet.supporter_ids.indexOf('pps') >= 0);
    }
    if (reverse.kind === 'kpp_agreement') return !!S.actors.communist_cooperation.active_agreement;
    // Z — 1.52: on the path of Sanacja the Piłsudczycy demand that PPS back the cabinet of the camp while it stands in opposition.
    // Z — 2.40 (after W2 A of 31 XII 2026): not under the government of the military, which PPS neither enters nor backs.
    if (reverse.kind === 'sanacja_support') return !!S.cabinet && !!S.cabinet.sanacja && S.cabinet.status === 'active' && S.cabinet.pps_mode === 'opposition' &&
      S.cabinet.imposed !== 'army_coup';
    // Z — 1.54 (decision 4A): on the path L the Piłsudczycy demand that PPS call for an amnesty for Piłsudski while he is under arrest.
    if (reverse.kind === 'pils_amnesty') return !!S.chapter_two && S.chapter_two.path === 'L' && S.chapter_two.pilsudski === 'house_arrest' && S.chapter_two.pils_fate !== 'amnesty';
    // Z — 1.56: on the path C the Piłsudczycy demand the joint list with the ZNR while the lists are open and it is still possible.
    if (reverse.kind === 'znr_list') return !!S.chapter_two && S.chapter_two.path === 'C' && !!globalThis.PolishSecurity &&
      globalThis.PolishSecurity.campListStatus(Q, 'znr_joint').available;
    return false;
  }

  // The concrete demand: to take back the live cause with the largest share of the faction's dissent.
  function factionDemand(Q, factionId) {
    const f = factionsOf(Q.S)[factionId];
    const sums = {};
    for (const r of f.reactions) {
      if (r.closed || !r.reverse || !reverseLive(Q, r.reverse)) continue;
      const key = JSON.stringify(r.reverse);
      if (!sums[key]) sums[key] = {reverse: r.reverse, amount: 0, first: r.t};
      sums[key].amount += r.amount;
    }
    const list = Object.keys(sums).map(k => sums[k]).sort((a, b) => b.amount - a.amount || a.first - b.first);
    return list.length ? list[0] : null;
  }

  // In Polish the demand is a noun phrase ('powrót do linii …'); the scenes and results put it after a colon.
  // Z — 0.79: the opening value of a line that no card offers has a name too ("uncommitted" was shown raw).
  const OPENING_LINE_NAMES = Object.freeze({uncommitted: ['no declared position', 'bez zajętego stanowiska']});
  function describeDemand(Q, demand) {
    const r = demand.reverse;
    if (r.kind === 'strategy') {
      const cardId = STANCE_ORDER.find(id => STANCES[id].field === r.field), card = cardId ? STANCES[cardId] : null;
      // Z — 1.60 (audit of chapter II): taking back the declaration on the Soviet state is said in words, not as the line „no declared
      // position” with the name of the card.
      if (cardId === 'ussr_position' && r.value === 'uncommitted') return L('withdraw the declaration on the Soviet state', 'wycofanie deklaracji w sprawie państwa sowieckiego');
      const opening = OPENING_LINE_NAMES[r.value];
      const value = card && card.values[r.value] ? L(card.values[r.value], stanceValue(cardId, r.value)) : opening ? L(opening[0], opening[1]) : r.value;
      return L('return to the line “' + value + '” (' + (card ? card.name : r.field) + ')',
        'powrót do linii „' + value + '” (' + (card ? stanceName(cardId) : r.field) + ')');
    }
    if (r.kind === 'press_format') return L('return the party press to the party journal', 'powrót prasy partyjnej do pisma partyjnego');
    if (r.kind === 'leave_cabinet') return L('end PPS’s participation in, or support for, the present cabinet',
      'zakończenie udziału PPS w obecnym gabinecie albo poparcia dla niego');
    if (r.kind === 'kpp_agreement') return L('end the agreement with the KPP', 'zerwanie porozumienia z KPP');
    if (r.kind === 'sanacja_support') return L('back the cabinet of the camp of Piłsudski', 'poparcie rządu sanacji');
    if (r.kind === 'pils_amnesty') return L('a call of PPS for an amnesty for Piłsudski', 'wezwanie PPS do amnestii dla Piłsudskiego');
    if (r.kind === 'znr_list') return L('a joint list with the Union for the Repair of the Republic', 'wspólna lista ze Związkiem Naprawy Rzeczypospolitej');
    return L('change the line', 'zmiana linii');
  }
  const mpsText = n => L(n + (n === 1 ? ' MP' : ' MPs'), n + ' ' + rules.plural(n, 'poseł', 'posłów', 'posłów'));
  // Z — 1.64 (decision 8A of 5 XII 2026): on the card Unity and Leadership the demand of a faction is a plain clause that ends the
  // sentence "they want PPS to …" / „chcą, żeby PPS …”, without the names of the lines and of the cards.
  const DEMAND_WISH = Object.freeze({
    direction: {parliamentary_socialism: ['put its trust in the work of the Sejm and in reforms again', 'znów stawiała na pracę w Sejmie i reformy'],
      class_independence: ['again seek no coalition with the bourgeois parties', 'znów nie szukała koalicji z partiami burżuazyjnymi'],
      workers_gains: ['defend the workers’ gains together with the trade unions again', 'znów broniła zdobyczy robotniczych razem ze związkami zawodowymi'],
      democratic_movement: ['build a broad democratic movement again', 'znów budowała szeroki ruch demokratyczny']},
    main_opponent: {nationalist_right: ['treat the national right as its main opponent again', 'znów uważała prawicę narodową za głównego przeciwnika'],
      communists: ['treat the communists as its main opponent again', 'znów uważała komunistów za głównego przeciwnika'],
      capital_land: ['treat the defenders of capital and of the great estates as its main opponent again', 'znów uważała obrońców kapitału i wielkiej własności ziemskiej za głównego przeciwnika'],
      unconstitutional_force: ['treat anyone who uses force against the constitution as its main opponent again', 'znów uważała za głównego przeciwnika każdego, kto sięga po przemoc przeciw konstytucji']},
    pils_influence: {support: ['openly stand by Piłsudski again', 'znów otwarcie stała przy Piłsudskim'],
      conditional: ['work with Piłsudski again, though on terms of its own', 'znów współpracowała z Piłsudskim, choć na własnych warunkach'],
      oppose_military_interference: ['oppose again the interference of the army in politics', 'znów sprzeciwiała się mieszaniu się wojska do polityki']},
    form_of_power: {parliamentarism: ['defend the parliamentary system again', 'znów broniła ustroju parlamentarnego'],
      strong_presidency: ['call again for a stronger power of the President', 'znów domagała się silniejszej władzy prezydenta'],
      workers_councils: ['call again for the power of workers’ councils', 'znów domagała się władzy rad robotniczych']},
    electoral_base: {workers: ['be above all a party of the workers again', 'znów była przede wszystkim partią robotników'],
      workers_peasants: ['be a party of the workers and the peasants again', 'znów była partią robotników i chłopów'],
      broad_democratic: ['be a broad democratic party again', 'znów była szeroką partią demokratyczną'],
      allied_reach: ['keep a profile of its own again and reach further through its allies', 'znów zachowała własny profil i szukała poparcia przez sojuszników']},
    slavic_autonomy: {federation: ['support a federation for the lands of the Slavic minorities again', 'znów popierała federację dla ziem mniejszości słowiańskich'],
      regional_autonomy: ['support the autonomy of the voivodeships of the Slavic minorities again', 'znów popierała autonomię województw, w których żyją mniejszości słowiańskie'],
      cultural_rights: ['defend again the freedom of the language, schools and organisations of the minorities, without autonomy', 'znów broniła swobody języka, szkół i organizacji mniejszości, ale bez autonomii'],
      polonisation: ['support the polonisation of the Slavic minorities again', 'znów popierała polonizację mniejszości słowiańskich']},
    jewish_cooperation: {broad: ['cooperate broadly with the Jewish organisations again', 'znów szeroko współpracowała z organizacjami żydowskimi'],
      labour_only: ['cooperate again only with the Jewish workers’ organisations', 'znów współpracowała tylko z żydowskimi organizacjami robotniczymi'],
      none: ['stop cooperating with the Jewish organisations again', 'znów nie współpracowała z organizacjami żydowskimi']},
    ussr_position: {sympathetic: ['show solidarity with the Soviet state again', 'znów okazywała solidarność z państwem sowieckim'],
      independent: ['keep its independence of the Soviet model again', 'znów zachowała niezależność od wzoru sowieckiego'],
      critical: ['condemn the Soviet authoritarianism again', 'znów potępiała sowiecki autorytaryzm'],
      uncommitted: ['withdraw its declaration on the Soviet state', 'wycofała swoją deklarację w sprawie państwa sowieckiego']},
  });
  const DEMAND_TOPIC = Object.freeze({direction: ['on the direction of the party', 'w sprawie kierunku partii'],
    main_opponent: ['on the main opponent', 'w sprawie głównego przeciwnika'], pils_influence: ['towards Piłsudski', 'wobec Piłsudskiego'],
    form_of_power: ['on the system of power', 'w sprawie ustroju'], electoral_base: ['on the character of the party', 'w sprawie charakteru partii'],
    slavic_autonomy: ['on the autonomy of the Slavic minorities', 'w sprawie autonomii mniejszości słowiańskich'],
    jewish_cooperation: ['on the cooperation with the Jewish organisations', 'w sprawie współpracy z organizacjami żydowskimi'],
    ussr_position: ['towards the Soviet state', 'wobec państwa sowieckiego']});
  function demandWish(Q, demand) {
    const r = demand.reverse;
    if (r.kind === 'strategy') {
      const cardId = STANCE_ORDER.find(id => STANCES[id].field === r.field);
      const wish = cardId && DEMAND_WISH[cardId] && DEMAND_WISH[cardId][r.value];
      if (wish) return L(wish[0], wish[1]);
      if (r.value === 'uncommitted' && cardId && DEMAND_TOPIC[cardId]) return L('withdraw its position ' + DEMAND_TOPIC[cardId][0], 'wycofała się ze stanowiska ' + DEMAND_TOPIC[cardId][1]);
      return L('change its line', 'zmieniła linię');
    }
    if (r.kind === 'press_format') return L('publish its press as a party journal again', 'znów wydawała swoją prasę jako pismo partyjne');
    if (r.kind === 'leave_cabinet') return L('leave the present cabinet or stop supporting it', 'wyszła z obecnego rządu albo przestała go popierać');
    if (r.kind === 'kpp_agreement') return L('break its agreement with the KPP', 'zerwała porozumienie z KPP');
    if (r.kind === 'sanacja_support') return L('back the cabinet of the camp of Piłsudski', 'poparła rząd sanacji');
    if (r.kind === 'pils_amnesty') return L('call for an amnesty for Piłsudski', 'wezwała do amnestii dla Piłsudskiego');
    if (r.kind === 'znr_list') return L('go to the elections on a joint list with the Union for the Repair of the Republic', 'poszła do wyborów na wspólnej liście ze Związkiem Naprawy Rzeczypospolitej');
    return L('change its line', 'zmieniła linię');
  }

  // Once a month (and when the queue looks for an event): a faction with dissent of 60 or more and a concrete
  // demand gets one case; a postponed case returns after its three months; a case whose cause is gone lapses.
  function updateFactionCases(Q, t) {
    const S = Q.S, cases = casesOf(S);
    for (const id of factionIds(factionsOf(S))) {
      const f = factionsOf(S)[id], current = activeCase(S, id);
      if (current) {
        // Z — 1.95 (the user's note „To się znowu wydarzyło 3 razy” of 14 XII 2026): after two splits (also through the coup) the open case
        // of the faction lapses, so the card of the split does not come again.
        if (f.spent || splitCount(S, id) >= MAX_SPLITS) { current.status = 'lapsed'; current.resolved_at = t; continue; }
        if (!reverseLive(Q, current.demand.reverse)) { current.status = 'lapsed'; current.resolved_at = t; continue; }
        if (current.status === 'postponed' && t >= current.postponed_until) current.status = 'open';
        continue;
      }
      if (f.dissent < 60 || f.spent || splitCount(S, id) >= MAX_SPLITS) continue;
      const demand = factionDemand(Q, id);
      // Z — 2.43 (2A): no third threat of a faction in the same chapter.
      if (!demand || demandsMade(S, id) >= DEMAND.per_chapter) continue;
      S.faction_cases.seq = (S.faction_cases.seq || 0) + 1;
      cases.push({chapter: rules.chapterNumber(S), id: 'case-' + S.faction_cases.seq + '-' + id + '-t' + t, faction: id, status: 'open', demand: copy(demand), opened_at: t,
        postponed_until: null, postponed_once: false, resolved_at: null, resolution: null});
    }
  }

  // E3 is due for an open case of a faction still at 60 or more (10.2); its instance key is the case ID.
  function factionSplitDue(Q) {
    if (!partyReady(Q) || Q.S.chapter.status === 'ended') return false;
    const S = Q.S;
    updateFactionCases(Q, Q.time);
    const due = casesOf(S).find(c => c.status === 'open' && factionsOf(S)[c.faction].dissent >= 60 && !factionsOf(S)[c.faction].spent &&
      splitCount(S, c.faction) < MAX_SPLITS) || null;
    S.faction_cases.due_case_id = due ? due.id : null;
    return !!due;
  }

  function dueCase(S) {
    return casesOf(S).find(c => c.id === S.faction_cases.due_case_id) || null;
  }

  function executeReverse(Q, reverse) {
    const S = Q.S;
    if (reverse.kind === 'strategy') {
      const previous = S.actors.pps.strategy[reverse.field];
      S.actors.pps.strategy[reverse.field] = reverse.value;
      S.actors.pps.strategy_history.push({t: Q.time, field: reverse.field, from: previous, to: reverse.value, by: 'faction_demand'});
      rules.profileAnnounce(S, reverse.field, reverse.value);
      writeProgramme(S);
    } else if (reverse.kind === 'press_format') {
      S.party_orgs.press.format = 'party_journal';
    } else if (reverse.kind === 'leave_cabinet') {
      // Z — 1.52: the cabinet of the camp of Piłsudski answers to no motion of the Sejm; PPS simply goes into opposition.
      if (S.cabinet && S.cabinet.sanacja) {
        S.cabinet.pps_mode = 'opposition';
        S.cabinet.partner_ids = S.cabinet.partner_ids.filter(id => id !== 'pps');
        S.cabinet.supporter_ids = S.cabinet.supporter_ids.filter(id => id !== 'pps');
        for (const key of Object.keys(S.cabinet.portfolios)) if (S.cabinet.portfolios[key] === 'pps') S.cabinet.portfolios[key] = 'expert';
      } else government.leaveCabinet(Q, 'pps', 'faction_demand');
      government.writeGovernmentMirrors(Q);
    } else if (reverse.kind === 'kpp_agreement') {
      S.actors.communist_cooperation.active_agreement = null;
    } else if (reverse.kind === 'pils_amnesty' && S.chapter_two) {
      S.chapter_two.pils_fate = 'amnesty';
      S.chapter_two.pils_fate_by = 'faction_demand';
      S.history.reasons.push({t: Q.time, kind: 'pils_fate', choice: 'amnesty', by: 'faction_demand'});
    } else if (reverse.kind === 'znr_list' && globalThis.PolishSecurity) {
      globalThis.PolishSecurity.campListChoose(Q, 'znr_joint');
    } else if (reverse.kind === 'sanacja_support' && S.cabinet) {
      S.cabinet.pps_mode = 'external_support';
      if (S.cabinet.supporter_ids.indexOf('pps') < 0) S.cabinet.supporter_ids = S.cabinet.supporter_ids.concat(['pps']);
      government.writeGovernmentMirrors(Q);
    }
  }

  function closeReactions(S, factionId, reverse) {
    const key = JSON.stringify(reverse);
    for (const r of factionsOf(S)[factionId].reactions) if (r.reverse && JSON.stringify(r.reverse) === key) r.closed = true;
  }

  // Z — 2.43 (point 4 of stage 3; the user's 2A of 1 I 2027): a demand met calms the faction for good — its discontent falls to 30 (by 5 until
  // 2.42) — and angers the opposite one (+8). Each faction threatens at most twice in a chapter; its discontent then only weakens our campaigns.
  const DEMAND = Object.freeze({calm: 30, least: 5, rival: 8, per_chapter: 2});
  const DEMAND_RIVAL = Object.freeze({lewica: 'centrum', centrum: 'lewica', pilsudczycy: 'lewica', zwiazkowcy: 'pilsudczycy', chlopi: 'centrum'});
  function demandEffects(S, factionId) {
    const f = factionsOf(S), rival = f[DEMAND_RIVAL[factionId]];
    return {own: -Math.round(Math.max(DEMAND.least, f[factionId].dissent - DEMAND.calm)), rival: rival && !rival.spent ? DEMAND_RIVAL[factionId] : null, rise: DEMAND.rival};
  }
  const demandsMade = (S, id) => casesOf(S).filter(c => c.faction === id && c.chapter === rules.chapterNumber(S) && c.status !== 'lapsed').length;
  // Our stance towards the cabinet after the demand: leaving it or backing it again counts as a change of course (government.courseChange).
  const demandCourse = reverse => (reverse.kind === 'leave_cabinet' ? 'opposition' : reverse.kind === 'sanacja_support' ? 'external_support' : null);

  // Accept the demand and keep unity: the change is carried out, the faction's discontent falls to 30, the case closed.
  function factionSplitAccept(Q) {
    syncMirrors(Q);
    const S = Q.S, c = dueCase(S);
    if (!c) throw new Error('factionSplitAccept: no case');
    S.history.actions.push({t: Q.time, action_id: 'party.faction_split.accept', case_id: c.id, cost_t: 0});
    // Z — 1.60 (audit of chapter II): leaving the cabinet is said as what happens, not as the demand.
    const leaving = c.demand.reverse.kind === 'leave_cabinet', member = !!S.cabinet && S.cabinet.partner_ids.indexOf('pps') >= 0;
    const met = leaving ? (member ? L('PPS leaves the cabinet and goes into opposition.', 'PPS wychodzi z rządu i przechodzi do opozycji.') :
      L('PPS stops backing the cabinet and goes into opposition.', 'PPS przestaje popierać rząd i przechodzi do opozycji.')) : null;
    const E = demandEffects(S, c.faction), to = demandCourse(c.demand.reverse), line = to ? government.courseLine(Q, to) : '';
    if (to) government.courseChange(Q, to, 'demand', true);
    executeReverse(Q, c.demand.reverse);
    closeReactions(S, c.faction, c.demand.reverse);
    government.factionReaction(Q, c.faction, {dissent: E.own}, {id: 'e3:' + c.id + ':accepted', kind: 'demand_met', reverse: null});
    if (E.rival) government.factionReaction(Q, E.rival, {dissent: E.rise}, {id: 'e3:' + c.id + ':rival', kind: 'demand_met', reverse: null});
    c.status = 'accepted'; c.resolution = 'accepted'; c.resolved_at = Q.time;
    writeMirrors(Q);
    return result(Q, L(FACTION_NAMES[c.faction] + ' stays: PPS will ' + describeDemand(Q, c.demand) + '. The faction calms down (' + signedNum(E.own) + ')' + (E.rival ? ', but the discontent of ' + FACTION_NAMES[E.rival] + ' rises (' + signedNum(E.rise) + ')' : '') + '.' + (line ? ' ' + line : ''),
      (PLURAL_FACTIONS.indexOf(c.faction) >= 0 ? FACTION_PEOPLE_PL_CAP[c.faction] + ' zostają' : FACTION_NAMES[c.faction] + ' zostaje') + ' w partii. ' + (met || 'PPS spełnia żądanie: ' + describeDemand(Q, c.demand) + '.') + ' Frakcja się uspokaja (' + signedNum(E.own) + ')' + (E.rival ? ', ale niezadowolenie ' + FACTION_GEN_PL[E.rival] + ' wzrasta (' + signedNum(E.rise) + ')' : '') + '.' + (line ? ' ' + line : '')));
  }

  // Keep the line and accept the split: 40% of the faction's base leaves (M16), with its voters and MPs.
  function factionSplitRefuse(Q) {
    syncMirrors(Q);
    const S = Q.S, c = dueCase(S);
    if (!c) throw new Error('factionSplitRefuse: no case');
    S.history.actions.push({t: Q.time, action_id: 'party.faction_split.refuse', case_id: c.id, cost_t: 0});
    closeReactions(S, c.faction, c.demand.reverse);
    // Z — 1.90 (the user's note of 13 XII 2026): the first split founds a party of the faction, the second joins it (factionSplit).
    const manifest = factionSplit(Q, c.faction, 'split', c.id, c.demand.reverse);
    // Z — 1.95: a faction that has split twice cannot split again; the case lapses with a sentence of its own instead of an error.
    if (!manifest) {
      c.status = 'lapsed'; c.resolution = 'lapsed'; c.resolved_at = Q.time;
      writeMirrors(Q);
      return result(Q, L('Nobody else leaves: what is left of ' + FACTION_NAMES[c.faction] + ' in PPS is too weak. PPS keeps its line.',
        'Nikt więcej nie odchodzi: to, co zostało z frakcji w PPS, jest zbyt słabe. PPS utrzymuje swoją linię.'));
    }
    c.status = 'split'; c.resolution = 'split'; c.resolved_at = Q.time; c.manifest_id = manifest.id;
    // Z — 1.60 (audit of chapter II): in a dissolved Sejm there is no club to go to; the people who leave stand on other lists.
    return result(Q, splitText(Q, c.faction, manifest, sejmDissolved(S)) + ' ' + L('PPS keeps its line.', 'PPS utrzymuje swoją linię.'));
  }

  function factionSplitView(Q) {
    const S = Q.S, c = dueCase(S);
    if (!c) return;
    const preview = departurePreview(Q, c.faction, SPLIT_SHARES[Math.min(splitCount(S, c.faction), MAX_SPLITS - 1)]);
    Q.pl_e3_faction = FACTION_NAMES[c.faction];
    // Z — 1.60 (audit of chapter II): the Polish text declines the name of the faction („Część piłsudczyków”, „W Lewicy PPS grozi rozłam”).
    Q.pl_e3_faction_gen = L(FACTION_NAMES[c.faction], FACTION_GEN_PL[c.faction]);
    Q.pl_e3_among = L(FACTION_NAMES[c.faction], FACTION_AMONG_PL[c.faction]);
    Q.pl_e3_dissent = fmt(factionsOf(S)[c.faction].dissent);
    Q.pl_e3_demand = describeDemand(Q, c.demand);
    // Z — 2.43: what the accepted demand does to the faction, to the opposite one and, after an earlier change of course, to our credibility.
    const E = demandEffects(S, c.faction), to = demandCourse(c.demand.reverse), line = to ? government.courseLine(Q, to) : '';
    Q.pl_e3_accept_line = L('Cost: ' + rules.units(0) + '. We make the change at once and the faction calms down (' + signedNum(E.own) + ')' + (E.rival ? ', but the discontent of ' + FACTION_NAMES[E.rival] + ' rises (' + signedNum(E.rise) + ')' : '') + '.',
      'Koszt: ' + rules.units(0, 'resources', 'nom') + '. Wprowadzamy zmianę od razu i frakcja się uspokaja (' + signedNum(E.own) + ')' + (E.rival ? ', ale niezadowolenie ' + FACTION_GEN_PL[E.rival] + ' wzrasta (' + signedNum(E.rise) + ')' : '') + '.') + (line ? ' ' + line : '');
    // Z — 1.04 (decision 3A of the event audit): what the split means, in words; one number, the deputies.
    // Z — 1.90 (the user's note of 13 XII 2026): the first split founds the party of the faction, the second joins it.
    const second = splitCount(S, c.faction) >= 1, party = splinterPartyName(c.faction), partyGen = splinterPartyName(c.faction, 'gen');
    const voters = L(preview.recipient === 'kpp' ? 'the KPP' : preview.recipient === 'bbwr' ? 'the camp of Piłsudski' : 'other lists',
      preview.recipient === 'kpp' ? 'KPP' : preview.recipient === 'bbwr' ? 'sanacji' : 'innych list');
    const where = second ? L('more of the faction leave for ' + party, 'kolejni ' + FACTION_PEOPLE_PL[c.faction] + ' odejdą do ' + partyGen) :
      L('part of the faction leaves and founds a new party, ' + party, 'część frakcji odejdzie i założy nową partię: ' + party);
    Q.pl_e3_preview = (sejmDissolved(S) ?
      where + L('; its candidates stand on its lists, and its voters go to ', '; jej kandydaci wystartują z jej list, a wyborcy przejdą do ') + voters + '.' :
      where + L('; ' + preview.mps + (preview.mps === 1 ? ' deputy goes' : ' deputies go') + ' to its club, and its voters go to ',
        '; do jej klubu przejdzie ' + mpsText(preview.mps) + ', a wyborcy do ') + voters + '.') +
      (second ? L(' After this second split the faction will be weak in PPS and its discontent will no longer count.',
        ' Po tym drugim rozłamie frakcja będzie w PPS słaba, a jej niezadowolenie przestanie się liczyć.') : '') +
      (c.faction === 'zwiazkowcy' ? L(' The trade unionists will also take part of one union with them, and the reach of PPS there will fall by half.',
        ' Związkowcy zabiorą też część jednego związku, a zasięg PPS spadnie w nim o połowę.') : '');
    // Z — 2.09 (F4A): the peasants leave all together and restore PSL „Wyzwolenie”.
    if (c.faction === 'chlopi') {
      const mps = club => (club && club.faction_seats ? club.faction_seats.chlopi || 0 : 0);
      const n = mps(ensureFactionSeats(Q));
      Q.pl_e3_preview = sejmDissolved(S) ?
        L('the peasants will leave PPS and restore PSL “Wyzwolenie”; its candidates will stand on its lists, and part of our voters in the countryside will go with them.',
          'chłopi odejdą z PPS i odtworzą PSL „Wyzwolenie”; jego kandydaci wystartują z jego list, a z nimi odejdzie część naszych wyborców na wsi.') :
        L('the peasants will leave PPS and restore PSL “Wyzwolenie”; ' + n + (n === 1 ? ' deputy goes' : ' deputies go') + ' to its club, and part of our voters in the countryside go with them.',
          'chłopi odejdą z PPS i odtworzą PSL „Wyzwolenie”; do jego klubu przejdzie ' + mpsText(n) + ', a z nimi część naszych wyborców na wsi.');
    }
  }

  // ---- The unity card (10.5, 10.9; cards 6.3–6.4) ---------------------------------------------------------

  // Z — 1.61 (decision 2A of 5 XII 2026): the card comes only when a faction is discontented (dissent of 30 or more); the common line on
  // the communists left it, and the acceptance of the cooperation inside PPS grows with the work „Cooperation with the communists”.
  function unityAvailable(Q) {
    if (!partyReady(Q) || Q.S.chapter.status === 'ended') return false;
    const f = factionsOf(Q.S);
    return factionIds(f).some(id => f[id].dissent >= 30);
  }

  // Z — 1.67 (decision 10a A of 5 XII 2026): a concession costs no resources and waits four months, like the card itself; the option
  // „Persuade … to wait” left the card (a case postponed in an old save still waits until its date); „Stand firm” refuses the
  // demand (the faction +5, the other factions −3 each), and „Do not react” leaves the card without using the month's decision.
  const UNITY_CONCESSION_WAIT = 4;
  const UNITY_FIRM_DISSENT = 5;
  const UNITY_FIRM_OTHERS = -3;
  const UNITY_PERSUADE_COST = 1;
  function unityStatus(Q, option, factionId) {
    const S = Q.S, f = factionsOf(S);
    if (option === 'silent') return OK;
    if (option === 'postpone') return no(L('The option to postpone a case was withdrawn in 1.67.', 'Odraczanie sprawy frakcji nie jest już możliwe.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    if (option === 'concession') {
      if (f[factionId].dissent < 30) return no(L('A concession is for a faction with dissent of 30 or more.', 'Ustępstwo ma sens tylko wobec wyraźnie niezadowolonej frakcji.'));
      const wait = waitReason(Q, 'party.faction_conference.' + factionId);
      return wait ? no(wait) : OK;
    }
    if (option === 'firm') {
      return f[factionId].dissent >= 30 ? OK : no(L('There is nothing to refuse: the faction is not discontented.', 'Nie ma czego odrzucać: frakcja nie jest niezadowolona.'));
    }
    if (option === 'persuade') {
      if (f[factionId].dissent < 30) return no(L('Persuasion is for a faction with dissent of 30 or more.', 'Przekonywanie ma sens tylko wobec wyraźnie niezadowolonej frakcji.'));
      const wait = waitReason(Q, 'party.faction_conference.' + factionId);
      if (wait) return no(wait);
      return S.party_orgs.cash + 1e-9 >= UNITY_PERSUADE_COST ? OK : no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
    }
    if (option === 'expel') {
      if (!(f[factionId].strength > 0)) return no(L('The faction has no strength.', 'Frakcja nie ma siły.'));
      const gate = Math.max(30, 100 * partyDissent(S));
      if (f[factionId].dissent < gate) return no(L('Needs dissent of ' + fmt(gate) + ' or more in this faction.',
        'Wymaga sprzeciwu co najmniej ' + fmt(gate) + ' w tej frakcji.'));
      const wait = waitReason(Q, 'party.faction_expulsion');
      if (wait) return no(wait);
      return S.party_orgs.cash + 1e-9 >= 1 ? OK : no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
    }
    return no(L('Unknown option.', 'Nieznana opcja.'));
  }

  function unityChoose(Q, option, factionId) {
    syncMirrors(Q);
    const status = unityStatus(Q, option, factionId);
    if (!status.available) throw new Error('unityChoose: ' + status.reason);
    const S = Q.S, t = Q.time;
    if (option === 'silent') {
      // Z — 1.74 (the user's note of 10 XII 2026): the effects of the old „Idź w zaparte” for every discontented faction, without the month.
      const troubled = unityTroubled(Q), demand = troubled.some(id => hasDemand(Q, id));
      S.history.actions.push({t: t, action_id: 'party.unity.silent', cost_t: 0, factions: troubled.slice()});
      for (const id of troubled) {
        government.factionReaction(Q, id, {dissent: UNITY_FIRM_DISSENT}, {id: 'party.unity.silent:' + id + ':t' + t, kind: 'refusal', reverse: null});
      }
      for (const other of factionIds(factionsOf(S)).filter(id => troubled.indexOf(id) < 0)) {
        government.factionReaction(Q, other, {dissent: UNITY_FIRM_OTHERS}, {id: 'party.unity.silent:rally:' + other + ':t' + t, kind: 'rally', reverse: null});
      }
      rules.skipCard(Q);
      writeMirrors(Q);
      const names = troubled.map(id => L(FACTION_NAMES[id], FACTION_GEN_PL[id]));
      const list = names.length > 1 ? names.slice(0, -1).join(', ') + L(' and ', ' i ') + names[names.length - 1] : names.join('');
      const calm = factionIds(factionsOf(S)).length - troubled.length;
      return result(Q, (demand ? L('The leadership refuses the demands of ' + list + '. ', 'Kierownictwo odrzuca żądania ' + list + '. ') :
        L('The leadership does not react to the discontent of ' + list + '. ', 'Kierownictwo nie reaguje na niezadowolenie ' + list + '. ')) +
        (troubled.length > 1 ? L('These factions are more discontented', 'Te frakcje są bardziej niezadowolone') : L('The faction is more discontented', 'Frakcja jest bardziej niezadowolona')) +
        (!calm ? '.' : calm > 1 ? L(', but the other factions stand behind the leadership.', ', ale pozostałe frakcje stają za kierownictwem.') :
          L(', but the other faction stands behind the leadership.', ', ale pozostała frakcja staje za kierownictwem.')));
    }
    if (option === 'persuade') {
      // Z — 1.74 (decision 2A): the leadership talks the faction round for 1 resource; the same calm and wait as a concession.
      rules.commitMainAction(Q, 'party.faction_persuade', {faction: factionId, resource_cost: {R: UNITY_PERSUADE_COST}});
      S.party_orgs.cash = Math.max(0, S.party_orgs.cash - UNITY_PERSUADE_COST);
      S.cooldowns['party.faction_conference.' + factionId] = t + UNITY_CONCESSION_WAIT;
      government.factionReaction(Q, factionId, {dissent: -8}, {id: 'party.faction_persuade:' + factionId + ':t' + t, kind: 'persuasion', reverse: null});
      writeMirrors(Q);
      return result(Q, L('The leadership talks with the activists of ' + FACTION_NAMES[factionId] + ' and persuades them; the faction calms down.',
        'Kierownictwo rozmawia z działaczami ' + FACTION_GEN_PL[factionId] + ' i przekonuje ich; frakcja się uspokaja.'));
    }
    if (option === 'concession') {
      rules.commitMainAction(Q, 'party.faction_conference', {faction: factionId});
      S.cooldowns['party.faction_conference.' + factionId] = t + UNITY_CONCESSION_WAIT;
      government.factionReaction(Q, factionId, {dissent: -8}, {id: 'party.faction_conference:' + factionId + ':t' + t, kind: 'concession', reverse: null});
      writeMirrors(Q);
      return result(Q, L('PPS makes a concession to ' + FACTION_NAMES[factionId] + ', and the faction calms down.',
        'PPS idzie na ustępstwo wobec ' + FACTION_GEN_PL[factionId] + ' i frakcja się uspokaja.'));
    }
    if (option === 'firm') {
      rules.commitMainAction(Q, 'party.unity.firm', {faction: factionId});
      government.factionReaction(Q, factionId, {dissent: UNITY_FIRM_DISSENT}, {id: 'party.unity.firm:' + factionId + ':t' + t, kind: 'refusal', reverse: null});
      for (const other of factionIds(factionsOf(S)).filter(id => id !== factionId)) {
        government.factionReaction(Q, other, {dissent: UNITY_FIRM_OTHERS}, {id: 'party.unity.firm:' + factionId + ':t' + t + ':' + other, kind: 'rally', reverse: null});
      }
      writeMirrors(Q);
      return result(Q, L('The leadership refuses the demand of ' + FACTION_NAMES[factionId] + '. The faction is more discontented, but the other factions stand behind the leadership.',
        'Kierownictwo odrzuca żądanie ' + FACTION_GEN_PL[factionId] + '. Frakcja jest bardziej niezadowolona, ale pozostałe frakcje stają za kierownictwem.'));
    }
    // A purge (10.9): 25% of the faction's base, dissent −15, a shared cooldown of 12 months.
    rules.commitMainAction(Q, 'party.faction_expulsion', {faction: factionId, resource_cost: {R: 1}});
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - 1);
    S.cooldowns['party.faction_expulsion'] = t + 12;
    const current = activeCase(S, factionId);
    const manifest = applyDeparture(Q, factionId, 0.25, 15, 'expulsion', current ? current.id : null);
    if (current) { current.status = 'closed'; current.resolution = 'expulsion'; current.resolved_at = t; current.manifest_id = manifest.id; }
    // Z — 2.09 (F4A): the expelled peasants restore PSL „Wyzwolenie”.
    const restored = factionId === 'chlopi' ? L(' They restore PSL “Wyzwolenie”.', ' Odtwarzają PSL „Wyzwolenie”.') : '';
    return result(Q, L('PPS expels part of ' + FACTION_NAMES[factionId] + ': ' + fmt(100 * manifest.removed_share) + '% of the party’s base, ' +
      manifest.mps + (manifest.mps === 1 ? ' MP' : ' MPs') + ' leave the club.',
      'PPS usuwa z partii część ' + FACTION_GEN_PL[factionId] + ' razem z ich wyborcami; klub opuszcza ' +
      mpsText(manifest.mps) + '.') + restored);
  }

  // A broken rule of the cooperation with the communists costs 15 of acceptance in each faction (9.5).
  function kppRuleBroken(Q) {
    const acceptance = Q.S.actors.communist_cooperation.pps_internal_acceptance;
    for (const id of factionIds(factionsOf(Q.S))) acceptance[id] = Math.max(0, (acceptance[id] || 0) - 15);
  }

  // Z — 0.79 (decision 8A of 14 X 2026): the card says why it is here — which faction is discontented, what it demands and what
  // threatens — and offers only the options that fit; the calm factions get one sentence. Earlier one line per faction and all
  // ten options, most of them greyed.
  // Z — 1.74 (decision 2A of 10 XII 2026): a concession only to a faction with a demand; a faction without one can be persuaded for
  // 1 resource; „Idź w zaparte” left the card and „Nie reaguj” has its effects.
  const hasDemand = (Q, factionId) => !!(activeCase(Q.S, factionId) || factionDemand(Q, factionId));
  function unityRelevant(Q, option, factionId) {
    const S = Q.S, f = factionsOf(S)[factionId];
    if (factionId !== unityFocus(Q)) return false; // Z — 1.76 (4): one faction on the card
    if (option === 'concession') return f.dissent >= 30 && hasDemand(Q, factionId);
    if (option === 'persuade') return f.dissent >= 30 && !hasDemand(Q, factionId);
    if (option === 'firm') return false;
    if (option === 'expel') return f.strength > 0 && f.dissent >= Math.max(30, 100 * partyDissent(S));
    return false;
  }

  // Z — 1.61 (decision 2A of 5 XII 2026): two sentences for a discontented faction — how discontented it is and what it demands, then what
  // threatens — without numbers; the calm factions are not named.
  const FACTION_AMONG_EN = Object.freeze({centrum: 'In the Centre of PPS', lewica: 'In the Left of PPS', pilsudczycy: 'Among the Piłsudczycy',
    zwiazkowcy: 'Among the trade unionists', chlopi: 'Among the peasants of PPS'});
  function unityFactionText(Q, id) {
    const S = Q.S, f = factionsOf(S)[id], current = activeCase(S, id), demand = current ? current.demand : factionDemand(Q, id);
    const level = f.dissent >= 60 ? L(' there is great discontent', ' panuje wielkie niezadowolenie') :
      f.dissent >= 45 ? L(' there is clear discontent', ' panuje wyraźne niezadowolenie') : L(' discontent is growing', ' rośnie niezadowolenie');
    const head = L(FACTION_AMONG_EN[id], FACTION_AMONG_PL[id]) + level;
    // Z — 1.64 (decision 8A of 5 XII 2026): the demand in plain words, „chcą, żeby PPS …”, without the names of the lines and cards.
    if (current && current.status === 'postponed') {
      return head + L(': the faction demands that PPS ' + demandWish(Q, demand) + ', but it has agreed to wait until ' + rules.monthYear(current.postponed_until) + '.',
        ': frakcja żąda, żeby PPS ' + demandWish(Q, demand) + ', ale zgodziła się poczekać do ' + rules.monthYear(current.postponed_until, 'gen') + '.');
    }
    if (current) {
      return head + L(': the faction firmly demands that PPS ' + demandWish(Q, demand) + '. While the discontent lasts, a split threatens.',
        ': frakcja stanowczo żąda, żeby PPS ' + demandWish(Q, demand) + '. Dopóki niezadowolenie trwa, grozi rozłam.');
    }
    if (demand) {
      // Z — 1.74 (the user's sentence of 10 XII 2026).
      return head + L(': they want PPS to ' + demandWish(Q, demand) + '. We can satisfy the faction with a concession before the discontent turns into open revolt.',
        ': chcą, żeby PPS ' + demandWish(Q, demand) + '. Możemy zadowolić frakcję ustępstwem, zanim niezadowolenie zamieni się w otwarty bunt.');
    }
    // Z — 1.74 (decision 2A): without a demand there is nothing to concede, so we can only persuade the faction.
    return head + L('. We can persuade the faction before the discontent turns into open revolt.',
      '. Możemy przekonać frakcję, zanim niezadowolenie zamieni się w otwarty bunt.');
  }

  function unityView(Q) {
    syncMirrors(Q);
    const S = Q.S, f = factionsOf(S);
    for (const id of factionIds(f)) {
      for (const option of ['concession', 'persuade', 'firm', 'expel']) {
        Q['pl_unity_' + option + '_' + id + '_why'] = unityStatus(Q, option, id).reason;
        Q['pl_unity_' + option + '_' + id + '_show'] = unityRelevant(Q, option, id) ? 1 : 0;
      }
    }
    const troubled = unityTroubled(Q);
    Q.pl_unity_intro = troubled.map(id => unityFactionText(Q, id)).join('<br><br>');
    Q.pl_unity_silent_line = silentLine(Q, troubled);
  }
  // Z — 1.74 (the user's note of 10 XII 2026): „Nie reaguj” refuses what the discontented factions want — each of them +5, and the calm
  // factions stand behind the leadership (−3 each); like before, it does not use the decision of the month.
  // Z — 1.76 (the user's note of 10 XII 2026, „nie powinno być dwóch na raz”): the card speaks of one faction at a time — the one that
  // already firmly demands, then one with a demand, then the most discontented; another discontented faction comes on the card the next
  // month. „Nie reaguj” raises the discontent of this faction and the other factions stand behind the leadership.
  function unityFocus(Q) {
    const S = Q.S, f = factionsOf(S);
    const troubled = factionIds(f).filter(id => f[id].dissent >= 30 || activeCase(S, id));
    const rank = id => (activeCase(S, id) ? 2 : hasDemand(Q, id) ? 1 : 0);
    return troubled.reduce((best, id) => best === null || rank(id) > rank(best) || (rank(id) === rank(best) && f[id].dissent > f[best].dissent) ? id : best, null);
  }
  const unityTroubled = Q => { const id = unityFocus(Q); return id ? [id] : []; };
  function silentLine(Q, troubled) {
    const calm = factionIds(factionsOf(Q.S)).length - troubled.length, demand = troubled.some(id => hasDemand(Q, id));
    const lead = demand ? L('The leadership refuses ' + (troubled.length > 1 ? 'the demands' : 'the demand'), 'Kierownictwo odrzuca ' + (troubled.length > 1 ? 'żądania' : 'żądanie')) :
      L('The leadership does not react', 'Kierownictwo nie reaguje');
    const rise = troubled.length > 1 ? L(': the discontent of these factions rises (+' + UNITY_FIRM_DISSENT + ' each)', ': niezadowolenie każdej z tych frakcji wzrasta (+' + UNITY_FIRM_DISSENT + ')') :
      L(': the discontent of the faction rises (+' + UNITY_FIRM_DISSENT + ')', ': niezadowolenie frakcji wzrasta (+' + UNITY_FIRM_DISSENT + ')');
    const rally = !calm ? '' : calm > 1 ? L(', but the other factions stand behind the leadership (−' + Math.abs(UNITY_FIRM_OTHERS) + ' each)',
      ', ale pozostałe frakcje stają za kierownictwem i ich niezadowolenie spada (−' + Math.abs(UNITY_FIRM_OTHERS) + ')') :
      L(', but the other faction stands behind the leadership (−' + Math.abs(UNITY_FIRM_OTHERS) + ')', ', ale pozostała frakcja staje za kierownictwem i jej niezadowolenie spada (−' + Math.abs(UNITY_FIRM_OTHERS) + ')');
    return lead + rise + rally + '.';
  }

  // ---- Advisers: the people of the Committee (10.4; cards 6.5–6.6) --------------------------------------

  const ADVISERS = Object.freeze({
    daszynski: {faction: 'centrum', name: 'Ignacy Daszyński'},
    puzak: {faction: 'centrum', name: 'Kazimierz Pużak'},
    perl: {faction: 'centrum', name: 'Feliks Perl', last_time: T(1927, 3)},
    niedzialkowski: {faction: 'centrum', name: 'Mieczysław Niedziałkowski'},
    arciszewski: {faction: 'centrum', name: 'Tomasz Arciszewski'},
    zaremba: {faction: 'lewica', name: 'Zygmunt Zaremba'},
    czapinski: {faction: 'lewica', name: 'Kazimierz Czapiński'},
    jaworowski: {faction: 'pilsudczycy', name: 'Rajmund Jaworowski'},
    moraczewski: {faction: 'pilsudczycy', name: 'Jędrzej Moraczewski'},
    ziemiecki: {faction: 'pilsudczycy', name: 'Bronisław Ziemięcki'},
    malinowski: {faction: 'pilsudczycy', name: 'Marian Malinowski'},
    // Z — 0.29 (M17): the cast of the continuation, not available in chapter 1.
    prochnik: {faction: 'lewica', name: 'Adam Próchnik', continuation: true},
    drobner: {faction: 'lewica', name: 'Bolesław Drobner', continuation: true},
    dubois: {faction: 'lewica', name: 'Stanisław Dubois', continuation: true},
    // Z — 1.98 (outline §3.5): the leaders of the trade unionists, only on the Committee of chapter III (CKW_EXTRA).
    zulawski: {faction: 'zwiazkowcy', name: 'Zygmunt Żuławski', continuation: true},
    kwapinski: {faction: 'zwiazkowcy', name: 'Jan Kwapiński', continuation: true},
    kurylowicz: {faction: 'zwiazkowcy', name: 'Adam Kuryłowicz', continuation: true},
    stanczyk: {faction: 'zwiazkowcy', name: 'Jan Stańczyk', continuation: true},
    szczerkowski: {faction: 'zwiazkowcy', name: 'Antoni Szczerkowski', continuation: true},
  });
  const ADVISER_ORDER = Object.freeze(Object.keys(ADVISERS));
  const TEAM_SIZE = 3;

  const activeAdvisers = Q => ADVISER_ORDER.filter(id => Q[id + '_advisor'] === 1);

  function adviserInPool(Q, id) {
    const a = ADVISERS[id];
    if (!a || a.continuation) return false;
    if (Q[id + '_left_adviser_pool']) return false;
    if (a.last_time && Q.time > a.last_time) return false;
    return true;
  }

  // Z — 1.42 (decision K1A): the old card of the composition of the Committee, with its list of candidates, gave way to the card that
  // fills three seats by currents (ckwView and below).
  function advisersAvailable() {
    return false;
  }

  const draftOf = Q => String(Q.pl_adv_draft || '').split(',').filter(Boolean);

  function advisersStatus(Q, draft) {
    const current = activeAdvisers(Q);
    if (draft.length > TEAM_SIZE) return no(L('Three seats at most.', 'Najwyżej trzy miejsca.'));
    // Z — 0.76 (the user's note of 8 X 2026): all three seats are filled, unless fewer people are left to choose from.
    const choosable = ADVISER_ORDER.filter(id => current.indexOf(id) >= 0 || adviserInPool(Q, id)).length;
    if (draft.length < Math.min(TEAM_SIZE, choosable)) {
      return no(L('Choose three people for the three seats (now ' + draft.length + ').', 'Wybierz trzy osoby do Komitetu; wybrano dotąd ' + draft.length + '.'));
    }
    if (draft.some(id => current.indexOf(id) < 0 && !adviserInPool(Q, id))) return no(L('Someone in this Committee is not available.', 'Ktoś z tego składu CKW jest niedostępny.'));
    // Z — 0.78 (the user's note of 8 X 2026): the present Committee can simply be accepted; it costs nothing (advisersChoose).
    if (sameSet(draft, current)) return OK;
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    const wait = waitReason(Q, 'party.advisers');
    return wait ? no(wait) : OK;
  }

  // One final team in one transaction (10.4.2): 1 T, cd 6 M, without resetting the adviser cooldown. A first
  // appointment: +5 raw strength of the person's faction and −5 of its dissent; a dismissal: +5 dissent;
  // a re-appointment gives nothing.
  function advisersChoose(Q, draft) {
    syncMirrors(Q);
    const status = advisersStatus(Q, draft);
    if (!status.available) throw new Error('advisersChoose: ' + status.reason);
    const S = Q.S, t = Q.time, current = activeAdvisers(Q);
    // Z — 0.78: accepting the present Committee changes nothing and costs no month; the card leaves the hand and rests.
    if (sameSet(draft, current)) {
      rules.startCardRest(Q);
      S.history.reasons.push({t: t, kind: 'advisers_kept', advisers: current.slice()});
      writeMirrors(Q);
      return result(Q, L('The Central Executive Committee stays as it is: ', 'Centralny Komitet Wykonawczy pozostaje w obecnym składzie: ') +
        current.map(id => ADVISERS[id].name).join(', ') + L('. This costs no month; the card comes back in three months.',
          '. To nie kosztuje miesiąca; karta wróci za trzy miesiące.'));
    }
    rules.commitMainAction(Q, 'party.advisers', {from: current, to: draft.slice()});
    const lines = [];
    for (const id of current) {
      if (draft.indexOf(id) >= 0) continue;
      Q[id + '_advisor'] = 0;
      government.factionReaction(Q, ADVISERS[id].faction, {dissent: 5}, {id: 'adviser.dismissed:' + id + ':t' + t, kind: 'dismissal', reverse: null});
      lines.push(ADVISERS[id].name + L(' leaves the Committee (' + FACTION_NAMES[ADVISERS[id].faction] + ' dissent +5)',
        ' odchodzi z CKW (' + FACTION_NAMES[ADVISERS[id].faction] + ': niezadowolenie +5)'));
    }
    for (const id of draft) {
      if (current.indexOf(id) >= 0) continue;
      Q[id + '_advisor'] = 1;
      if (!Q[id + '_appointed_once']) {
        Q[id + '_appointed_once'] = 1;
        government.factionReaction(Q, ADVISERS[id].faction, {strength: 5, dissent: -5}, {id: 'adviser.appointed:' + id, kind: 'appointment', reverse: null});
        lines.push(ADVISERS[id].name + L(' joins the Committee (' + FACTION_NAMES[ADVISERS[id].faction] + ' +5 strength, dissent −5)',
          ' wchodzi do CKW (' + FACTION_NAMES[ADVISERS[id].faction] + ': siła +5, niezadowolenie −5)'));
      } else {
        lines.push(ADVISERS[id].name + L(' returns to the Committee', ' wraca do CKW'));
      }
    }
    Q.n_advisors = activeAdvisers(Q).length;
    S.cooldowns['party.advisers'] = t + 6;
    writeMirrors(Q);
    return result(Q, lines.join('; ') + '.');
  }

  function advisersView(Q) {
    const draft = draftOf(Q), current = activeAdvisers(Q);
    for (const id of ADVISER_ORDER) {
      Q['pl_adv_' + id + '_in'] = draft.indexOf(id) >= 0 ? 1 : 0;
      Q['pl_adv_' + id + '_can_add'] = draft.indexOf(id) < 0 && draft.length < TEAM_SIZE && (current.indexOf(id) >= 0 || adviserInPool(Q, id)) ? 1 : 0;
      Q['pl_adv_' + id + '_why'] = ADVISERS[id].continuation ? L('Belongs to the continuation (from 1928 in chapter 2).',
        'Nie można go powołać w latach 1922–1928.') : !adviserInPool(Q, id) && current.indexOf(id) < 0 ? L('No longer available.', 'Już niedostępny.') :
        draft.length >= TEAM_SIZE ? L('The three seats are taken.', 'Trzy miejsca są zajęte.') : '';
      // Z — 0.75: the last sentence of the candidate's description: remove, add, or why not. Z — 0.76: a chosen member is marked
      // in red small capitals (and his row on the page, out/html/game.js).
      Q['pl_adv_' + id + '_state'] = Q['pl_adv_' + id + '_in'] ?
        '<span class="pl-adv-state"><strong class="pl-adv-in">' + L('On the Committee', 'W składzie CKW') + '</strong> — ' +
          L('click to remove.', 'kliknij, by usunąć.') + '</span>' :
        '<span class="pl-adv-state">' + (Q['pl_adv_' + id + '_can_add'] ? L('Add to the Committee.', 'Dodaj do CKW.') : Q['pl_adv_' + id + '_why']) + '</span>';
    }
    Q.pl_adv_draft_text = draft.map(id => ADVISERS[id].name).join(', ') || L('nobody', 'nikt');
    Q.pl_adv_confirm_why = advisersStatus(Q, draft).reason;
    // Z — 0.78: confirming the present Committee keeps it for free; a change costs this month's action.
    Q.pl_adv_confirm_note = sameSet(draft, current) ? L('No change: the present Committee stays.',
      'Bez zmian: obecny skład zostaje.') : L('After a change the next one waits six months.',
      'Po zmianie następna czeka sześć miesięcy.');
  }

  function advisersToggle(Q, id) {
    const draft = draftOf(Q);
    const at = draft.indexOf(id);
    if (at >= 0) draft.splice(at, 1); else if (draft.length < TEAM_SIZE) draft.push(id);
    Q.pl_adv_draft = draft.join(',');
    advisersView(Q);
  }

  // The support transfer of one action (10.4.4) in one cell: delta = min(pool, k × (1 − dissent) × (1 − share/100)).
  function impulse(Q, filter, k, sources) {
    const S = Q.S, parties = S.society.parties;
    let moved = 0;
    for (const cell of S.society.cells.filter(filter)) {
      const delta = k * (1 - (Q.dissent || 0)) * (1 - cell.propensity.pps / 100);
      moved += cell.mass * electorate.gainForPps(cell, delta, parties, sources || null);
    }
    return moved;
  }

  // ---- Z — 1.42 (decision K1A of 28 XI 2026, reworked the same day): the composition of the Central Executive Committee ----------
  // Once a year from 1923 the card „The Central Executive Committee” fills its three seats: for each seat the player picks a current —
  // the Centre, the Left or the Piłsudczycy — and the current names the person (its leaders in a fixed order; Perl only until
  // III 1927, and nobody who left the party). Confirming the composition is the month's decision. A current that gains seats grows stronger and calmer,
  // one that loses seats is displeased, and an unchanged composition calms its currents a little. The portraits of the main page show
  // the members with a short biography and no actions; the defence of the constitution of Niedziałkowski became a card of its own.
  // The sizes are devices of the game.
  // Z — 1.64 (the user's note to decision 6A of 5 XII 2026, „dajmy trzech”): the Left has a third candidate, Adam Próchnik, a man of
  // the Left of the continuation cast (M17), here already in chapter I — a gameplay simplification (HISTORICAL_SOURCES.md,
  // PL-CKW-THIRD-LEFT-1.64); whether he sat in the leadership of PPS before 1926 is TBD — historical research required.
  // Z — 1.98 (outline §3.5): the trade unionists of chapter III with their leaders, Żuławski first as the face of the faction.
  const CKW_CANDIDATES = Object.freeze({centrum: ['daszynski', 'puzak', 'perl', 'niedzialkowski', 'arciszewski'], lewica: ['zaremba', 'czapinski', 'prochnik'],
    pilsudczycy: ['jaworowski', 'moraczewski', 'ziemiecki', 'malinowski'], zwiazkowcy: ['zulawski', 'kwapinski', 'kurylowicz', 'stanczyk', 'szczerkowski']});
  const CKW_EXTRA = Object.freeze(['prochnik', 'zulawski', 'kwapinski', 'kurylowicz', 'stanczyk', 'szczerkowski']);
  const CKW_FACTIONS = Object.freeze(['centrum', 'lewica', 'pilsudczycy']);
  // Every current that can hold a seat, in the order of the summary; the trade unionists only while the faction exists.
  // Z — 2.09: the peasants of PPS hold no seat of the Committee (the game names no persons for them; PL-CARDS-2.09).
  const CKW_EXTRA_FACTIONS = Object.freeze(['zwiazkowcy']);
  const CKW_ALL = Object.freeze(CKW_FACTIONS.concat(CKW_EXTRA_FACTIONS));
  const ckwFactions = Q => CKW_FACTIONS.concat(CKW_EXTRA_FACTIONS.filter(id => !!(Q.S && Q.S.actors.pps.factions[id])));
  const CKW_SEATS = 3;
  const CKW_REST = 12;
  const CKW_FROM = T(1923, 1);
  const CKW_EFFECT = Object.freeze({strength: 2, calm: 2, loss: 3, keep: 1});
  const SHORT_BIOS = Object.freeze({
    daszynski: ['In November 1918 he headed the Provisional People’s Government in Lublin.', 'W listopadzie 1918 stanął na czele Tymczasowego Rządu Ludowego w Lublinie.'],
    puzak: ['A political prisoner of tsarist Russia in 1911–1917; since 1919 a deputy of PPS.', 'Więzień polityczny caratu w latach 1911–1917; od 1919 poseł PPS.'],
    perl: ['A co-founder and the leading ideologue of PPS, editor-in-chief of the party daily Robotnik.', 'Współzałożyciel i czołowy ideolog PPS, redaktor naczelny partyjnego dziennika „Robotnik”.'],
    niedzialkowski: ['A theorist of PPS and the secretary of the Constitutional Committee of the Sejm Ustawodawczy.', 'Teoretyk PPS, sekretarz Komisji Konstytucyjnej Sejmu Ustawodawczego.'],
    arciszewski: ['One of the leaders of the Combat Organisation of PPS; in November 1918 minister of labour in the Lublin government.', 'Jeden z przywódców Organizacji Bojowej PPS; w listopadzie 1918 minister pracy w rządzie lubelskim.'],
    zaremba: ['A socialist since 1912; in 1918–1919 he represented PPS in the Warsaw Council of Workers’ Delegates.', 'Socjalista od 1912; w latach 1918–1919 przedstawiciel PPS w Warszawskiej Radzie Delegatów Robotniczych.'],
    czapinski: ['A socialist publicist; since 1921 a member of the Central Executive Committee of PPS.', 'Publicysta socjalistyczny; od 1921 członek Centralnego Komitetu Wykonawczego PPS.'],
    jaworowski: ['A PPS militant and in 1914–1915 an intelligence officer of the Legions.', 'Bojowiec PPS, w latach 1914–1915 oficer wywiadu Legionów.'],
    moraczewski: ['The prime minister of Poland’s first central government (November 1918 – January 1919).', 'Premier pierwszego centralnego rządu polskiego (listopad 1918 – styczeń 1919).'],
    ziemiecki: ['Minister of labour and social welfare in the government of Moraczewski until January 1919.', 'Minister pracy i opieki społecznej w rządzie Moraczewskiego do stycznia 1919.'],
    zulawski: ['The secretary general of the central of the class trade unions until 1939.', 'Sekretarz generalny centrali klasowych związków zawodowych do 1939 roku.'],
    kwapinski: ['The chairman of the central of the class trade unions from 1922 and the leader of the union of the farm workers.',
      'Przewodniczący centrali klasowych związków zawodowych od 1922 roku i przywódca związku robotników rolnych.'],
    kurylowicz: ['The president of the union of the railwaymen until 1937.', 'Prezes związku kolejarzy do 1937 roku.'],
    stanczyk: ['The secretary general of the union of the miners from 1925.', 'Sekretarz generalny związku górników od 1925 roku.'],
    szczerkowski: ['A co-founder of the union of the textile workers.', 'Współzałożyciel związku włókniarzy.'],
    malinowski: ['A PPS militant of the Radom district who twice escaped tsarist exile; in November 1918 minister of public works in the Lublin government.', 'Bojowiec PPS z okręgu radomskiego, dwukrotnie zbiegły z carskiego zesłania; w listopadzie 1918 minister robót publicznych w rządzie lubelskim.'],
  });
  const FACTION_NAMES_EN = Object.freeze({centrum: 'the Centre of PPS', lewica: 'the Left of PPS', pilsudczycy: 'the Piłsudczycy', zwiazkowcy: 'the trade unionists',
    chlopi: 'the peasants of PPS'});
  const FACTION_NAMES_PL = Object.freeze({centrum: 'Centrum PPS', lewica: 'Lewica PPS', pilsudczycy: 'Piłsudczycy', zwiazkowcy: 'Związkowcy', chlopi: 'Chłopi'});
  const FACTION_FROM = Object.freeze({centrum: ['from the Centre of PPS', 'z Centrum PPS'], lewica: ['from the Left of PPS', 'z Lewicy PPS'], pilsudczycy: ['from the Piłsudczycy', 'spośród piłsudczyków'],
    zwiazkowcy: ['from the trade unionists', 'spośród związkowców']});
  const FACTION_AMONG = Object.freeze({centrum: ['in the Centre of PPS', 'w Centrum PPS'], lewica: ['in the Left of PPS', 'w Lewicy PPS'], pilsudczycy: ['among the Piłsudczycy', 'wśród piłsudczyków'],
    zwiazkowcy: ['among the trade unionists', 'wśród związkowców']});
  const SEAT_WORDS = Object.freeze({1: ['one seat', 'jedno miejsce'], 2: ['two seats', 'dwa miejsca'], 3: ['three seats', 'trzy miejsca']});
  // The candidates of a current now, in their order: Perl only until III 1927, and nobody who left the party after a split.
  // Z — 2.41 (PL-FACTS-2.41): Moraczewski, a minister of Piłsudski, was expelled from PPS in 1927; the same under the rule of the sanacja in the game.
  const ckwGone = (Q, id) => id === 'moraczewski' && Q.time >= T(1927, 1) && !!(Q.S && Q.S.chapter_two && Q.S.chapter_two.path === 'S');
  const ckwInPool = (Q, id) => !ckwGone(Q, id) && adviserInPool(Q, id) || (CKW_EXTRA.indexOf(id) >= 0 && !!ADVISERS[id] && !Q[id + '_left_adviser_pool']);
  const leadersOf = (Q, faction) => (CKW_CANDIDATES[faction] || []).filter(id => ckwInPool(Q, id));
  const listText = (items, last) => (items.length > 1 ? items.slice(0, -1).join(', ') + last + items[items.length - 1] : items.join(''));
  const ckwOrder = seats => CKW_ALL.reduce((out, f) => out.concat(seats.filter(s => s === f)), []);
  function ckwCount(seats) {
    const out = {centrum: 0, lewica: 0, pilsudczycy: 0, zwiazkowcy: 0};
    for (const f of seats) if (f in out) out[f] += 1;
    return out;
  }
  function ckwState(Q) {
    const pps = Q.S.actors.pps;
    if (!pps.ckw) {
      // A game from before 1.42: the seats follow the currents of the team it had, filled up with the Centre.
      const seats = activeAdvisers(Q).filter(id => !ADVISERS[id].continuation && CKW_CANDIDATES[ADVISERS[id].faction]).map(id => ADVISERS[id].faction);
      const count = ckwCount(seats), kept = [];
      for (const f of CKW_FACTIONS) for (let i = 0; i < Math.min(count[f], leadersOf(Q, f).length); i += 1) kept.push(f);
      while (kept.length < CKW_SEATS) kept.unshift('centrum');
      pps.ckw = {seats: ckwOrder(kept.slice(0, CKW_SEATS)), since: 1};
    }
    return pps.ckw;
  }
  // The persons on the seats: the first leaders of each current, in the order of the currents.
  function ckwMembers(Q, seats) {
    const used = {centrum: 0, lewica: 0, pilsudczycy: 0, zwiazkowcy: 0}, out = [];
    for (const f of ckwOrder(seats)) {
      const id = leadersOf(Q, f)[used[f]];
      used[f] += 1;
      if (id) out.push(id);
    }
    return out;
  }
  // „Ignacy Daszyński i Kazimierz Pużak z Centrum PPS oraz Zygmunt Zaremba z Lewicy PPS”.
  function ckwText(Q, seats) {
    const members = ckwMembers(Q, seats), groups = [];
    for (const f of CKW_ALL) {
      const names = members.filter(id => ADVISERS[id].faction === f).map(id => ADVISERS[id].name);
      if (names.length) groups.push(listText(names, L(' and ', ' i ')) + ' ' + L(FACTION_FROM[f][0], FACTION_FROM[f][1]));
    }
    return listText(groups, L(' and ', ' oraz '));
  }
  function ckwPortraits(Q) {
    const members = ckwMembers(Q, ckwState(Q).seats);
    // Z — 1.98: the leaders of the trade unionists get their flag only once they sit on the Committee (the chapters I and II keep their fields).
    for (const id of ADVISER_ORDER) {
      const on = members.indexOf(id) >= 0 ? 1 : 0;
      if (on || ADVISERS[id].faction !== 'zwiazkowcy' || Q[id + '_advisor'] !== undefined) Q[id + '_advisor'] = on;
    }
  }
  const ckwDraft = Q => (Q.pl_ckw_draft_t === Q.time && typeof Q.pl_ckw_draft === 'string' && Q.pl_ckw_draft ? Q.pl_ckw_draft.split(',') : []);
  function ckwReset(Q) {
    Q.pl_ckw_draft = '';
    Q.pl_ckw_draft_t = Q.time;
  }
  function ckwAvailable(Q) {
    return partyReady(Q) && Q.S.chapter.status !== 'ended' && Q.time >= CKW_FROM && rules.cooldownRemaining(Q, 'party.ckw') === 0;
  }
  function ckwDecisionStatus(Q) {
    if (!ckwAvailable(Q)) return no(L('The Committee is composed once a year.', 'Skład Komitetu ustala się raz w roku.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    return OK;
  }
  function ckwSeatStatus(Q, faction) {
    if (!CKW_CANDIDATES[faction]) return no(L('Unknown current.', 'Nieznany nurt.'));
    if (ckwFactions(Q).indexOf(faction) < 0) return no(L('There are no trade unionists in the party.', 'W partii nie ma związkowców.'));
    const status = ckwDecisionStatus(Q);
    if (!status.available) return status;
    const draft = ckwDraft(Q);
    if (draft.length >= CKW_SEATS) return no(L('All three seats are filled.', 'Wszystkie trzy miejsca są już obsadzone.'));
    if (ckwCount(draft)[faction] >= leadersOf(Q, faction).length) {
      const en = FACTION_NAMES_EN[faction];
      const plural = PLURAL_FACTIONS.indexOf(faction) >= 0;
      return no(L(en.charAt(0).toUpperCase() + en.slice(1) + (plural ? ' have' : ' has') + ' no more candidates.',
        FACTION_NAMES_PL[faction] + (plural ? ' nie mają' : ' nie ma') + ' więcej kandydatów.'));
    }
    return OK;
  }
  function ckwConfirmStatus(Q, keep) {
    const status = ckwDecisionStatus(Q);
    if (!status.available || keep) return status;
    if (ckwDraft(Q).length < CKW_SEATS) return no(L('Fill all three seats first.', 'Najpierw obsadźmy wszystkie trzy miejsca.'));
    return OK;
  }
  // Z — 1.64 (decision 6A of 5 XII 2026, the user's design): three buttons, one for the candidate of each current, each with the count
  // of its seats chosen so far, and no names on them; above them the summary „Wybrani: 1/3” with the current and the name of each person.
  const CKW_CANDIDATE_OF = Object.freeze({centrum: ['A candidate of the Centre of PPS', 'Kandydat Centrum PPS'],
    lewica: ['A candidate of the Left of PPS', 'Kandydat Lewicy PPS'], pilsudczycy: ['A candidate of the Piłsudczycy', 'Kandydat piłsudczyków'],
    zwiazkowcy: ['A candidate of the trade unionists', 'Kandydat związkowców']});
  function ckwSummary(Q, draft) {
    const lines = ckwMembers(Q, draft).map(id => L(FACTION_NAMES_EN[ADVISERS[id].faction].replace(/^the /, '').replace(/^./, c => c.toUpperCase()),
      FACTION_NAMES_PL[ADVISERS[id].faction]) + ': ' + ADVISERS[id].name);
    // Each line a block of its own, so the heading and the names share the indent of the paragraph.
    const line = text => '<span class="pl-ckw-member">' + text + '</span>';
    return line('<strong>' + L('Chosen: ', 'Wybrani: ') + draft.length + '/' + CKW_SEATS + '</strong>') + lines.map(line).join('');
  }
  function ckwView(Q, fresh) {
    if (fresh || Q.pl_ckw_draft_t !== Q.time) ckwReset(Q);
    const state = ckwState(Q), draft = ckwDraft(Q), count = ckwCount(draft), left = CKW_SEATS - draft.length;
    Q.pl_ckw_now = ckwText(Q, state.seats);
    Q.pl_ckw_draft_n = draft.length;
    Q.pl_ckw_summary = ckwSummary(Q, draft);
    Q.pl_ckw_draft_text = draft.length ? L('Chosen so far: ', 'Dotąd wybrani: ') + ckwText(Q, draft) + '.' : L('No seat is filled yet.', 'Żadne miejsce nie jest jeszcze obsadzone.');
    Q.pl_ckw_left_text = left === 0 ? L('All three seats are filled; we can confirm the composition or start again.', 'Wszystkie trzy miejsca są obsadzone; możemy zatwierdzić skład albo zacząć od nowa.') : '';
    for (const f of ckwFactions(Q)) {
      Q['pl_ckw_title_' + f] = L(CKW_CANDIDATE_OF[f][0] + ' (chosen: ' + count[f] + ')', CKW_CANDIDATE_OF[f][1] + ' (wybrano: ' + count[f] + ')');
      Q['pl_ckw_' + f + '_why'] = ckwSeatStatus(Q, f).reason;
    }
    Q.pl_ckw_confirm_why = ckwConfirmStatus(Q, false).reason;
    Q.pl_ckw_keep_why = ckwConfirmStatus(Q, true).reason;
  }
  function ckwPick(Q, faction) {
    const status = ckwSeatStatus(Q, faction);
    if (!status.available) throw new Error('ckwPick: ' + status.reason);
    Q.pl_ckw_draft = ckwDraft(Q).concat([faction]).join(',');
    Q.pl_ckw_draft_t = Q.time;
    ckwView(Q, false);
  }
  function ckwConfirm(Q, keep) {
    syncMirrors(Q);
    const status = ckwConfirmStatus(Q, keep);
    if (!status.available) throw new Error('ckwConfirm: ' + status.reason);
    const S = Q.S, t = Q.time, state = ckwState(Q);
    const seats = keep ? state.seats.slice() : ckwOrder(ckwDraft(Q));
    const before = ckwCount(state.seats), after = ckwCount(seats), cause = {id: 'party.ckw:' + seats.join('-') + ':t' + t, kind: 'ckw', reverse: null};
    rules.commitMainAction(Q, 'party.ckw', {seats: seats.slice()});
    S.cooldowns['party.ckw'] = t + CKW_REST;
    const gained = [], lost = [];
    for (const f of CKW_ALL) {
      const d = after[f] - before[f];
      if (d > 0) {
        factionReaction(Q, f, {strength: CKW_EFFECT.strength * d, dissent: -CKW_EFFECT.calm * d}, cause);
        gained.push(f);
      } else if (d < 0) {
        factionReaction(Q, f, {dissent: CKW_EFFECT.loss * -d}, cause);
        lost.push(f);
      }
    }
    let text;
    if (!gained.length) {
      for (const f of CKW_ALL) if (after[f]) factionReaction(Q, f, {dissent: -CKW_EFFECT.keep * after[f]}, cause);
      text = L('The Committee keeps its composition: ' + ckwText(Q, seats) + '. Its currents calm a little.',
        'Komitet zostaje w dotychczasowym składzie: ' + ckwText(Q, seats) + '. Niezadowolenie frakcji, które w nim zasiadają, trochę spada.');
    } else {
      state.since = t;
      const enGain = listText(gained.map(f => FACTION_NAMES_EN[f]), ' and '), plGain = listText(gained.map(f => FACTION_GEN_PL[f]), ' i ');
      text = L('The new Committee: ' + ckwText(Q, seats) + '. ' + (gained.length > 1 ? 'The currents of ' : 'The current of ') + enGain + (gained.length > 1 ? ' gain' : ' gains') +
          ' ground, and discontent grows ' + listText(lost.map(f => FACTION_AMONG[f][0]), ' and ') + '.',
        'Nowy skład Komitetu: ' + ckwText(Q, seats) + '. Rośnie siła ' + plGain +
          ', a niezadowolenie wzrasta ' + listText(lost.map(f => FACTION_AMONG[f][1]), ' i ') + '.');
    }
    state.seats = seats;
    ckwReset(Q);
    S.history.reasons.push({t: t, kind: 'ckw', seats: seats.slice()});
    ckwPortraits(Q);
    writeMirrors(Q);
    return result(Q, text);
  }
  // Z — 1.43 (the user's note of 28 XI 2026): the members of the Committee in the Party tab of the top bar, each with the current and
  // one sentence of biography; the month page has no column of portraits any more.
  function ckwTabView(Q) {
    Q.pl_ckw_tab_html = '';
    if (!Q.S || !Q.S.actors || !Q.S.actors.pps) return '';
    const cap = text => text.charAt(0).toUpperCase() + text.slice(1);
    Q.pl_ckw_tab_html = ckwMembers(Q, ckwState(Q).seats).map(id => {
      // Z — 1.61 (decision 7 of 5 XII 2026): only the name and the current, without the short biography.
      const f = ADVISERS[id].faction;
      return '<span class="pl-ckw-member"><strong>' + ADVISERS[id].name + '</strong> — ' + L(cap(FACTION_NAMES_EN[f]), FACTION_NAMES_PL[f]) + '</span>';
    }).join('');
    return Q.pl_ckw_tab_html;
  }
  function shortBio(Q, id) {
    Q.pl_adv_bio = SHORT_BIOS[id] ? L(SHORT_BIOS[id][0], SHORT_BIOS[id][1]) : '';
    Q.pl_adv_faction = ADVISERS[id] ? L(FACTION_NAMES_EN[ADVISERS[id].faction], FACTION_NAMES_PL[ADVISERS[id].faction]) : '';
    return Q.pl_adv_bio;
  }

  // ---- Temporary modifiers of advisers (10.4.4): only a save from before 1.42 can still carry one ---------

  function expireAdvisorEffects(S, time) {
    for (const effect of S.advisors.effects) if (effect.status !== 'expired' && time >= effect.expires_at) effect.status = 'expired';
  }

  // ---- Displays -------------------------------------------------------------------------------------------

  function result(Q, text) {
    Q.pl_party_result = text;
    return text;
  }

  function packageLine(Q, id) {
    const p = PACKAGES[id];
    const names = rules.getLanguage() === 'pl' ? {
      organize: 'Zorganizuj branżę ' + (p.branch ? BRANCH_PL_ACCUSATIVE[p.branch] : '') + ' (związek obejmuje więcej robotników)',
      // Z — 0.57: at level 0 the first build founds TUR, a decision of the party.
      build: 'Załóż Towarzystwo Uniwersytetu Robotniczego',
      recruit: 'Werbunek do Milicji (nowi członkowie)',
      militarize: 'Militaryzacja Milicji (lepsze wyszkolenie)',
      found: 'Załóż robotniczą spółdzielnię spożywców',
    } : {
      organize: 'Organise the ' + (p.branch ? BRANCH_NAMES[p.branch].toLowerCase() : '') + ' branch (+6 reach, more under the workers’ line and with TUR)',
      build: 'Found TUR',
      recruit: 'Recruit into Milicja (+100 members)',
      militarize: 'Militarise Milicja (efficiency +0.10, up to 0.70)',
      found: 'Found a workers’ consumer cooperative',
    };
    return names[p.kind] + ' — ' + L(String(p.cost) + ' R', rules.units(p.cost, 'resources', 'nom'));
  }

  function organizationsView(Q) {
    syncMirrors(Q);
    for (const id of PACKAGE_ORDER) {
      Q['pl_org_' + id + '_title'] = packageLine(Q, id);
      // Z — 0.78: the card takes one package at once, so its reason is that of the whole selection (the month included).
      Q['pl_org_' + id + '_why'] = cardOfPackage(id) === ORGANIZATIONS_CARD ? selectionStatus(Q, [id]).reason : packageStatus(Q, id, 0).reason;
    }
    Q.pl_org_cash = fmt(Q.S.party_orgs.cash);
    // Z — 1.60 (audit of chapter II): the Polish text names the money in words; it was set only by the card of the unions („PPS ma 0.”).
    Q.pl_org_cash_words = rules.units(Math.round(Q.S.party_orgs.cash * 10) / 10, 'resources', 'acc');
    // Z — 0.57: the TUR package founds TUR while its level is 0.
    Q.pl_tur_level = Q.S.party_orgs.tur.level;
    // Z — 1.21 (the user's question „I co to daje?” of 22 XI 2026): what the next level gives, in words — more from the organisational
    // work and the course that the TUR card offers from that level. Z — 1.69 (decision 1A of 9 XII 2026): founding says what kind of
    // organisation TUR is, and each course says in a few words what it is.
    // Z — 1.89 (decision 13B of 13 XII 2026): founded once, it opens every course at once; no levels and no bonus to the organisers.
    // Z — 2.44: the first of the five levels.
    Q.pl_tur_gain = L(TUR_LEVELS[0].line[0], TUR_LEVELS[0].line[1]);
  }

  // The union card: why each of its packages cannot be taken now (Z — 0.56).
  // Z — 0.86 (decisions 1A and 6A of 24 X 2026): each branch with the reach it would reach and its purpose in one sentence, and the
  // addition of strong unions to the collections.
  // Z — 1.66 (decision 5 of 5 XII 2026): the user's own sentences for the three branches; the reach in words stays before them.
  const BRANCH_ROLES = Object.freeze({
    industry: ['More workers in the towns vote for PPS, and the strikes in industry are larger.',
      'Więcej robotników w miastach głosuje na PPS, a strajki w przemyśle są liczniejsze.'],
    rail: ['A strike of the railways stops the whole country, so the government reckons with us more, also in case of a coup.',
      'Strajk kolei zatrzymuje cały kraj, więc rząd bardziej się z nami liczy, także w razie zamachu.'],
    farm_labour: ['We gain votes in the countryside and can call strikes at harvest time.',
      'Zyskujemy głosy na wsi i możemy ogłaszać strajki w czasie żniw.']});
  function unionInvestmentsView(Q) {
    organizationsView(Q);
    const S = Q.S;
    Q.pl_pair_sick_funds_why = pairActionStatus(Q, 'sick_funds').reason;
    for (const id of PACKAGE_ORDER) {
      if (cardOfPackage(id) !== UNION_CARD) continue;
      Q['pl_uni_' + id + '_why'] = selectionStatus(Q, [id], UNION_CARD).reason;
      const p = PACKAGES[id], reach = S.unions[p.branch].reach;
      if (p.joint && !rules.pairActive(S, 'unionism', 'worker_peasant')) { Q['pl_uni_' + id + '_line'] = ''; continue; }
      // Z — 1.14 (the user's request of 8 XI 2026): the cost first and the reach in words, without numbers. Z — 1.69 (decision 5A of 9 XII
      // 2026): the present strength of the organisation of the branch instead of the forecast; the result page names the change.
      const now = strengthWords(reach);
      Q['pl_uni_' + id + '_line'] = rules.monthCost(p.cost) +
        L('Present strength of the organisation: ' + now[0] + '. ', 'Obecna siła organizacji: ' + now[1] + '. ') +
        (p.joint ? L('The peasant parties help, so the organisation grows stronger faster, and our relations with both PSL improve. Available thanks to unionism and the worker-peasant alliance.',
          'Pomagają ludowcy, więc siła organizacji rośnie szybciej, a stosunki z oboma PSL się poprawiają. Pozwalają nam na to uzwiązkowienie partii i sojusz robotniczo-włościański.') :
          L(BRANCH_ROLES[p.branch][0], BRANCH_ROLES[p.branch][1]));
    }
    Q.pl_org_cash_words = rules.units(Math.round(S.party_orgs.cash * 10) / 10, 'resources', 'acc');
  }

  function organizationsSecondView(Q, first) {
    // The second page shows only the other organisations, so it never offers more than seven choices (Z — 0.56).
    Q.pl_org_first_org = PACKAGES[first].org;
    // Z — 0.57: "Invest only in" names the first investment.
    Q.pl_org_pick1_name = packageLine(Q, first).split(' — ')[0];
    for (const id of PACKAGE_ORDER) {
      const same = PACKAGES[id].org === PACKAGES[first].org;
      Q['pl_org2_' + id + '_ok'] = same ? 0 : (selectionStatus(Q, [first, id]).available ? 1 : 0);
      Q['pl_org2_' + id + '_why'] = same ? L('The second package must be for another organisation.', 'Drugi pakiet musi dotyczyć innej organizacji.') :
        selectionStatus(Q, [first, id]).reason;
    }
  }

  function selectionSummary(Q, ids) {
    const total = ids.reduce((n, id) => n + PACKAGES[id].cost, 0);
    Q.pl_org_summary = L('Cost: ' + rules.units(total) + '. ', 'Koszt: ' + rules.units(total, 'resources', 'nom') + '. ') + ids.map(id => packageLine(Q, id)).join('; ') + '.';
    Q.pl_org_confirm_why = selectionStatus(Q, ids).reason;
    return selectionStatus(Q, ids).available;
  }

  function partyDisplay(Q) {
    if (!partyReady(Q)) return;
    const S = Q.S, orgs = S.party_orgs, m = S.militia, press = pressEffective(S);
    // A no-break space keeps the unit with its number on the narrow sidebar (Z — 0.56).
    Q.pl_party_cash = fmt(orgs.cash) + L('\u00a0R', '');
    Q.pl_party_press = L('reach ', 'zasięg ') + fmt(press.reach) + L(', credibility ', ', wiarygodność ') + fmt(press.credibility) + ' (' +
      (orgs.press.format === 'popular' ? L('popular format', 'gazeta popularna') : L('party journal', 'pismo partyjne')) + ')' +
      (press.penalty ? L('; restricted −', '; ograniczenia −') + fmt(press.penalty) : '');
    const tur = orgs.tur;
    // Z — 0.57: TUR is founded by a decision of the party, the first build in the card Organisations of PPS.
    Q.pl_party_tur = tur.level === 0 && !tur.active_build ? L('does not work yet',
      'jeszcze nie działa') :
      tur.level === 0 ? L('being founded (', 'powstaje (') + tur.active_build.paid_months + L('/2 months)', '/2 mies.)') :
      L('works, level ' + tur.level + ' of ' + TUR_MAX, 'działa, poziom ' + tur.level + ' z ' + TUR_MAX) +
      (tur.active_course ? L('; course: ', '; kurs: ') + courseName(tur.active_course.course) + ' (' + tur.active_course.paid_months +
        L('/2 months)', '/2 mies.)') : '');
    Q.pl_party_coops = cooperativeWorks(S) ? L('works', 'działa') : L('not founded', 'nie założona');
    Q.pl_party_militia = L(m.strength + ' members, training ' + militiaLevel(m) + '/5' + (m.stage === 2 ? '; Akcja Socjalistyczna' : ''),
      m.strength + ' ' + rules.plural(m.strength, 'członek', 'członków', 'członków') + ', wyszkolenie ' + militiaLevel(m) + '/5' +
      (m.stage === 2 ? '; Akcja Socjalistyczna' : ''));
    Q.pl_party_unions = BRANCHES.map(id => branchName(id) + L(' reach ', ': zasięg ') + fmt(S.unions[id].reach)).join('; ');
    sidebarDisplay(Q);
  }

  // The same values one per line for the sidebar (Z — 0.54). The sidebar's Main tab also computes them itself, so a
  // save from before 0.54 shows them as soon as it is loaded; they are display fields only.
  function sidebarDisplay(Q) {
    if (!partyReady(Q)) return;
    const S = Q.S, orgs = S.party_orgs;
    // Z — 2.44: what the party gets and what it has to pay in a year, to a tenth; each value has its own line in the scene (Z — 0.55).
    Q.pl_party_income = fmt(round(sumOf(yearlyIncome(S)), MONEY_DIGITS)) + L('\u00a0R', '');
    Q.pl_party_costs = fmt(round(sumOf(yearlyCosts(S)), MONEY_DIGITS)) + L('\u00a0R', '');
    Q.pl_party_membership = String(Math.round(orgs.apparatus.member_index));
    Q.pl_party_cohesion = String(Math.round(cohesion(S)));
    // Z — 1.29: the unity of the party in words for the Polish sidebar.
    Q.pl_party_cohesion_words = L(String(Math.round(cohesion(S))) + ' of 100', cohesion(S) >= 80 ? 'mocna' : cohesion(S) >= 60 ? 'dość mocna' : cohesion(S) >= 40 ? 'chwiejna' : 'słaba');
    for (const id of BRANCHES) {
      // Z — 1.15 (the user's request of 8 XI 2026): the reach of a branch in a word, as on the cards. Z — 1.69 (the user's „tak” of 9 XII
      // 2026): the strength of the organisation, the same word as on the card of the unions.
      const words = strengthWords(S.unions[id].reach);
      Q['pl_party_union_' + id] = L('organisation strength: ' + words[0], 'siła organizacji: ' + words[1]);
    }
  }

  // ---- Party agenda (4.4, 13.1–13.2; cards 5.5–5.9) ----------------------------------------------------

  function agendaAvailable(Q) {
    return partyReady(Q) && Q.S.chapter.status !== 'ended';
  }

  function agendaView(Q) {
    syncMirrors(Q);
    const S = Q.S;
    // Z — 1.19 (decisions 1A, 2B and 4A of 22 XI 2026): the money of the party and the monthly dues in words, and six kinds of
    // work, each building a characteristic of the party.
    Q.pl_pa_cash_words = rules.units(S.party_orgs.cash, 'resources', 'acc');
    Q.pl_pa_money = moneyOfYear(S);
    for (const kind of AGENDA_KINDS) Q['pl_pa_work_' + kind + '_why'] = agendaWorkStatus(Q, kind).reason;
    Q.pl_pa_kpp_capped = S.actors.relations.kpp >= KPP_WORK.ceiling ? 1 : 0;
    // Z — 1.66 (decision 6A): no economic programme, so the agenda names no priorities.
    Q.pl_pa_priorities = '';
    partyDisplay(Q);
  }

  return Object.freeze({
    PARTY_PROFILE_ID: PARTY_PROFILE_ID,
    FACTIONS: FACTIONS, EXTRA_FACTIONS: EXTRA_FACTIONS, factionIds: factionIds, UNIONISTS: UNIONISTS, unionistsHere: unionistsHere,
    createPeasants: createPeasants, peasantsHere: peasantsHere, weakenPilsudczycy: weakenPilsudczycy,
    unionistsDue: unionistsDue, createUnionists: createUnionists, factionDrift: factionDrift,
    FACTION_NAMES: FACTION_NAMES,
    BRANCHES: BRANCHES,
    BRANCH_NAMES: BRANCH_NAMES,
    BRANCH_NAMES_PL: BRANCH_NAMES_PL,
    strengthWords: strengthWords,
    PACKAGES: PACKAGES,
    PACKAGE_ORDER: PACKAGE_ORDER,
    COURSES: COURSES,
    OPENING_STRATEGY: OPENING_STRATEGY,
    createPartyState: createPartyState,
    attachPartyState: attachPartyState,
    partyReady: partyReady,
    normalizeFactions: normalizeFactions,
    partyDissent: partyDissent,
    cohesion: cohesion,
    factionReaction: factionReaction,
    syncMirrors: syncMirrors,
    writeMirrors: writeMirrors,
    averageUnionReach: averageUnionReach,
    urbanUnionReach: urbanUnionReach,
    BRANCH_REACH: BRANCH_REACH,
    ppsWorkerSupport: ppsWorkerSupport,
    memberTarget: memberTarget,
    pressEffective: pressEffective,
    settleParty: settleParty,
    supportNotices: supportNotices,
    PRESSURE: PRESSURE,
    pressureOf: pressureOf,
    settleMonth: settleMonth,
    expansionMultiplier: expansionMultiplier,
    packageStatus: packageStatus,
    selectionStatus: selectionStatus,
    organizationsAvailable: organizationsAvailable,
    unionInvestmentsAvailable: unionInvestmentsAvailable,
    unionInvestmentsView: unionInvestmentsView,
    organizationsChoose: organizationsChoose,
    organizationsView: organizationsView,
    organizationsSecondView: organizationsSecondView,
    selectionSummary: selectionSummary,
    canFormAS: canFormAS,
    militiaStatus: militiaStatus,
    militiaAvailable: militiaAvailable, militiaOpen: militiaOpen, militiaView: militiaView, militiaExpandShown: militiaExpandShown,
    militiaAsShown: militiaAsShown,
    militiaChoose: militiaChoose,
    compliance: compliance,
    militiaForce: militiaForce,
    militiaLevel: militiaLevel,
    militiaCardLine: militiaCardLine,
    militiaDiscipline: militiaDiscipline,
    MILITIA_LEVELS: MILITIA_LEVELS,
    MILITIA_RECRUITS: MILITIA_RECRUITS,
    MILITIA_MAX: MILITIA_MAX,
    veteransShown: veteransShown,
    pairMilitiaShown: pairMilitiaShown,
    pairActionStatus: pairActionStatus,
    pairActionShown: pairActionShown,
    pairActionChoose: pairActionChoose,
    turCourseShown: turCourseShown,
    PAIR_ACTIONS: PAIR_ACTIONS,
    allocateProtection: allocateProtection,
    organizeStatus: organizeStatus,
    organizeWithoutFunds: organizeWithoutFunds,
    courseStatus: courseStatus,
    turCourse: turCourse,
    weakestBranch: weakestBranch,
    characterClasses: characterClasses,
    organizeStatusOf: organizeStatusOf,
    organizeUnions: organizeUnions,
    AGENDA_KINDS: AGENDA_KINDS,
    agendaWorkStatus: agendaWorkStatus,
    agendaWork: agendaWork,
    courseTarget: courseTarget,
    turCardAvailable: turCardAvailable,
    turCardView: turCardView,
    turCardCourse: turCardCourse,
    cooperativeWorks: cooperativeWorks,
    strikePayShare: strikePayShare,
    // Z — 2.44: the money of the party, the levels of TUR and the money of the state.
    MONEY: MONEY, yearlyIncome: yearlyIncome, yearlyCosts: yearlyCosts, moneyOfYear: moneyOfYear, settleMoney: settleMoney, migrateMoney: migrateMoney, settleReaders: settleReaders,
    settleOrganisations: settleOrganisations, moneySentence: moneySentence, pressHit: pressHit, REPRESSION: REPRESSION,
    TUR_LEVELS: TUR_LEVELS, TUR_MAX: TUR_MAX, turLevelStatus: turLevelStatus, turLevelChoose: turLevelChoose, turCap: turCap, communistPull: communistPull,
    turStrikePressure: turStrikePressure, CAMPAIGN_COST: CAMPAIGN_COST,
    STATE_MONEY: STATE_MONEY, stateMoney: stateMoney, ministriesOurs: ministriesOurs, stateMoneyAvailable: stateMoneyAvailable, stateMoneyStatus: stateMoneyStatus,
    stateMoneyView: stateMoneyView, stateMoneyChoose: stateMoneyChoose, settleStateMoney: settleStateMoney, stateAffairDue: stateAffairDue,
    stateAffairStatus: stateAffairStatus, stateAffairView: stateAffairView, stateAffairChoose: stateAffairChoose,
    pressFormatStatus: pressFormatStatus,
    pressFormatChoose: pressFormatChoose,
    addPressRestriction: addPressRestriction,
    liftPressRestriction: liftPressRestriction,
    expireAdvisorEffects: expireAdvisorEffects,
    ADVISERS: ADVISERS,
    ADVISER_ORDER: ADVISER_ORDER,
    DEPARTURE_RECIPIENT: DEPARTURE_RECIPIENT,
    ppsClub: ppsClub,
    allocateFactionSeats: allocateFactionSeats,
    ensureFactionSeats: ensureFactionSeats,
    transferMPs: transferMPs,
    departurePreview: departurePreview,
    applyDeparture: applyDeparture, factionSplit: factionSplit, splitText: splitText, splinterPartyName: splinterPartyName,
    splinterClubName: splinterClubName, splitCount: splitCount, settleSplinters: settleSplinters,
    reunionAvailable: reunionAvailable, reunionView: reunionView, reunionChoose: reunionChoose,
    MAX_SPLITS: MAX_SPLITS, SPLIT_SHARES: SPLIT_SHARES, SPLINTER_RELATION: SPLINTER_RELATION,
    factionDemand: factionDemand,
    describeDemand: describeDemand,
    updateFactionCases: updateFactionCases,
    factionSplitDue: factionSplitDue,
    factionSplitAccept: factionSplitAccept,
    factionSplitRefuse: factionSplitRefuse,
    factionSplitView: factionSplitView,
    unityAvailable: unityAvailable,
    unityStatus: unityStatus,
    unityChoose: unityChoose,
    unityView: unityView,
    unityFocus: unityFocus,
    kppRuleBroken: kppRuleBroken,
    activeAdvisers: activeAdvisers,
    adviserInPool: adviserInPool,
    advisersAvailable: advisersAvailable,
    advisersStatus: advisersStatus,
    advisersChoose: advisersChoose,
    advisersView: advisersView,
    advisersToggle: advisersToggle,
    impulse: impulse,
    STANCES: STANCES,
    STANCE_ORDER: STANCE_ORDER,
    FACTION_STANCE_PROFILE_ID: FACTION_STANCE_PROFILE_ID,
    PROGRAMME_AXES: PROGRAMME_AXES,
    stanceAvailable: stanceAvailable,
    stanceStatus: stanceStatus,
    stanceChoose: stanceChoose, adoptLine: adoptLine, stanceChangeNote: stanceChangeNote,
    stanceView: stanceView,
    writeProgramme: writeProgramme,
    goalFit: goalFit,
    partnerCompliance: partnerCompliance,
    internalAcceptance: internalAcceptance,
    centrumObjection: centrumObjection,
    recordTrial: recordTrial,
    resolveTrial: resolveTrial,
    successfulTrials: successfulTrials,
    kppStepStatus: kppStepStatus,
    kppAgendaAvailable: kppAgendaAvailable,
    KPP_JOINT: KPP_JOINT,
    KPP_BREAK: KPP_BREAK,
    kppCooperationAvailable: kppCooperationAvailable,
    kppJointStatus: kppJointStatus,
    kppCooperationView: kppCooperationView,
    kppJointAction: kppJointAction,
    kppKeepContact: kppKeepContact,
    kppBreakContact: kppBreakContact,
    kppFront: kppFront, kppFrontWho: kppFrontWho,
    kppStep: kppStep,
    kppView: kppView,
    kppLetterDue: kppLetterDue,
    kppLetterView: kppLetterView,
    kppLetterChoose: kppLetterChoose,
    unemployedCommitteesDue: unemployedCommitteesDue,
    unemployedCommitteesStatus: unemployedCommitteesStatus,
    unemployedCommitteesView: unemployedCommitteesView,
    unemployedCommitteesChoose: unemployedCommitteesChoose,
    KPP_LETTERS: KPP_LETTERS,
    bundJointAction: bundJointAction,
    minorityChoices: minorityChoices,
    minorityPath: minorityPath,
    MINORITY_PATH_BUND: MINORITY_PATH_BUND,
    TOPICS: TOPICS,
    polemicAddressees: polemicAddressees,
    democraticThreat: democraticThreat,
    strategyFactor: strategyFactor,
    matchingUnionReach: matchingUnionReach,
    cellReach: cellReach,
    campaignStatus: campaignStatus,
    campaign: campaign,
    pressInvestigationStatus: pressInvestigationStatus,
    campaignEffect: campaignEffect,
    pressInvestigationTarget: pressInvestigationTarget,
    pressInvestigation: pressInvestigation,
    mediaView: mediaView,
    ISSUES: ISSUES,
    ISSUE_ORDER: ISSUE_ORDER, ISSUE_TOGGLES: ISSUE_TOGGLES,
    issueUnlocked: (Q, id) => issueUnlocked(Q.S, id),
    thanksText: thanksText,
    PRESS_GROUPS: PRESS_GROUPS,
    PRESS_CAP: PRESS_CAP,
    PRESS_CREDIBILITY: PRESS_CREDIBILITY,
    changePressCredibility: changePressCredibility,
    pressBoost: pressBoost,
    issueSpec: issueSpec,
    campaignTiredness: campaignTiredness,
    issueReactions: issueReactions,
    unlawfulConstitution: unlawfulConstitution,
    rightGovernment: rightGovernment,
    issueCampaignStatus: issueCampaignStatus,
    issueCampaign: issueCampaign,
    PROFILES: PROFILES,
    profileView: profileView,
    profileLibrary: profileLibrary,
    profileSummary: profileSummary,
    profileNotices: profileNotices,
    CKW_CANDIDATES: CKW_CANDIDATES,
    ckwState: ckwState,
    ckwMembers: ckwMembers,
    ckwAvailable: ckwAvailable,
    ckwSeatStatus: ckwSeatStatus,
    ckwConfirmStatus: ckwConfirmStatus,
    ckwView: ckwView,
    ckwPick: ckwPick,
    ckwReset: ckwReset,
    ckwConfirm: ckwConfirm,
    ckwPortraits: ckwPortraits,
    ckwTabView: ckwTabView,
    shortBio: shortBio,
    profileCampaignFactor: profileCampaignFactor,
    eventIssueCampaign: eventIssueCampaign,
    issueSituation: (Q, id) => !!(ISSUES[id] && ISSUES[id].situation(Q.S)),
    issuePreview: issuePreview,
    rallyStatus: rallyStatus,
    electionRallies: electionRallies,
    campaignView: campaignView,
    pressActionStatus: pressActionStatus,
    pressCampaign: pressCampaign,
    pressCampaignPreview: pressCampaignPreview,
    pressReportage: pressReportage,
    pressDebate: pressDebate,
    pressView: pressView,
    audienceView: audienceView,
    settleRewards: settleRewards,
    settleBrokenPromises: settleBrokenPromises,
    afterAgreements: afterAgreements,
    partyDisplay: partyDisplay,
    sidebarDisplay: sidebarDisplay,
    agendaAvailable: agendaAvailable,
    agendaView: agendaView,
  });
}));
