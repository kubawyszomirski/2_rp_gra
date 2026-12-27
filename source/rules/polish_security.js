// Polish chapter forces of the state: the synthetic army groups and their loyalties, the effective loyalty read from
// democracy, the coup capacity, the uncertain assessment of the forces, the police, civilian control of the army
// and nominations, and the agreement with Piłsudski with its review (docs/POLISH_IMPLEMENTATION_PLAN.md, stage 7;
// technical reference 16.1–16.3, 16.7, 16.8.1, 17.12.2, 17.12.4).
//
// Plain JavaScript without dependencies, like polish_rules.js. `npm run build` copies it to out/html/; the page
// loads it after polish_politics.js as `window.PolishSecurity`, and Node tests load it with require(). The force
// profile `synthetic_test_v2` is a test calibration (Z — M08), not a reconstruction of the army of 1926. Stage 8 (8f)
// kept it: its four groups follow the pattern of May 1926 recorded in HISTORICAL_SOURCES.md (a divided garrison of the
// capital, near reserves, remote reserves by rail and a selective railway blockade), but the sources disagree on the
// numbers.
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./polish_rules.js'), require('./polish_government.js'), require('./polish_party.js'),
      require('./polish_unions.js'), require('./polish_politics.js'), require('./polish_projects.js'));
  } else {
    root.PolishSecurity = factory(root.PolishRules, root.PolishGovernment, root.PolishParty, root.PolishUnions, root.PolishPolitics,
      root.PolishProjects);
  }
}(typeof self !== 'undefined' ? self : this, function (rules, government, party, unions, politics, projects) {
  'use strict';

  if (!rules || !government || !party || !unions || !politics || !projects) {
    throw new Error('PolishSecurity needs polish_rules.js, polish_government.js, polish_party.js, polish_unions.js, polish_politics.js ' +
      'and polish_projects.js first');
  }

  const clip = (value, low, high) => Math.max(low, Math.min(high, value));
  const round = (value, digits) => Math.round(value * Math.pow(10, digits)) / Math.pow(10, digits);
  const copy = value => JSON.parse(JSON.stringify(value));
  // Polish version (decision 2A): the texts of this module are written in both languages and L picks the current
  // one; numbers get a decimal comma in Polish (decision 6A).
  const L = rules.L;
  // Z — 0.84 (the user's note of 24 X 2026): the numbers of the texts are shown to 0.1 at most.
  const fmt = value => {
    const text = Math.abs(value) < 0.05 ? '0' : value.toFixed(1).replace(/\.0$/, '');
    return rules.getLanguage() === 'pl' ? text.replace('.', ',') : text;
  };
  const dateOf = t => rules.monthOf(t) + '/' + rules.yearOf(t);
  // A number inside a text the records of S keep: always the English format (decision 5A).
  const fmtEn = value => (Math.abs(value) < 0.005 ? '0' : value.toFixed(2).replace(/\.?0+$/, ''));
  const PL = () => rules.getLanguage() === 'pl';
  const OK = Object.freeze({available: true, reason: ''});
  const VIOLENCE_SERIOUS = 10; // 15.2: a serious episode of violence
  const no = reason => ({available: false, reason: reason});

  // ---- The synthetic force profile (16.1, Z — 0.20, M08) ----------------------------------------------------

  // Z — 1.03 (decision 1B of 7 XI 2026): the army is one body, the strength-weighted sum of the four synthetic groups of
  // synthetic_test_v2 (160 F; loyalty to the government 0.43, to Piłsudski 0.45, neutral 0.12). P: game values.
  const FORCE_PROFILE_ID = 'synthetic_army_v1';
  const ARMY = 'army';
  const FORCES = Object.freeze([
    // Z — 1.35 (decision D1A of 25 XI 2026): the army leans to Piłsudski (until 1.34: 0.43 legal, 0.45 Piłsudski) — without the
    // organisations of PPS he wins about two thirds of the attempts, a compromise about a quarter, the government about one in ten.
    {id: ARMY, base_strength_F: 160, readiness: 0.80, command: 0.81, loyalty: [0.37, 0.51, 0.12], available_from_phase: 0, transport_route: 'road', rail_delay_cap: 0},
  ]);
  const LOGISTICS = 0.80;         // 16.2 (P)
  const KNOWN_START = 30;         // 16.8.1: ±30 pp around the loyalties
  const KNOWN_STEP = 10;          // one assessment narrows the interval by 10 pp
  const KNOWN_FLOOR = 5;          // to at least ±5 pp
  const ASSESS_COOLDOWN = 3;      // 6.8 (Z — 0.35): 1 T, 1 R, cd 3 M
  const ASSESS_COST_R = 1;
  // 17.12.4 (P): the one synthetic post under civilian oversight; since Z — 1.03 it acts on the whole army.
  const OVERSIGHT_FORCE = ARMY;

  function ready(Q) {
    return !!(Q && Q.S && Q.polish_security_rules && !Q.polish_save_incompatible && Q.S.security && Array.isArray(Q.S.security.forces) &&
      Q.S.security.forces.length > 0);
  }

  function knownFor(S, force, radius, rollId) {
    const u = rules.roll(S, rollId);
    const offset = (2 * u - 1) * radius / 2;
    return {pils_center: clip(force.loyalty_pils + offset / 100, 0, 1), radius: radius, at: S.turn.last_settled_time, roll_id: rollId};
  }

  // A new game: the four groups of the profile, the police at 50 (16.3), the assessment at ±30 pp around a centre
  // that a recorded roll moves so it does not reveal the true value (16.8.1).
  function attachSecurityState(Q) {
    const S = Q.S;
    if (S.security.forces.length) return S.security;
    S.security.profile_id = FORCE_PROFILE_ID;
    S.security.logistics = LOGISTICS;
    S.security.forces = FORCES.map(f => ({id: f.id, kind: 'army_group', base_strength_F: f.base_strength_F, readiness: f.readiness,
      command: f.command, loyalty_legal: f.loyalty[0], loyalty_pils: f.loyalty[1], loyalty_neutral: f.loyalty[2],
      available_from_phase: f.available_from_phase, transport_route: f.transport_route, rail_delay_cap: f.rail_delay_cap,
      committed_side: null, losses_F: 0, source_status: 'P', modifiers: []}));
    for (const force of S.security.forces) S.security.known[force.id] = knownFor(S, force, KNOWN_START, force.id + ':known');
    S.security.modifiers = [];
    S.security.protections = {};
    S.security.effects_applied = [];
    if (!S.actors.pilsudski) S.actors.pilsudski = {agreement_id: null, relief_case_ids: [], history: []};
    return S.security;
  }

  const forceOf = (S, id) => S.security.forces.filter(f => f.id === id)[0] || null;

  // Effective loyalty (16.1, Z — 0.22, M10): democracy above 60 moves part of those ready to join Piłsudski to
  // neutrality, below 60 from neutrality to Piłsudski; the legal share never changes; the sum stays 1.
  function effectiveLoyalty(force, democracy) {
    const s = clip(0.0025 * (democracy - 60), -0.10, 0.10);
    const legal = force.loyalty_legal, pils = force.loyalty_pils, neutral = force.loyalty_neutral;
    if (s >= 0) return {legal: legal, pils: pils - Math.min(s, pils), neutral: neutral + Math.min(s, pils)};
    return {legal: legal, pils: pils + Math.min(-s, neutral), neutral: neutral - Math.min(-s, neutral)};
  }

  // The readiness with its temporary modifiers (17.12.4: −0.05 for the two months after a nomination), never below 0.
  function readinessOf(force, t) {
    const modifier = (force.modifiers || []).filter(m => m.field === 'readiness' && t >= m.from && t < m.until).reduce((n, m) => n + m.value, 0);
    return Math.max(0, force.readiness + modifier);
  }

  // 16.2: the expected strength of the coup side, with availability 1 for every group that can arrive in the phases
  // of a crisis (0–3) and no rail delay; a display scale of 100 F; not a probability of victory.
  function capacity(S, t) {
    const democracy = S.politics ? S.politics.democracy : 60;
    const time = t === undefined ? S.turn.last_settled_time + 1 : t;
    const expected = S.security.forces.reduce((n, f) => n + (f.available_from_phase <= 3 ? Math.max(0, f.base_strength_F - f.losses_F) *
      readinessOf(f, time) * f.command * effectiveLoyalty(f, democracy).pils : 0), 0);
    return clip(100 * (expected / 100) * (S.security.logistics || LOGISTICS), 0, 100);
  }

  // The recognised interval of each group's loyalty to Piłsudski (16.8.1); the interface shows only this.
  function knownView(S) {
    return S.security.forces.map(f => {
      const k = S.security.known[f.id];
      return {id: f.id, low: clip(k.pils_center - k.radius / 100, 0, 1), high: clip(k.pils_center + k.radius / 100, 0, 1), radius: k.radius};
    });
  }

  // ---- The assessment of the forces: a permanent agenda action (6.8; 16.8.1) -------------------------------

  function assessStatus(Q) {
    const S = Q.S;
    if (!ready(Q) || S.chapter.status === 'ended') return no('');
    if (S.security.forces.every(f => S.security.known[f.id].radius <= KNOWN_FLOOR)) return no(L('The assessment is already as precise as it can be (±5 pp).', 'Lepiej nastrojów w wojsku już nie rozpoznamy.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    const wait = rules.cooldownRemaining(Q, 'security.assess');
    if (wait > 0) return no(L('Assessed recently: ' + wait + (wait === 1 ? ' month' : ' months') + ' before the next assessment.',
      'Nasi ludzie w wojsku składali raport niedawno; następny za ' + wait + ' ' + rules.plural(wait, 'miesiąc', 'miesiące', 'miesięcy') + '.'));
    if (S.party_orgs.cash + 1e-9 < ASSESS_COST_R) return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
    return OK;
  }

  function assess(Q) {
    const status = assessStatus(Q);
    if (!status.available) throw new Error('assess: ' + status.reason);
    const S = Q.S, t = Q.time;
    party.syncMirrors(Q);
    rules.commitMainAction(Q, 'security.assess', {});
    S.party_orgs.cash = Math.max(0, round(S.party_orgs.cash - ASSESS_COST_R, 6));
    S.cooldowns['security.assess'] = t + ASSESS_COOLDOWN;
    const n = S.security.assessments.length + 1;
    for (const force of S.security.forces) {
      const radius = Math.max(KNOWN_FLOOR, S.security.known[force.id].radius - KNOWN_STEP);
      const effective = effectiveLoyalty(force, S.politics.democracy);
      S.security.known[force.id] = knownFor(S, Object.assign({}, force, {loyalty_pils: effective.pils}), radius, force.id + ':known:' + n);
      S.security.known[force.id].at = t;
    }
    S.security.assessments.push({n: n, t: t, radius: S.security.known[S.security.forces[0].id].radius});
    party.writeMirrors(Q);
    // Z — 1.03 (decision 4A): what the assessment learned, in words.
    Q.pl_security_result = L('Our people in the army report: ', 'Nasi ludzie w wojsku donoszą: ') + armyWords(S).charAt(0).toLowerCase() + armyWords(S).slice(1);
    return S.security.known;
  }

  // ---- The police (16.3, 17.12.2; card 8.12) --------------------------------------------------------------

  // The capacity of protecting one gathering or institution: capacity × command × lawful compliance, plus the named
  // protection of this month (+10 × execution, at most 100).
  function protectionCapacity(S, caseId, t) {
    const police = S.security.police;
    const base = police.capacity * (police.command / 100) * (police.lawful_compliance / 100);
    const named = caseId && S.security.protections[caseId] && S.security.protections[caseId].t === t ? S.security.protections[caseId].bonus : 0;
    return clip(base + named, 0, 100);
  }

  // The finished professionalisation: command and lawful compliance +10 once in the chapter (17.12.2); a change of
  // government resets neither the training nor the limit.
  function professionalized(Q, project, t) {
    const S = Q.S, police = S.security.police;
    if (S.security.effects_applied.indexOf('police_professionalization') >= 0) return false;
    S.security.effects_applied.push('police_professionalization');
    police.command = Math.min(100, police.command + 10);
    police.lawful_compliance = Math.min(100, police.lawful_compliance + 10);
    S.history.reasons.push({t: t === undefined ? Q.time : t, kind: 'police_professionalized', project_id: project.id});
    return true;
  }

  // An investigation of a named case (Z — 0.37): a confirmed one assigns the case to the party its profile suspects;
  // a profile that suspects no party confirms none. The label names the case, not a proof of guilt.
  function investigated(Q, project, t) {
    const S = Q.S, c = S.politics.cases[project.policy_choices.case_id];
    if (!c || c.investigation) return null;
    c.investigation = {project_id: project.id, t: t === undefined ? Q.time : t, confirmed: !!c.suspected, party: c.suspected || null};
    if (c.suspected) c.assigned_party = c.suspected;
    return c.investigation;
  }

  function protectionExecuted(Q, project, coverage, t) {
    const S = Q.S, caseId = project.policy_choices.case_id;
    S.security.protections[caseId] = {t: t === undefined ? Q.time : t, bonus: 10 * (coverage === undefined ? 1 : coverage), project_id: project.id};
  }

  // ---- Civilian control of the army and nominations (16.3, 17.12.4; cards 7.5 and 8.14) -------------------

  // A move of the legal loyalty of one group by delta, taken proportionally from the other two shares (sum 1).
  function shiftLoyalty(force, field, delta) {
    const others = ['loyalty_legal', 'loyalty_pils', 'loyalty_neutral'].filter(f => f !== field);
    const room = Math.min(delta, 1 - force[field]);
    const pool = others.reduce((n, f) => n + force[f], 0);
    if (room <= 0 || pool <= 0) return 0;
    for (const f of others) force[f] = Math.max(0, force[f] - room * force[f] / pool);
    force[field] = force[field] + room;
    const sum = force.loyalty_legal + force.loyalty_pils + force.loyalty_neutral;
    force.loyalty_neutral = Math.max(0, force.loyalty_neutral + (1 - sum));
    return room;
  }

  // Z — 1.02: the recognised interval follows a change PPS itself made, so the Status shows what the decision did.
  function shiftKnown(S, forceId, deltaPils) {
    const k = S.security.known[forceId];
    if (k && deltaPils) k.pils_center = clip(k.pils_center + deltaPils, 0, 1);
  }

  // A direct move of loyalty from one share to another (Z — 1.02): at most what the first share holds; the sum stays 1.
  function moveLoyalty(S, force, from, to, delta) {
    const moved = Math.max(0, Math.min(delta, force[from]));
    force[from] -= moved;
    force[to] += moved;
    if (from === 'loyalty_pils') shiftKnown(S, force.id, -moved);
    if (to === 'loyalty_pils') shiftKnown(S, force.id, moved);
    return moved;
  }

  // Z — 1.02 (the card Sprawy wojskowe): the promotions reach the group most loyal to Piłsudski that still leans to him.
  function promotionTarget(S) {
    if (!S.security || !S.security.forces.length) return null;
    return S.security.forces.filter(f => f.loyalty_pils > 0.001).sort((a, b) => b.loyalty_pils - a.loyalty_pils || (a.id < b.id ? -1 : 1))[0] || null;
  }

  function promoteOfficers(Q, force, delta) {
    const S = Q.S;
    const moved = moveLoyalty(S, force, 'loyalty_pils', 'loyalty_legal', delta);
    S.history.reasons.push({t: Q.time, kind: 'officers_promoted', force_id: force.id, moved: round(moved, 4)});
    return moved;
  }

  // The executed control project: +0.05 of legal loyalty for its group (+0.025 for the limited reform), once per
  // scope of the reform; a nomination adds −0.05 readiness for two months and a real conflict +8 of pressure (P:
  // a nomination against a relation with Piłsudski below 40 is such a conflict).
  function armyControlled(Q, project, time) {
    const S = Q.S, t = time === undefined ? Q.time : time, key = 'army_control:' + (project.policy_choices.force_id || OVERSIGHT_FORCE);
    if (S.security.effects_applied.indexOf(key) >= 0) return 0;
    S.security.effects_applied.push(key);
    const force = forceOf(S, project.policy_choices.force_id || OVERSIGHT_FORCE);
    const delta = project.variant === 'limited_reform' ? 0.025 : 0.05;
    const moved = shiftLoyalty(force, 'loyalty_legal', delta);
    if (project.variant === 'personnel_changes') {
      force.modifiers.push({field: 'readiness', value: -0.05, from: t + 1, until: t + 3, source: project.id});
      if ((S.actors.relations.pilsudski || 0) < 40) politics.applyImpulse(Q, 'nomination_conflict:' + project.id, politics.IMPULSES.personal_conflict, 'personal_conflict');
    }
    S.history.reasons.push({t: t, kind: 'army_control', project_id: project.id, force_id: force.id, legal: round(force.loyalty_legal, 4)});
    return moved;
  }

  // ---- The agreement with Piłsudski (16.7; card 8.15) -------------------------------------------------------

  // P (16.7): the test profile of Piłsudski — army −2, institutions −2, the rest 0, weights 1 — and a demand of a
  // real named function with weight 3; the relation gates of the three concessions; their one-off effects.
  const PILS_PROFILE = Object.freeze({army: -2, institution: -2});
  const CONCESSIONS = Object.freeze({
    // Z — 1.02 (the user's decisions of 7 XI 2026): the inspectorate takes effect at once, without a vote, and moves the near and the
    // remote reserve towards Piłsudski by 0.05 each instead of 0.10 in one group; `forces` are the groups, `loyalty_limit` per group.
    // Z — 1.03: the one army; the military function +0.03 and the inspectorate +0.05 of loyalty to Piłsudski.
    military_function: {name: 'a military function under civilian control', relation: 40, relief: 12, pilsudczycy: -5, loyalty_limit: 0.03,
      forces: [ARMY], programme: {army: 0, institution: 0}, law: false},
    inspectorate: {name: 'an independent inspectorate with freer nominations', relation: 60, relief: 25, pilsudczycy: -8, centrum: 8,
      loyalty_limit: 0.05, forces: [ARMY], programme: {army: -2, institution: 0}, law: false},
    pils_premier: {name: 'Piłsudski as prime minister of a legal cabinet', relation: 65, relief: 20, pilsudczycy: -5, loyalty_limit: 0,
      programme: {army: 0, institution: 0}, law: false},
  });
  const CONCESSION_NAMES_PL = Object.freeze({military_function: 'funkcja wojskowa pod kontrolą cywilną',
    inspectorate: 'niezależny inspektorat ze swobodniejszymi nominacjami', pils_premier: 'Piłsudski jako premier legalnego gabinetu'});
  const concessionName = variant => L(CONCESSIONS[variant].name, CONCESSION_NAMES_PL[variant]);
  const REVIEW_MONTHS = 6;

  // Piłsudski's score of an offer (8.3 with his profile): 0.25 relation + 0.35 fit + 0.20 demands met + 0.10 PPS
  // credibility; the function demand (weight 3) is met by a real named function.
  function pilsScore(S, programme, functionMet) {
    let distance = 0, weights = 0;
    for (const topic of Object.keys(PILS_PROFILE)) { distance += Math.abs((programme[topic] || 0) - PILS_PROFILE[topic]); weights += 1; }
    distance += functionMet ? 0 : 4 * 3; weights += 3;
    const fit = 100 * (1 - distance / (4 * weights));
    return clip(0.25 * (S.actors.relations.pilsudski || 0) + 0.35 * fit + 0.20 * 100 + 0.10 * S.actors.pps.credibility, 0, 100);
  }

  function pilsAgreement(S) {
    const id = S.actors.pilsudski && S.actors.pilsudski.agreement_id;
    return id ? S.agreements[id] || null : null;
  }

  // The card is in the pool only with PPS in an active cabinet holding Military Affairs (8.15): toleration or a party
  // line do not open it; the premiership goes through the formation of a cabinet (8.8).
  function pilsCardAvailable(Q) {
    const S = Q.S;
    if (!ready(Q) || S.chapter.status === 'ended' || !S.cabinet || S.cabinet.status !== 'active') return false;
    if (government.formationPending(Q)) return false;
    // 16.7: during a started attempt the only decision about an offer is F9.
    if (S.coup.attempt_id !== null && ['attempt_declared', 'pps_stance', 'organization_commitment', 'execution_and_transport'].indexOf(S.coup.phase) >= 0) return false;
    // Z — 1.93 (decisions 2B and 3B of 13 XII 2026): not while Piłsudski is under house arrest and awaits the trial of his officers, and
    // not once his camp holds a post in the army (pilsPostHeld); pilsClosedReason says which.
    if (pilsClosedReason(S)) return false;
    return S.cabinet.partner_ids.indexOf('pps') >= 0 && S.cabinet.portfolios.reichswehr === 'pps';
  }

  // Z — 1.93 (decision 2B of 13 XII 2026, the user's note „jak już ktoś z piłsudczyków ma tam stanowisko, tj. w wojsku, to ta karta też
  // powinna zniknąć”): the camp of Piłsudski holds a post in the army — he himself with a military function or the inspectorate in force,
  // or, after the settlement of a coup that changed the cabinet, one of his generals at Military Affairs (S.actors.pilsudski.camp_post,
  // kept for the rest of the game).
  function pilsClosedReason(S) {
    if (pilsudskiArrested(S)) return L('Piłsudski is under house arrest.', 'Piłsudski przebywa w areszcie domowym.');
    if (pilsPostHeld(S)) return L('The camp of Piłsudski already holds a post in the army.', 'Sanacja ma już stanowisko w wojsku.');
    return '';
  }
  function pilsPostHeld(S) {
    const P = S.actors && S.actors.pilsudski;
    if (P && P.camp_post) return true;
    const a = pilsAgreement(S);
    return !!a && a.status === 'active' && (a.variant === 'military_function' || a.variant === 'inspectorate') && a.execution_started_at !== null;
  }

  // Z — 1.58 (decision 7 of 4 XII 2026): „Piłsudski premierem” is a card of the whole cabinet, not of Military Affairs. It comes to a PPS
  // that sits in a cabinet, in chapter I and on the path C, while Piłsudski is neither Naczelnik, nor premier, nor an agreed candidate. The
  // rules of the premiership stay those of 16.7: a relation of 65 and his score of 60, the candidate of the next formation of a cabinet,
  // and the relief (−20) only after his real appointment.
  function premierCardAvailable(Q) {
    const S = Q.S;
    if (!ready(Q) || S.chapter.status === 'ended' || !S.cabinet || S.cabinet.status !== 'active' || government.formationPending(Q)) return false;
    if (rules.chapterNumber(S) > 1 && !shadowLive(S)) return false;
    if (S.coup.attempt_id !== null && ['attempt_declared', 'pps_stance', 'organization_commitment', 'execution_and_transport'].indexOf(S.coup.phase) >= 0) return false;
    const head = Q.polish_presidency && Q.polish_presidency.current;
    if (head && head.holder_id === 'jozef_pilsudski') return false;
    return S.cabinet.partner_ids.indexOf('pps') >= 0 && S.cabinet.pm !== 'pilsudski' && !premierAwaiting(S);
  }

  // The coup is in its political crisis: the answer then costs no month (16.7).
  const inCrisis = S => S.coup && S.coup.phase === 'political_crisis';

  function concessionStatus(Q, variant) {
    const S = Q.S, spec = CONCESSIONS[variant], line = S.actors.pps.strategy.pils_influence;
    if (variant === 'pils_premier' && !premierCardAvailable(Q)) return no(L('Needs PPS in the cabinet while Piłsudski is not prime minister.', 'Wymaga PPS w rządzie, gdy Piłsudski nie jest premierem.'));
    if (variant !== 'pils_premier' && pilsClosedReason(S)) return no(pilsClosedReason(S));
    if (variant !== 'pils_premier' && !pilsCardAvailable(Q)) return no(L('Needs PPS in the cabinet with Military Affairs; toleration or a party line are not enough.', 'Wymaga PPS w gabinecie z resortem Spraw Wojskowych; tolerowanie ani linia partii nie wystarczą.'));
    if (variant === 'refuse') return OK;
    if (!spec) return no(L('Unknown concession.', 'Nieznane ustępstwo.'));
    if (!inCrisis(S) && !rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    const current = pilsAgreement(S);
    if (current && current.status === 'active' && current.variant === variant) return no(L('This concession is already agreed.', 'To ustępstwo jest już uzgodnione.'));
    // Z — 1.93 (decision 3B of 13 XII 2026, the user's note „Czemu tu potrzebujemy dobrych kontaktów z Piłsudskim?”): the military function
    // and the inspectorate need no relation; he takes the inspectorate always and may refuse the function (concessionChoose). The
    // premiership keeps its relation and his score.
    if (variant === 'pils_premier' && (S.actors.relations.pilsudski || 0) < spec.relation) return no(L('Needs a relation of ' + spec.relation + ' with Piłsudski.',
      'Nasze stosunki z Piłsudskim są zbyt chłodne.'));
    // 10.7 (Z — 0.33): the line limits the concessions, it does not gate the card.
    if (variant === 'inspectorate' && line === 'oppose_military_interference') return no(L('Our line opposes military interference: no autonomous military power.', 'Nasza linia sprzeciwia się ingerencji wojska: bez autonomicznej władzy wojskowej.'));
    if (variant === 'pils_premier' && current && current.status === 'active' && current.execution_started_at !== null) {
      return no(L('An agreement with Piłsudski is being executed; the premiership would be a second relief of the same crisis.', 'Porozumienie z Piłsudskim już obowiązuje.'));
    }
    if (variant !== 'pils_premier') return OK;
    // The premiership needs his score ≥60: a compromise despite a different constitutional ideal (16.7).
    const score = pilsScore(S, offerProgramme(S, variant), true);
    return score >= 60 ? OK : no(L('Piłsudski does not accept this concession (score ' + fmt(score) + ').', 'Piłsudski nie przyjmuje tego ustępstwa.'));
  }

  // Under the conditional line the inspectorate carries a clause of responsibility before the Sejm (P: institution +1).
  function offerProgramme(S, variant) {
    const programme = Object.assign({}, CONCESSIONS[variant].programme);
    if (variant === 'inspectorate' && S.actors.pps.strategy.pils_influence === 'conditional') programme.institution = 1;
    return programme;
  }

  // One commit: an own initiative costs 1 T, the answer in an open political crisis 0 T. The military function is
  // executed at once; the inspectorate needs its law, filed now; the premiership makes Piłsudski a candidate of the
  // one formation of a cabinet of 8.8 (P: the next one), which costs no second T. A change of variant renegotiates
  // the one agreement; the relief of pressure comes once per agreement and crisis.
  function concessionChoose(Q, variant) {
    const status = concessionStatus(Q, variant);
    if (!status.available) throw new Error('concessionChoose: ' + variant + ': ' + status.reason);
    const S = Q.S, t = Q.time;
    party.syncMirrors(Q);
    if (!inCrisis(S)) rules.commitMainAction(Q, 'government.pils_agreement.' + variant, {variant: variant});
    else S.history.actions.push({t: t, action_id: 'government.pils_agreement.' + variant, cost_t: 0});
    if (variant === 'refuse') {
      S.actors.pilsudski.history.push({t: t, kind: 'refused'});
      Q.pl_pils_result = L('PPS refuses concessions and offers a civilian cabinet. There is no free relief of pressure; a first new civil obligation may lower it once.',
        'PPS odmawia ustępstw i proponuje gabinet cywilny. Samo to nie uspokoi wojska; pomoże dopiero pierwszy konkretny krok w stronę cywilnej kontroli.');
      return null;
    }
    const spec = CONCESSIONS[variant];
    // Z — 1.93 (decision 3B): Piłsudski does not want to answer to a minister responsible to the Sejm, so he may refuse the function under
    // civilian control; the chance that he takes it is our relation with him (one recorded roll). A refusal changes nothing but the month.
    if (variant === 'military_function') {
      const chance = clip((S.actors.relations.pilsudski || 0) / 100, 0, 1);
      if (rules.roll(S, 'pils_function:t' + t) >= chance) {
        S.actors.pilsudski.history.push({t: t, kind: 'declined', variant: variant, chance: round(chance, 2)});
        Q.pl_pils_result = L('Piłsudski refuses a post under the oversight of the minister and the Sejm: he does not want to answer to a civilian power. Nothing changes.',
          'Piłsudski odrzuca stanowisko pod nadzorem ministra i Sejmu: nie chce podlegać władzy cywilnej. Nic się nie zmienia.');
        party.writeMirrors(Q);
        return null;
      }
    }
    let agreement = pilsAgreement(S);
    if (!agreement || agreement.status !== 'active') {
      const id = 'agr-pilsudski-' + (S.actors.pilsudski.history.length + 1) + '-t' + t;
      agreement = {id: id, kind: 'pilsudski', parties: ['pps', 'pilsudski'], cabinet_id: S.cabinet.id, signed_at: t, status: 'active',
        variant: variant, force_ids: spec.loyalty_limit > 0 ? (spec.forces || [OVERSIGHT_FORCE]).slice() : [], obligations: [], execution_started_at: null,
        review_at: null, open_breach: false, loyalty_moved: 0, tension: 0, warning_issued: false, ultimatum: null, extensions_used: 0,
        responsibility: {pps: 1}, response: null, history: [{t: t, kind: 'signed', variant: variant}]};
      S.agreements[id] = agreement;
      S.actors.pilsudski.agreement_id = id;
    } else {
      agreement.history.push({t: t, kind: 'renegotiated', from: agreement.variant, to: variant});
      agreement.variant = variant;
      for (const forceId of spec.loyalty_limit > 0 ? (spec.forces || [OVERSIGHT_FORCE]) : []) {
        if (agreement.force_ids.indexOf(forceId) < 0) agreement.force_ids.push(forceId);
      }
    }
    S.actors.pilsudski.history.push({t: t, kind: 'agreed', variant: variant, agreement_id: agreement.id});
    // Z — 1.02: the inspectorate is a decision of the ministry like the military function, in force at once (no vote).
    if (variant === 'military_function' || variant === 'inspectorate') executeAgreement(Q, agreement, t);
    else if (variant === 'pils_premier') {
      agreement.law_id = null;
      // Z — 1.58 (the user's answer A to part 7 of 4 XII 2026): the prime minister resigns at once and the formation of a cabinet opens, in
      // which PPS can name Piłsudski; the partners must agree, otherwise the crisis goes on as after any fall.
      const pm = S.cabinet.pm_name;
      government.cabinetFalls(Q, 'pils_premier');
      Q.pl_pils_result = L('Piłsudski accepts the premiership on the programme of a legal cabinet. Prime minister ' + pm + ' resigns, and on the card of ' +
        'the formation of the cabinet we can name Piłsudski prime minister, without a second action, if our partners agree. The army calms down when he is appointed.',
        'Piłsudski przyjmuje premierostwo na programie legalnego rządu. Premier ' + pm + ' podaje się do dymisji, a na karcie tworzenia rządu możemy ' +
        'wskazać Piłsudskiego na premiera, bez drugiej decyzji w tym miesiącu, jeśli zgodzą się nasi partnerzy. Wojsko uspokoi się, gdy zostanie premierem.');
    }
    party.writeMirrors(Q);
    return agreement;
  }

  // Stage 8 (P; 16.7 "an accepted cabinet executor", the B run of M02): a cabinet that accepted PPS's demand for a
  // compromise with Piłsudski carries it out as its own initiative of 17.16.4. It is the military function under
  // civilian control only; Piłsudski must accept it as on the card, and the relief, the review after 6 M and the
  // loyalty limit are the card's. A refusal voids the promise with its reason, without a breach.
  function cabinetConcession(Q, t, obligation, variant) {
    const S = Q.S, spec = CONCESSIONS[variant];
    const refuse = reason => {
      obligation.status = 'void';
      obligation.void_reason = reason;
      S.actors.pilsudski.history.push({t: t, kind: 'cabinet_compromise_refused', obligation_id: obligation.id, reason: reason});
      return {executed: false, reason: reason};
    };
    if (!spec || variant !== 'military_function') return refuse('only a military function under civilian control');
    const current = pilsAgreement(S);
    if (current && current.status === 'active') return refuse('an agreement with Piłsudski already exists');
    if ((S.actors.relations.pilsudski || 0) < spec.relation) return refuse('Piłsudski’s relation is below ' + spec.relation);
    const score = pilsScore(S, offerProgramme(S, variant), true);
    if (score < 60) return refuse('Piłsudski does not accept the compromise (score ' + fmtEn(score) + ')');
    party.syncMirrors(Q);
    const id = 'agr-pilsudski-' + (S.actors.pilsudski.history.length + 1) + '-t' + t;
    const agreement = {id: id, kind: 'pilsudski', parties: ['pps', 'pilsudski'], cabinet_id: S.cabinet.id, signed_at: t, status: 'active',
      variant: variant, force_ids: spec.loyalty_limit > 0 ? (spec.forces || [OVERSIGHT_FORCE]).slice() : [], obligations: [], execution_started_at: null,
      review_at: null, open_breach: false, loyalty_moved: 0, tension: 0, warning_issued: false, ultimatum: null, extensions_used: 0,
      responsibility: {pps: 0.5}, response: null, executor: 'cabinet', obligation_id: obligation.id,
      history: [{t: t, kind: 'signed', variant: variant, by: 'cabinet'}]};
    S.agreements[id] = agreement;
    S.actors.pilsudski.agreement_id = id;
    S.actors.pilsudski.history.push({t: t, kind: 'agreed', variant: variant, agreement_id: id, by: 'cabinet'});
    executeAgreement(Q, agreement, t);
    obligation.fulfillment = 1;
    obligation.last_checked = t;
    party.writeMirrors(Q);
    return {executed: true, agreement_id: id};
  }

  // The inspectorate needs the change of the law that sets its competences (16.7): PPS files it at once through
  // the procedure of 7.2; its execution starts when the law takes effect. A refused law ends the offer without
  // relief and without +8 — no culpable break.
  function fileInspectorate(Q, agreement, t) {
    const S = Q.S;
    const bill = projects.submitLaw(Q, {kind: 'pils_inspectorate', title: 'The competences of an independent inspectorate of the army',
      sponsor: 'pps', programme: offerProgramme(S, 'inspectorate')});
    agreement.law_id = bill.id;
    agreement.history.push({t: t, kind: 'law_filed', law_id: bill.id});
    if (bill.status === 'enacted') executeAgreement(Q, agreement, t);
    else if (bill.status === 'rejected') lawFailed(agreement, bill, t, Q);
    else Q.pl_pils_result = L('The law on the inspectorate passed the Sejm and goes to the Senate; its effects come when it takes effect.',
      'Ustawa o inspektoracie przeszła przez Sejm i trafia do Senatu; jej skutki nastąpią, gdy wejdzie w życie.');
    return bill;
  }

  function lawFailed(agreement, bill, t, Q) {
    agreement.status = 'failed';
    agreement.ended_at = t;
    agreement.history.push({t: t, kind: 'law_failed', law_id: bill.id, reason: bill.reason});
    if (Q) Q.pl_pils_result = L('The Sejm refused the law on the inspectorate (' + bill.reason + '): the offer ends without relief and without a new conflict.',
      'Sejm odrzucił ustawę o inspektoracie (' + rules.storedText(bill.reason) + '): oferta upada, ale nie wywołuje nowego konfliktu.');
  }

  // The start of execution (16.7): the relief of pressure once per agreement and once per crisis (the open military
  // case), the relation +4, the factions, and the nominations of the variant — at most its limit of loyalty to
  // Piłsudski in its groups, counted over the whole agreement, never repeated. A renegotiated variant executes its
  // nominations without a second relief. The executed agreement closes the military case it resolves.
  function executeAgreement(Q, agreement, t) {
    const S = Q.S, spec = CONCESSIONS[agreement.variant];
    if (agreement.execution_started_at === null) {
      agreement.execution_started_at = t;
      agreement.review_at = t + REVIEW_MONTHS;
    }
    const open = politics.openMilitaryCase(S);
    const crisisId = open ? open.id : 'no_case:' + agreement.id;
    // P: the relief, the relation and the Piłsudczycy's answer are Piłsudski's satisfaction with the agreement, once;
    // the Centrum objects to the inspectorate itself, so a renegotiated inspectorate still meets it, once.
    let small = '';
    if (!agreement.relief_applied && S.actors.pilsudski.relief_case_ids.indexOf(crisisId) < 0) {
      // Z — 1.02 (decision 3A): the smaller effects stay and the result names them.
      small = L(' Relations with Piłsudski improve (+4) and the Piłsudczycy of PPS calm down (' + spec.pilsudczycy + ').',
        ' Stosunki z Piłsudskim się poprawiają (+4), a piłsudczycy w PPS się uspokajają (' + spec.pilsudczycy + ').').replace(/\(-/g, '(−');
      agreement.relief_applied = true;
      S.actors.pilsudski.relief_case_ids.push(crisisId);
      politics.applyImpulse(Q, 'pils_agreement_relief:' + crisisId, -spec.relief, 'military_agreement_relief');
      government.changeRelation(Q, 'pilsudski', 4, 'pils_agreement:' + agreement.id);
      government.factionReactions(Q, [{faction: 'pilsudczycy', dissent: spec.pilsudczycy}],
        {id: 'pils_agreement:' + agreement.id + ':pilsudczycy', kind: 'pils_agreement', reverse: null});
    }
    const centrumCause = 'pils_agreement:' + agreement.id + ':centrum';
    if (spec.centrum && S.actors.pps.strategy.pils_influence !== 'support' && !S.actors.pps.reactions.some(r => r.cause === centrumCause)) {
      government.factionReactions(Q, [{faction: 'centrum', dissent: spec.centrum}], {id: centrumCause, kind: 'pils_agreement', reverse: null});
      small += L(' The Centrum of PPS protests (+' + spec.centrum + ').', ' Centrum w PPS protestuje (+' + spec.centrum + ').');
    }
    // Z — 1.02: the limit counts for each group over the whole agreement; an agreement of an older game counted one total.
    if (!agreement.loyalty_moved_by) {
      agreement.loyalty_moved_by = {};
      if (agreement.force_ids.length) agreement.loyalty_moved_by[agreement.force_ids[0]] = agreement.loyalty_moved || 0;
    }
    for (const forceId of agreement.force_ids) {
      const force = forceOf(S, forceId), limit = spec.loyalty_limit;
      const room = Math.max(0, limit - (agreement.loyalty_moved_by[forceId] || 0));
      if (room <= 0) continue;
      const before = force.loyalty_pils;
      const moved = shiftLoyalty(force, 'loyalty_pils', room);
      shiftKnown(S, forceId, force.loyalty_pils - before);
      agreement.loyalty_moved_by[forceId] = (agreement.loyalty_moved_by[forceId] || 0) + moved;
      agreement.loyalty_moved += moved;
    }
    if (open) politics.closeCase(Q, open.id, 'pils_agreement:' + agreement.id);
    agreement.history.push({t: t, kind: 'executed', variant: agreement.variant});
    Q.pl_pils_result = L('The agreement with Piłsudski is being executed: ' + spec.name + '. It is reviewed after six months.',
      'Porozumienie z Piłsudskim jest wykonywane: ' + concessionName(agreement.variant) + '. Przegląd nastąpi po sześciu miesiącach.') + small;
  }

  // The review after six months (16.8.1): an extension on unchanged terms scored ≥60 by Piłsudski, with the competent
  // executor, gives review_at + 6 without a new relief; a refused one lets the agreement expire, without +8. It is
  // decided in the settlement of the last month of the term, so the protection has no gap at review_at.
  function reviewAgreements(Q, t) {
    const S = Q.S, agreement = pilsAgreement(S);
    if (!agreement || agreement.status !== 'active' || agreement.review_at === null || t + 1 < agreement.review_at) return null;
    // Z — 1.80: the inspector elected by the Sejm holds his post for seven years.
    if (agreement.executor === 'sejm') {
      agreement.review_at += REVIEW_MONTHS;
      agreement.history.push({t: t, kind: 'extended', review_at: agreement.review_at, by: 'sejm'});
      return 'extended';
    }
    // The competent executor: PPS in the cabinet with Military Affairs; for the premiership, his own active cabinet; for
    // the compromise carried out by the cabinet (stage 8, 16.7), that same cabinet while it governs (decision A3).
    const competent = agreement.executor === 'cabinet' ? !!S.cabinet && S.cabinet.status === 'active' && S.cabinet.id === agreement.cabinet_id :
      agreement.variant === 'pils_premier' ? !!S.cabinet && S.cabinet.pm === 'pilsudski' && S.cabinet.status === 'active' :
      !!S.cabinet && S.cabinet.status === 'active' && S.cabinet.partner_ids.indexOf('pps') >= 0 && S.cabinet.portfolios.reichswehr === 'pps';
    const score = pilsScore(S, offerProgramme(S, agreement.variant), true);
    if (competent && score >= 60) {
      agreement.review_at += REVIEW_MONTHS;
      agreement.history.push({t: t, kind: 'extended', review_at: agreement.review_at});
      return 'extended';
    }
    agreement.status = 'expired';
    agreement.ended_at = t;
    agreement.history.push({t: t, kind: 'expired', competent: competent, score: round(score, 2)});
    return 'expired';
  }

  // A culpable break of the agreement (16.7): one personal-conflict impulse +8 and a case of the broken clause.
  function breakAgreement(Q, reason) {
    const S = Q.S, agreement = pilsAgreement(S);
    if (!agreement || agreement.status !== 'active') return false;
    agreement.status = 'breached';
    agreement.open_breach = true;
    agreement.history.push({t: Q.time, kind: 'breach', reason: reason || ''});
    politics.applyImpulse(Q, 'pils_agreement_breach:' + agreement.id, politics.IMPULSES.personal_conflict, 'personal_conflict');
    politics.openCase(Q, {id: 'military_breach:' + agreement.id, kind: 'military', subject: 'the broken agreement with Piłsudski'});
    return true;
  }

  // The protective agreement of 16.8.1 (`credibleStandDownAgreement`).
  function credibleStandDown(S, t) {
    const a = pilsAgreement(S);
    if (!a || a.status !== 'active' || a.execution_started_at === null || t < a.execution_started_at || a.open_breach) return false;
    if (a.variant === 'pils_premier') return !!S.cabinet && S.cabinet.pm === 'pilsudski' && S.cabinet.status === 'active';
    // Z — 1.58 (the user's answer A to part 4 of 4 XII 2026): on the path C an agreement holds the ultimatum off only until its first review
    // in chapter II, six months after the chapter or the agreement starts; its renewals no longer call the preparations off.
    if (shadowLive(S)) {
      const from = typeof S.chapter_two.started_at === 'number' ? S.chapter_two.started_at : (S.chapter_two.entered_at || 0);
      if (t >= Math.max(a.execution_started_at, from) + REVIEW_MONTHS) return false;
    }
    return t < a.review_at;
  }

  // ---- The coup F, profile coup_f_v1 (16.4–16.8, the approved solution of M08; card catalogue 9.15) -------------

  // The numbers are P of the approved structure (16.8, Z — 24 IX 2026); the army groups are synthetic. The mediator of
  // the game, the marshal of the Sejm, has a historical basis: Rataj mediated on the evening of 12 V 1926; the change of
  // cabinet corresponds to the cabinet of Bartel of 15 V 1926 (stage 8, 8f; HISTORICAL_SOURCES.md). The resolution below
  // is the engine of analysis/m08-coup-profile/check.cjs (`resolve`), made resumable at the one decision F9.
  const COUP_PROFILE_ID = 'coup_f_v1';
  const COUP_WINDOW_FROM = rules.timeOf(1926, 1); // Z — 1.40 (decision Z1 of 28 XI 2026): the window opens on 1 I 1926
  // Z — 1.40 (decisions Z1–Z3 of 28 XI 2026): a coup comes in 1926–1927, before the next election. About three months before it the
  // warning comes: when a coalition of the right (Chjeno-Piast) governs from January 1926, when the pressure reaches the political
  // crisis, or at the latest in October 1927, with the coup in January 1928. An agreement with Piłsudski or a very strong democracy
  // with the government's hold on the army calls the preparations off (1.35 stays): then the election closes the chapter.
  // Z — 1.49 (the user's decision and P2A of 29 XI 2026): chapter I ends at the latest with December 1926, so the window closes then — the
  // warning comes at the latest in September 1926 with the coup in December, and a countdown started later is shortened to December;
  // without a coup chapter I ends on 31 XII 1926 and the 1.40 rules of the latest coup pass to the path C of chapter II.
  const COUNTDOWN_MONTHS = 3;
  // Without the right in power only a very high pressure starts the preparations (a game value: the open military case alone brings
  // the pressure to the political crisis of 55 by the turn of 1926, so the coup is delayed when PPS keeps the cabinet alive).
  const COUNTDOWN_PRESSURE = 75;
  const COUP_WINDOW_TO = rules.timeOf(1926, 12);
  const COUP_DEADLINE_WARNING = rules.timeOf(1926, 9);
  const rightCoalition = S => !!S.cabinet && S.cabinet.status === 'active' && S.cabinet.configuration_id === 'chjeno_piast';
  function countdownTrigger(S, now) {
    // Z — 1.56 (decision 2A of 3 XII 2026): in chapter II only the path C has a coup ahead, with its own window.
    if (rules.chapterNumber(S) === 2) return shadowTrigger(S, now);
    if (now < COUP_WINDOW_FROM || now > COUP_WINDOW_TO) return null;
    if (rightCoalition(S)) return 'right_coalition';
    if (S.coup.pressure >= COUNTDOWN_PRESSURE) return 'pressure';
    if (now >= COUP_DEADLINE_WARNING) return 'deadline';
    return null;
  }
  const COUP_GATES = Object.freeze({crisis: 55, cancel: 40, attempt: 65, capacity: 30, cooldown: 3});
  const STANCE_SIDE = Object.freeze({support_pils: 'pils', defend_legal: 'legal', mediate: 'neutral'});
  const COMMITMENTS = Object.freeze(['none', 'rail', 'militia', 'both']);
  const COUP_OFFERS = Object.freeze([
    {id: 'coup.offer.military_function', army: 0, institution: 0, fn: 2, removal: -2, cabinet: 2, keeps_cabinet: true, needs_sejm: false},
    {id: 'coup.offer.inspectorate_law', army: -2, institution: 0, fn: 2, removal: -2, cabinet: 2, keeps_cabinet: true, needs_sejm: true},
    {id: 'coup.offer.cabinet_change', army: -1, institution: 0, fn: 2, removal: 2, cabinet: -2, keeps_cabinet: false, needs_sejm: false},
  ]);

  const oppSide = side => (side === 'pils' ? 'legal' : 'pils');

  // ---- The coup in one comparison (Z — 1.03, the user's decisions 1B, 2B, 3B and 4A of 7 XI 2026; P) ---------------------
  // As the March on Berlin of the German original: the forces of the two sides are compared once. The army is one body; a
  // hidden draw decides how many of the officers loyal to each side really move (80–120%), and the player never sees it. The
  // organisations of PPS join the side it supports: the Milicja with 1.5 times its force of 13.3, and the strike of the
  // railway workers that holds back the trains of the other side. A side with 1.2 times the force of the other wins; between
  // them the two sides reach a settlement while the institutions still work, else the conflict drags on.
  // Z — 1.35: the hidden turnout of each side between 0.70 and 1.30 (0.80–1.20 until 1.34), a victory from 1.15 times the other side.
  const COUP_TURNOUT = Object.freeze({low: 0.70, span: 0.60});
  const COUP_VICTORY = 1.15;
  const COUP_SETTLEMENT_DEMOCRACY = 45;
  const MILITIA_COUP_FACTOR = 1.5;
  // Z — 1.35 (decision D2A): only strong organisations count in the fighting — the railway workers with a union of large reach (70)
  // and readiness (40), whose strike then holds back up to 20% of the other side; the Milicja only as Akcja Socjalistyczna with 500
  // members or more. A weaker call changes nothing in the fighting (the strike of a weak union still costs the other side nothing).
  // Calibrated on 22 attempts of the test campaigns: defending the government, strong railway workers alone turn about a third of
  // the victories of Piłsudski, Akcja Socjalistyczna alone a quarter, both about four in five (to a compromise or a victory).
  const STRIKE_FACTOR = 1 / 150, STRIKE_CAP = 0.20;
  const RAIL_STRONG = Object.freeze({reach: 70, readiness: 40});
  const MILITIA_STRONG = Object.freeze({stage: 2, members: 500});
  const railStrong = S => !!S.unions && !!S.unions.rail && S.unions.rail.reach >= RAIL_STRONG.reach && S.unions.rail.readiness >= RAIL_STRONG.readiness;
  // Z — 1.81 (the user's decision D3 A of 12 XII 2026): a Milicja armed on the card of the army oversight counts in the fighting from 400
  // members, before it becomes Akcja Socjalistyczna (P); handing over the weapons (follow-up 13) ends it.
  const MILITIA_ARMED = 400;
  const militiaArmed = S => !!S.militia && !!S.militia.armed && !S.militia.banned && S.militia.stage !== MILITIA_STRONG.stage && S.militia.strength >= MILITIA_ARMED;
  const militiaStrong = S => !!S.militia && ((S.militia.stage === MILITIA_STRONG.stage && S.militia.strength >= MILITIA_STRONG.members) || militiaArmed(S));
  // Z — 1.35 (decision D4A): when no side prevails clearly and no settlement can be made, the stronger side wins after weeks of
  // fighting, with greater destruction and more victims (6 rounds of losses instead of 2).
  const LONG_FIGHT_ROUNDS = 6;
  // Z — 1.59 (decision 2 of 4 XII 2026: Piłsudski should win about three in five when PPS defends): in the coup in the Sejm of chapter II a
  // PPS that defends the government brings the workers of Warsaw into the streets beside the defenders of the Sejm, and the side of the
  // government counts 1.3 times its force (a gameplay simplification). Calibrated on the 44 games of the path C rejecting the ultimatum and
  // defending with the Milicja: Piłsudski won 40 without it, about 58% with it; without the defence of PPS nothing changes.
  const SEJM_DEFENCE = 1.3;

  // cfg: strength, readiness, command, loyalty {pils, legal}, turnout {pils, legal}, stance ('pils'|'legal'|'neutral'), militia_F,
  // rail_base, settlement (institutions able to carry one), offers (feasible ids), objective {pils, legal}, no_pps (the
  // counterfactual without the organisations of PPS).
  function resolveCoup(cfg) {
    const army = Math.max(0, cfg.strength) * cfg.readiness * cfg.command;
    const F = {pils: army * cfg.loyalty.pils * cfg.turnout.pils, legal: army * cfg.loyalty.legal * cfg.turnout.legal};
    const side = cfg.stance === 'pils' || cfg.stance === 'legal' ? cfg.stance : null;
    const fighting = !cfg.no_pps && !!side;
    const militiaF = fighting ? (cfg.militia_F || 0) * MILITIA_COUP_FACTOR : 0;
    const strike = fighting && cfg.rail_strong !== false ? Math.min(STRIKE_CAP, (cfg.rail_base || 0) * STRIKE_FACTOR) : 0;
    if (fighting) {
      F[side] += militiaF;
      F[oppSide(side)] *= 1 - strike;
      if (side === 'legal' && cfg.sejm_defence > 1) F.legal *= cfg.sejm_defence;
    }
    // No force on either side is no military advantage of anyone.
    const ratio = F.legal > 0 ? F.pils / F.legal : F.pils > 0 ? Infinity : 1;
    let outcome, offer = null, long = false;
    if (ratio >= COUP_VICTORY && cfg.objective.pils) outcome = 'pils_victory';
    else if (ratio <= 1 / COUP_VICTORY && cfg.objective.legal) outcome = 'legal_victory';
    else if (cfg.settlement && cfg.offers.length) {
      outcome = 'constitutional_compromise';
      const prefer = F.pils >= F.legal ? 'coup.offer.cabinet_change' : 'coup.offer.inspectorate_law';
      offer = cfg.offers.indexOf(prefer) >= 0 ? prefer : cfg.offers[0];
    } else {
      // A tie leaves the government in place: nobody prevailed.
      outcome = F.pils > F.legal ? 'pils_victory' : 'legal_victory';
      long = true;
    }
    return {stance: cfg.stance || null, fighting: fighting, F: {pils: round(F.pils, 6), legal: round(F.legal, 6)}, ratio: round(ratio, 6),
      militia_F: round(militiaF, 6), strike: round(strike, 6), outcome: outcome, offer: offer, long: long, fought: long ? LONG_FIGHT_ROUNDS : 2};
  }

  // 16.8.7: the outcomes ordered by the benefit of the side PPS supports.
  const COUP_RANK = Object.freeze({
    pils: {pils_victory: 3, constitutional_compromise: 2, prolonged_conflict: 1, legal_victory: 0},
    legal: {legal_victory: 3, constitutional_compromise: 2, prolonged_conflict: 1, pils_victory: 0},
  });

  // The contribution of PPS: the same draw without its organisations (16.8.7).
  function contributionOf(res, without) {
    if (res.stance !== 'pils' && res.stance !== 'legal') return 'none';
    const rank = COUP_RANK[res.stance];
    if (rank[res.outcome] > rank[without.outcome]) return 'decisive';
    if (rank[res.outcome] < rank[without.outcome]) return 'adverse';
    return 'none';
  }

  // ---- The coup in the game: gates, F3–F11 --------------------------------------------------------------------

  const coupRecord = S => S.coup.attempt || null;

  function hasOverdueClause(a, t) {
    return (a.obligations || []).some(o => o.due_at !== null && o.due_at !== undefined && o.due_at < t && o.status !== 'fulfilled' && o.fulfillment < 1);
  }

  // 16.8.1: a force ready to strike (Z — 1.03: at least a quarter of the army follows Piłsudski); the window from 1 III 1926.
  const STRIKE_FORCE_SHARE = 0.25;
  function initialStrikeForce(S, t) {
    const democracy = S.politics ? S.politics.democracy : 60;
    return S.security.forces.some(f => effectiveLoyalty(f, democracy).pils >= STRIKE_FORCE_SHARE && readinessOf(f, t) >= 0.50 &&
      f.base_strength_F - f.losses_F > 0);
  }

  // Z — 1.35 (decision D3A of 25 XI 2026): Piłsudski does not dare when democracy is very high (80) and the government clearly controls
  // the army — at least two of its steps (the law on the oversight of the army, the army subordinated to the minister, promotions of
  // officers loyal to the government) and an army more loyal to the government than to Piłsudski.
  const DETERRENCE = Object.freeze({democracy: 80, steps: 2});
  function controlSteps(S) {
    const steps = new Set();
    for (const r of (S.history && S.history.reasons) || []) {
      if (r.kind === 'army_control') steps.add('oversight');
      else if (r.kind === 'officers_promoted' && r.moved > 0) steps.add('promotion');
      else if (r.kind === 'relation' && /^pils_subordinate:/.test(r.reason || '')) steps.add('subordination');
    }
    return Array.from(steps).sort();
  }
  function coupDeterred(S) {
    const democracy = S.politics ? S.politics.democracy : 60, army = forceOf(S, ARMY);
    if (!army || democracy < DETERRENCE.democracy || controlSteps(S).length < DETERRENCE.steps) return false;
    return army.loyalty_legal > effectiveLoyalty(army, democracy).pils;
  }
  function coupGates(Q, now) {
    const S = Q.S, C = S.coup, a = pilsAgreement(S);
    const standDown = credibleStandDown(S, now) && !(a && hasOverdueClause(a, now));
    const g = {pressure: C.pressure >= COUP_GATES.attempt, capacity: capacity(S, now) >= COUP_GATES.capacity,
      window: now >= COUP_WINDOW_FROM && initialStrikeForce(S, now), stand_down: standDown,
      active: C.attempt_id !== null && C.phase !== 'resolved', cooldown: now < C.next_attempt_available_at, deterred: coupDeterred(S)};
    g.allowed = g.pressure && g.capacity && g.window && !g.stand_down && !g.active && !g.cooldown && !g.deterred;
    return g;
  }

  // The gate check of 4.2 step 8, after the pressure of this month: pressure ≥55 is a political crisis, a protective
  // agreement at work or pressure below 40 calls the preparations off (3 M before a new attempt); all the gates of
  // 16.2 declare the attempt — a jump of pressure passes through the political crisis in one check.
  function checkCoupGates(Q, t) {
    const S = Q.S, C = S.coup, now = t + 1;
    if (S.chapter.status === 'ended' || (C.attempt_id !== null && C.phase !== 'resolved')) return C.phase;
    if (C.phase === 'resolved') return C.phase;
    C.log = C.log || [];
    const standDown = credibleStandDown(S, now);
    const deterred = coupDeterred(S);
    if (deterred && !C.deterred_at) C.deterred_at = t;
    // Z — 1.40: the preparations (the political crisis) run for three months from the warning; only an agreement or a deterring
    // democracy calls them off — no longer a fall of the pressure.
    if (C.phase === 'political_crisis' && (standDown || deterred)) {
      C.phase = 'dormant';
      C.countdown = null;
      C.next_attempt_available_at = now + COUP_GATES.cooldown;
      C.log.push({t: t, kind: 'preparations_called_off', reason: standDown ? 'protective_agreement' : 'deterred',
        next_attempt_available_at: now + COUP_GATES.cooldown});
      return C.phase;
    }
    if (C.phase === 'dormant' && !standDown && !deterred && now >= (C.next_attempt_available_at || 0)) {
      const trigger = countdownTrigger(S, now);
      if (trigger) {
        const second = rules.chapterNumber(S) === 2;
        C.phase = 'political_crisis';
        C.countdown = {started_at: t, due_at: Math.min(second ? (shadowThreat(S) ? SHADOW_LATE_COUP_LAST : SHADOW_COUP_LAST) : COUP_WINDOW_TO, now + COUNTDOWN_MONTHS), trigger: trigger};
        C.log.push({t: t, kind: 'political_crisis', pressure: round(C.pressure, 4), trigger: trigger, due_at: C.countdown.due_at});
        // Z — 1.56 (decision 3A): on the path C the ultimatum of Piłsudski takes the place of the warning.
        if (second) S.politics.due.polish_event_shadow_ultimatum = 'ultimatum:t' + t;
        else S.politics.due.polish_event_coup_warning = 'warning:t' + t;
      }
    }
    if (C.phase === 'political_crisis' && C.countdown && now >= C.countdown.due_at) declareAttempt(Q, now, coupGates(Q, now));
    return C.phase;
  }

  function declareAttempt(Q, now, gates) {
    const S = Q.S, C = S.coup;
    const n = (C.log || []).filter(e => e.kind === 'attempt_declared').length + 1;
    C.attempt_id = 'coup-' + n + '-t' + now;
    C.phase = 'attempt_declared';
    C.stance = null;
    C.commitments = [];
    C.round = 0;
    C.outcome = null;
    C.f9 = null;
    C.settlement = null;
    C.pps_contribution = null;
    C.concessions_to_pps = [];
    C.effects_complete = false;
    const democracy = S.politics.democracy;
    C.attempt = {id: C.attempt_id, profile_id: COUP_PROFILE_ID, declared_at: now, democracy: democracy,
      loyalty_shift: round(clip(0.0025 * (democracy - 60), -0.10, 0.10), 6), pressure: round(C.pressure, 4), capacity: round(capacity(S, now), 4),
      known: knownView(S), stance: null, commitment: null, factions: null, organisations: null, sides: null, rolls: {}, resolution: null,
      counterfactual: null, effects: null, continuation_requirements: []};
    C.log.push({t: now, kind: 'attempt_declared', attempt_id: C.attempt_id, gates: gates});
    return C.attempt;
  }

  // ---- Z — 1.48 (decisions H1A, H2B, P1A, P2A, P3A of 28–29 XI 2026): the historical coup for a game started from chapter II ---------
  // After the historical course of chapter I has been played to April 1926, the coup comes in May 1926 as it happened: PPS backs Piłsudski
  // and the union of the railway workers is called (P2A), and Piłsudski wins — the draws of the turnout are fixed in his favour, and a
  // different outcome is an error of the build. Returns the attempt; the chapter then ends with its balance (PolishInstitutions).
  function historicalCoup(Q) {
    return scriptedCoup(Q, {stance: 'support_pils', winner: 'pils', commit: ['rail'], historical: true});
  }
  // Z — 1.54: a coup with a fixed stance of PPS and a fixed winner (the draws of the turnout are set), for the historical start and for the
  // tests and probes of the path L. spec.commit lists the commitments to try in order ('rail', 'militia', 'both', ...), then 'none'.
  function scriptedCoup(Q, spec) {
    const S = Q.S, C = S.coup, now = Q.time;
    if (S.chapter.status === 'ended' || (C.attempt_id !== null && C.phase !== 'resolved')) throw new Error('scriptedCoup: the chapter has ended or a coup runs');
    const A = declareAttempt(Q, now, {historical: !!spec.historical});
    coupBegin(Q);
    coupStance(Q, spec.stance);
    const pils = spec.winner === 'pils';
    S.rng.rolls['coup_' + C.attempt_id + ':pils:turnout'] = pils ? 0.999 : 0;
    S.rng.rolls['coup_' + C.attempt_id + ':legal:turnout'] = pils ? 0 : 0.999;
    const commit = (spec.commit || []).filter(c => coupCommitStatus(Q, c).available)[0] || 'none';
    coupCommit(Q, commit);
    if (C.outcome !== spec.winner + '_victory' || !C.effects_complete) throw new Error('scriptedCoup: the outcome failed (' + C.outcome + ')');
    return A;
  }
  // The facts after the coup: the President and the cabinet resigned, the Marshal of the Sejm Maciej Rataj acts as President, and he
  // appointed the cabinet of Kazimierz Bartel, which PPS backs from outside (PL-MAY-COUP-1926-COURSE, PL-POST-COUP-1926-PPS).
  function historicalAfterCoup(Q) {
    const S = Q.S;
    const outgoing = {president: Q.polish_presidency && Q.polish_presidency.current ? Q.polish_presidency.current.holder_name : null,
      premier: Q.chancellor || null};
    Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: 'maciej_rataj', holder_name: 'Maciej Rataj', status: 'acting', since: '1926-05-15'};
    government.historicalCabinet(Q, {id: 'bartel', pm: 'bartel', pm_name: 'Kazimierz Bartel', pps_mode: 'external_support', supporters: ['pps'],
      basis: 'acting_president', end_reason: 'coup'});
    // Z — 1.49: the historical start enters chapter II on the path of Sanacja like a continued game; the start page tells the course of the
    // fighting, so the balance of the coup is not shown again, and the first decision is the card of the cabinet of the camp of Piłsudski.
    S.chapter_two = null;
    const record = chapterTwoEnter(Q, {historical: true});
    record.outgoing_president = outgoing.president;
    record.outgoing_premier = outgoing.premier;
    return S.cabinet;
  }

  // ---- Z — 1.49 (decisions K1–K10 and P1A–P6A of 29 XI 2026; docs/POLISH_CHAPTER2_OUTLINE.md): the entry of chapter II ------------------
  // Chapter I ends with the outcome of the coup or at the latest with December 1926 (PolishInstitutions.endChapterIfDue). The button
  // Chapter II of the balance enters chapter II once: its path follows the outcome of the coup — S (Sanacja) after a victory of Piłsudski,
  // L after a victory of the legal government, C (Piłsudski in the shadow) after a compromise or without a coup (K1A); the state after the
  // coup is set, the characteristics get points for the part PPS took in the fighting (K9A, P4A), and the hidden strength of the camp of
  // Piłsudski and leverage of PPS are counted (K2A: never shown as numbers). The pages of the entry: the balance of the coup (P5B, in
  // words), the opening of January 1927 without a coup (P6A), the card of the cabinet of the camp of Piłsudski on the path S (the user's
  // answer to P3), then "in preparation" — month-by-month play in chapter II comes with the content of each path (P1A: 1.50 S, 1.54 L,
  // 1.55 C).
  const CHAPTER_TWO_PATHS = Object.freeze({pils_victory: 'S', legal_victory: 'L', constitutional_compromise: 'C', prolonged_conflict: 'C'});
  // P4A: +4 for an organisation PPS used in the fighting, +3 for the side it took; neutrality builds nothing (the user's notes).
  const COUP_SEEDS = Object.freeze({militia: Object.freeze(['militarism', 4]), rail: Object.freeze(['unionism', 4]),
    pils: Object.freeze(['radicalism', 3]), legal: Object.freeze(['reformism', 3])});
  const isoMonth = t => rules.yearOf(t) + '-' + String(rules.monthOf(t)).padStart(2, '0');

  function chapterTwoPath(S) {
    const C = S.coup || {};
    const resolved = C.attempt_id !== null && C.attempt_id !== undefined && C.phase === 'resolved' && !!C.outcome && !!C.effects_complete;
    if (resolved && CHAPTER_TWO_PATHS[C.outcome]) return {path: CHAPTER_TWO_PATHS[C.outcome], variant: C.outcome === 'pils_victory' ||
      C.outcome === 'legal_victory' ? C.outcome : 'compromise'};
    return {path: 'C', variant: 'no_coup'};
  }

  // What PPS used on its side: the Milicja that executed the call, the strike of the railway workers in the fighting.
  function coupUse(S) {
    const C = S.coup || {}, A = C.attempt || {}, res = A.resolution || {}, orgs = A.organisations || {};
    const side = res.stance === 'pils' || res.stance === 'legal' ? res.stance : null;
    return {side: side, militia: !!(side && orgs.militia && orgs.militia.executing > 0), rail: !!(side && orgs.rail && orgs.rail.base > 0 && res.fighting),
      militia_lost: (A.effects && A.effects.militia_lost) || 0, long: !!res.long};
  }

  function coupSeeds(Q) {
    const S = Q.S, C = S.coup, use = coupUse(S);
    if (!use.side || !C.effects_complete) return [];
    const list = [];
    if (use.militia) list.push(COUP_SEEDS.militia);
    if (use.rail) list.push(COUP_SEEDS.rail);
    list.push(COUP_SEEDS[use.side]);
    return list.map(seed => ({id: seed[0], points: rules.seedProfile(Q, seed[0], seed[1], 'coup:' + C.attempt_id)}));
  }

  // K2A: the strength of the camp of Piłsudski, 0–100 (P): the army's loyalty to him, the times (good times help the power) and a weak
  // Sejm. Later releases add his seats and the President.
  function sanacjaStrength(Q) {
    const S = Q.S, army = forceOf(S, ARMY), P = S.politics || {};
    const economy = globalThis.PolishEconomy;
    const climate = economy && economy.governmentClimate && S.economy ? economy.governmentClimate(S.economy, Q.time).kind : 'stagnation';
    const authority = typeof P.parliament_authority === 'number' ? P.parliament_authority : 60;
    const loyalty = army ? army.loyalty_pils : 0.5;
    // Z — 1.50: the President on the side of the camp (+5) or of the right (−10), and its time in power, +1 for each half-year to +6.
    const record = S.chapter_two, president = record && record.president ? record.president.side : null;
    const months = record && typeof record.started_at === 'number' ? Math.max(0, Q.time - pathStart(S)) : 0;
    // Z — 1.51: the club of BBWR, +1 for each 2% of the seats above 20%, −1 for each 2% below (P).
    const bbwr = (S.parliament.clubs || []).filter(c => c.id === 'bbwr').reduce((n, c) => n + c.seats, 0);
    const club = bbwr > 0 ? (100 * bbwr / 444 - 20) / 2 : 0;
    // Z — 1.53 (G6A): an armed resistance that forced the camp to give way weakens it by 10.
    const setback = record && record.setback ? record.setback : 0;
    return round(clip(30 + 40 * loyalty + (climate === 'growth' ? 10 : climate === 'crisis' ? -10 : 0) + 0.25 * (60 - authority) +
      (president === 'sanacja' ? 5 : president === 'right' ? -10 : 0) + Math.min(6, Math.floor(months / 6)) + clip(club, -10, 10) - setback, 0, 100), 2);
  }

  // K2A: the leverage of PPS towards the camp of Piłsudski, 0–100 (P): its club, a decisive part in his victory, the organisations it
  // used for him, and the relation with him.
  function ppsLeverage(Q) {
    const S = Q.S, C = S.coup || {}, use = coupUse(S);
    const seats = (S.parliament.clubs || []).filter(c => c.id === 'pps').reduce((n, c) => n + c.seats, 0);
    const relation = typeof S.actors.relations.pilsudski === 'number' ? S.actors.relations.pilsudski : 50;
    const forHim = use.side === 'pils';
    // Z — 1.56 (the user's answer to 5): Piłsudski in power without a coup has to reckon with PPS more (+15, P).
    const peaceful = S.chapter_two && S.chapter_two.peaceful ? SHADOW_LEVERAGE : 0;
    return round(clip(0.25 * clip(100 * seats / (0.30 * 444), 0, 100) + (forHim && C.pps_contribution === 'decisive' ? 40 : 0) +
      (forHim && (use.militia || use.rail) ? 15 : 0) + 0.5 * (relation - 50) + peaceful, 0, 100), 2);
  }

  // Z — 1.50 (decision Q5A of 29 XI 2026): a second route — a club of at least 50 deputies with a relation of at least 80 to Piłsudski.
  const STRONG_CLUB = Object.freeze({seats: 50, relation: 80});
  function sanacjaNeedsPPS(Q) {
    const S = Q.S;
    if (ppsLeverage(Q) >= sanacjaStrength(Q)) return true;
    const seats = (S.parliament.clubs || []).filter(c => c.id === 'pps').reduce((n, c) => n + c.seats, 0);
    return seats >= STRONG_CLUB.seats && (S.actors.relations.pilsudski || 0) >= STRONG_CLUB.relation;
  }

  // The army stands with the power that came out of the coup: no pressure towards another coup and no open military case (P).
  function standDownArmy(Q, how) {
    const S = Q.S;
    S.coup.pressure = 0;
    S.coup.mood = 0;
    S.coup.mood_change = null;
    for (let open = politics.openMilitaryCase(S); open; open = politics.openMilitaryCase(S)) politics.closeCase(Q, open.id, how);
  }

  // S after a victory of Piłsudski in a continued game: the President and the cabinet resign, the Marshal of the Sejm acts as President and
  // entrusts the cabinet to Kazimierz Bartel, as on 15 V 1926 (PL-MAY-COUP-1926-COURSE); its date and the PPS stance follow the game (P).
  function afterPilsVictory(Q, record) {
    const S = Q.S, speaker = S.parliament.speaker;
    record.outgoing_president = Q.polish_presidency && Q.polish_presidency.current ? Q.polish_presidency.current.holder_name : null;
    record.outgoing_premier = Q.chancellor || null;
    if (Q.polish_presidency) {
      Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: speaker ? speaker.person_id : 'marszalek_sejmu',
        holder_name: speaker ? speaker.name : L('the Marshal of the Sejm', 'marszałek Sejmu'), status: 'acting', since: isoMonth(Q.time)};
    }
    // Until the card of the cabinet PPS has no position towards it: the card is the first page after the balance.
    government.historicalCabinet(Q, {id: 'bartel', pm: 'bartel', pm_name: 'Kazimierz Bartel', pps_mode: 'opposition', supporters: [],
      basis: 'acting_president', end_reason: 'coup'});
  }

  function chapterTwoEnter(Q, opts) {
    const S = Q.S;
    if (S.chapter_two && S.chapter_two.number === 2) return S.chapter_two;
    if (!S.chapter || S.chapter.status !== 'ended') throw new Error('chapterTwoEnter: chapter I has not ended');
    // A historical start of 1.48 already carries the state after the coup.
    const historical = !!(opts && opts.historical) || !!(S.chapter_two && S.chapter_two.start === 'historical');
    const route = chapterTwoPath(S), now = Q.time;
    const record = {number: 2, path: route.path, variant: historical ? 'historical' : route.variant, entered_at: now,
      coup_id: route.variant === 'no_coup' ? null : S.coup.attempt_id, seeds: [], government_choice: null, bilans_seen: historical,
      opening_seen: false, pilsudski: null, outgoing_president: null, outgoing_premier: null, strength: null, leverage: null};
    S.chapter_two = record;
    if (record.path === 'S' && !historical) afterPilsVictory(Q, record);
    if (record.path === 'L') record.pilsudski = 'house_arrest';
    if (record.path === 'S' || record.path === 'L') standDownArmy(Q, 'chapter_two:' + record.path);
    if (record.path === 'L') afterLegalVictory(Q, record);
    record.seeds = coupSeeds(Q);
    record.strength = sanacjaStrength(Q);
    record.leverage = ppsLeverage(Q);
    S.history.reasons.push({t: now, kind: 'chapter_two', path: record.path, variant: record.variant, seeds: copy(record.seeds)});
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    return record;
  }

  // The next page of the entry: the balance of a coup, the opening without one, the card of the cabinet on the path S, then the page in
  // preparation. The first call enters chapter II.
  function chapterTwoNext(Q) {
    const S = Q.S;
    if (!S || !S.chapter) return 'wait';
    // Z — 1.50: chapter II under way on the path S is played month by month until the pause of November 1927.
    // Z — 1.53: after the balance of chapter II comes the page of chapter III in preparation.
    // Z — 1.54: the path L pauses after the election of 1928 and the new cabinet (the rest of the path comes in 1.55).
    // Z — 1.97: after the balance of chapter II comes chapter III (PolishSecurity.chapterThreeNext).
    if (rules.chapterNumber(S) >= 3) return 'three';
    if (rules.chapterNumber(S) === 2) {
      if (S.chapter.status === 'ended') return 'three';
      // Z — 1.56: the pages of the entry after the path C turned into S or L.
      const page = shadowEntryPage(Q), sw = S.chapter_two && S.chapter_two.switch;
      if (page) return page;
      if (sw && !sw.done) { sw.done = true; sw.done_at = Q.time; }
      return legalPauseDue(Q) ? 'legal_pause' : 'play';
    }
    if (S.chapter.status !== 'ended') return 'wait';
    const record = chapterTwoEnter(Q);
    if (record.variant === 'no_coup') {
      if (!record.opening_seen) return 'opening';
    } else if (!record.bilans_seen) return 'bilans';
    if (record.path === 'S') {
      if (!record.government_choice) return 'government';
      if (!record.president || !record.president.winner) return 'president';
      chapterTwoStart(Q);
      return chapterTwoPauseDue(Q) ? 'pause' : 'play';
    }
    // Z — 1.54: on the path L the page of the cabinet after the coup, then month-by-month play.
    if (record.path === 'L') {
      if (!record.government_choice) return 'legal';
      chapterTwoStart(Q);
      return 'play';
    }
    // Z — 1.56 (1A): the path C is played month by month from the page of the balance or of the opening.
    chapterTwoStart(Q);
    return 'play';
  }

  // P5B: the balance of the coup in words — the course and its outcome, the toll, the part of PPS and what it built in the party.
  // Z — 1.75 (decision 5A of 10 XII 2026): three short paragraphs on what changed, without the march on Warsaw and the talk on the bridge
  // (the page of the outcome tells them), without the sentence on the characteristics, and with days of fighting rather than two days.
  function chapterTwoBilansView(Q) {
    const S = Q.S, record = chapterTwoEnter(Q), C = S.coup, A = C.attempt || {}, res = A.resolution || {}, use = coupUse(S);
    const when = rules.monthYear(A.declared_at === undefined ? Q.time : A.declared_at, 'gen');
    const speaker = S.parliament.speaker ? S.parliament.speaker.name : null;
    // Z — 1.56: the second coup of the path C was a coup in the Sejm.
    const second = !!record.switch && record.switch.via === 'coup';
    // Z — 1.95 (the user's note of 14 XII 2026): „ze stycznia”, „ze września”, otherwise „z”.
    const fromWhen = PL() ? fromMonth(when) + ' roku' : when;
    const coup = second ? L('The coup in the Sejm of ' + when, 'Zamach w Sejmie ' + fromWhen) : L('The coup of ' + when, 'Przewrót ' + fromWhen);
    if (record.path === 'S') {
      Q.pl_c2_b_course = L(coup + ' ended in the victory of Piłsudski: the premier and the President resigned, and the Marshal of the Sejm' + (speaker ? ', ' + speaker + ',' : '') + ' took over the duties of the President.',
        coup + ' zakończył się zwycięstwem Piłsudskiego: premier i prezydent podali się do dymisji, a obowiązki prezydenta przejął marszałek Sejmu' + (speaker ? ' ' + speaker : '') + '.');
    } else if (record.path === 'L') {
      Q.pl_c2_b_course = L(coup + ' failed: the legal government kept power, Józef Piłsudski is under house arrest in Sulejówek, and many of his officers await trial.',
        coup + ' się nie powiódł: legalny rząd utrzymał władzę, Józef Piłsudski trafił do aresztu domowego w Sulejówku, a wielu jego oficerów czeka na sąd.');
    } else {
      // Z — 1.95 (the user's note „Fatalny opis” and decision 8A of 14 XII 2026): the settlement in whole sentences, with the side that
      // dictated its terms.
      const terms = SETTLEMENT_BILANS[C.settlement];
      const edge = settlementEdge(C, res);
      Q.pl_c2_b_course = L(coup + ' ended in a settlement negotiated by the Marshal of the Sejm' + (speaker ? ', ' + speaker : '') + '. ' + (edge ? edge[0] + ' ' : '') +
        (terms ? terms[0] + ' ' : '') + 'Both sides accepted an amnesty, and nobody will be punished for taking part. The President kept his office, and the elections to the Sejm will be held on time.',
        coup + ' zakończył się ugodą, którą wynegocjował marszałek Sejmu' + (speaker ? ' ' + speaker : '') + '. ' + (edge ? edge[1] + ' ' : '') +
        (terms ? terms[1] + ' ' : '') + 'Obie strony przyjęły amnestię i nikt nie poniesie kary za udział w walkach. Prezydent zachował stanowisko, a wybory do Sejmu odbędą się w terminie.');
    }
    const lost = use.militia_lost;
    const militia = lost > 0 ? L('; the Milicja of PPS lost ' + (lost < 10 ? 'a few' : lost < 100 ? 'dozens of' : 'over a hundred') + ' people',
      '; Milicja PPS straciła ' + (lost < 10 ? 'kilku' : lost < 100 ? 'kilkudziesięciu' : 'ponad stu') + ' ludzi') : '';
    // Z — 1.95 (the user's note of 14 XII 2026): the coup in the Sejm had no fighting in the streets.
    Q.pl_c2_b_toll = second ? L('The coup in the Sejm took place without fighting in the streets' + (lost > 0 ? ', but the Milicja of PPS lost ' + (lost < 10 ? 'a few' : lost < 100 ? 'dozens of' : 'over a hundred') + ' people in the clashes outside the Sejm.' : '.'),
      'Zamach w Sejmie obył się bez walk ulicznych' + (lost > 0 ? ', ale Milicja PPS straciła ' + (lost < 10 ? 'kilku' : lost < 100 ? 'kilkudziesięciu' : 'ponad stu') + ' ludzi w starciach przed Sejmem.' : '.')) :
      (use.long ? L('The fighting lasted weeks and cost over a thousand victims, many of them civilians, and the capital is badly damaged',
      'Walki trwały kilka tygodni i pochłonęły ponad tysiąc ofiar, wśród nich wielu cywilów, a stolica jest mocno zniszczona') :
      L('In several days of fighting several hundred people were killed, many of them civilians, and nearly a thousand were wounded',
        'W kilkudniowych walkach zginęło kilkaset osób, wśród nich wielu cywilów, a rannych było blisko tysiąc')) + militia + '.';
    let part;
    if (use.side === 'pils' || use.side === 'legal') {
      const did = use.side === 'pils' ? L('PPS backed Piłsudski', 'PPS poparła Piłsudskiego') : L('PPS defended the legal government', 'PPS stanęła w obronie legalnego rządu');
      const counted = (use.rail && res.strike >= 0.10) || res.militia_F > 0;
      // Z — 1.93: after a settlement (the path C) the organisations made sure that neither side won.
      part = did + (C.pps_contribution === 'decisive' ? (record.path === 'C' ? L(', and its organisations made sure neither side won.', ', a jej organizacje sprawiły, że żadna strona nie zwyciężyła.') :
        L(', and its organisations tipped the balance.', ', a jej organizacje przechyliły szalę.')) :
        C.pps_contribution === 'adverse' ? L(', but its part harmed that side.', ', ale jej udział zaszkodził tej stronie.') :
        !use.rail && !use.militia ? L(' only in words.', ' tylko słowami.') :
        counted ? L(' and called out its organisations, but the army decided the outcome.', ' i wezwała swoje organizacje, ale o wyniku przesądziło wojsko.') :
        L(', but its organisations were too weak to decide the outcome.', ', ale jej organizacje były zbyt słabe, by przesądzić o wyniku.'));
    } else part = L('PPS backed neither side.', 'PPS nie poparła żadnej ze stron.');
    Q.pl_c2_b_pps = part;
    record.bilans_seen = true;
    return record;
  }

  // P6A: the opening of chapter II without a coup — the cabinet, the role of Piłsudski and the mood of the army in words.
  function chapterTwoOpeningView(Q) {
    const S = Q.S, record = chapterTwoEnter(Q);
    Q.pl_c2_when = rules.monthYear(Q.time);
    const year = S.chapter.reason === 'end_of_1926' ? L('The year 1926 has passed without a coup', 'Rok 1926 minął bez zamachu stanu') :
      L('The first chapter has ended without a coup', 'Pierwszy rozdział zakończył się bez zamachu stanu');
    Q.pl_c2_o_state = year + (S.cabinet && S.cabinet.status === 'active' && Q.chancellor ? L(', and the cabinet of ' + Q.chancellor + ' stays in office.', ', a rząd, na którego czele stoi ' + Q.chancellor + ', pozostaje u władzy.') :
      L(', and the country waits for a new cabinet.', ', a kraj czeka na nowy rząd.'));
    const a = S.actors.pilsudski && S.actors.pilsudski.agreement_id ? S.agreements[S.actors.pilsudski.agreement_id] : null;
    const role = a && a.status === 'active' ? L('Piłsudski holds ' + concessionName(a.variant) + ' under the agreement with him.', 'Piłsudski ma na mocy porozumienia ' + concessionName(a.variant) + '.') :
      L('Piłsudski stays out of power, but the army looks to him.', 'Piłsudski pozostaje poza władzą, ale wojsko patrzy na niego.');
    Q.pl_c2_o_pils = role + L(' The mood in the army: ', ' Nastroje w wojsku: ') + armyMoodWord(S) + '.';
    record.opening_seen = true;
    return record;
  }

  // The card of the cabinet of the camp of Piłsudski (the user's answer to P3): join it (only when Piłsudski needs the votes of PPS), back it
  // from outside or go into opposition. One decision; its reactions are game values (P).
  const GOVERNMENT_CHOICES = Object.freeze({
    enter: Object.freeze({mode: 'member', relation: 4, factions: [{faction: 'pilsudczycy', dissent: -4}, {faction: 'centrum', dissent: 3}, {faction: 'lewica', dissent: 4}]}),
    support: Object.freeze({mode: 'external_support', relation: 2, factions: [{faction: 'pilsudczycy', dissent: -1}, {faction: 'lewica', dissent: 2}]}),
    opposition: Object.freeze({mode: 'opposition', relation: -6, factions: [{faction: 'pilsudczycy', dissent: 8}, {faction: 'centrum', dissent: -1}, {faction: 'lewica', dissent: -2}]}),
  });

  function chapterTwoGovernmentStatus(Q, choice) {
    const S = Q.S, record = S.chapter_two;
    if (!record || record.number !== 2 || record.path !== 'S') return no(L('Only after a victory of Piłsudski.', 'Tylko po zwycięstwie Piłsudskiego.'));
    if (record.government_choice) return no(L('PPS has already decided.', 'PPS już zdecydowała.'));
    if (!GOVERNMENT_CHOICES[choice]) return no(L('Unknown choice.', 'Nieznany wybór.'));
    if (!S.cabinet || S.cabinet.status !== 'active') return no(L('There is no cabinet.', 'Nie ma rządu.'));
    if (choice === 'enter' && !sanacjaNeedsPPS(Q)) {
      return no(fourthChapter(Q.S) ? L('The sanacja offers us no portfolio: it can do without our votes.', 'Sanacja nie proponuje nam resortów, bo może się obejść bez naszych głosów.') :
        L('Piłsudski offers us no portfolio: his camp can do without our votes.', 'Piłsudski nie proponuje nam resortów, bo sanacja może się obejść bez naszych głosów.'));
    }
    return OK;
  }

  function chapterTwoGovernmentView(Q) {
    const S = Q.S, holder = Q.polish_presidency && Q.polish_presidency.current ? Q.polish_presidency.current.holder_name : L('The acting President', 'Pełniący obowiązki prezydenta');
    // Z — 1.56: after the ultimatum of the path C the President stays and appoints the cabinet himself.
    const peaceful = !!S.chapter_two && !!S.chapter_two.peaceful;
    // Z — 1.56 (the user's answer to 5): after the election of 1928 Piłsudski heads the cabinet as the leader of the largest club.
    const elected = peaceful && S.chapter_two.variant === 'shadow_election';
    Q.pl_c2_g_pm = S.cabinet && S.cabinet.pm === 'pilsudski' ? L('Piłsudski', 'Piłsudskiego') : L('Bartel', 'Bartla');
    Q.pl_c2_g_intro = (elected ? L('The Union for the Repair of the Republic has won the largest club in the Sejm. President ' + holder + ' has entrusted the cabinet to Józef Piłsudski, who is also Minister of Military Affairs. ',
      'Związek Naprawy Rzeczypospolitej zdobył największy klub w Sejmie. Prezydent ' + holder + ' powierzył rząd Józefowi Piłsudskiemu, który jest także ministrem spraw wojskowych. ') :
      peaceful ? L('President ' + holder + ' has given way before the ultimatum and entrusted the cabinet to Kazimierz Bartel, with Piłsudski as Minister of Military Affairs. ',
      'Prezydent ' + holder + ' ustąpił przed ultimatum i powierzył rząd Kazimierzowi Bartlowi, a Piłsudski został w nim ministrem spraw wojskowych. ') :
      L(holder + ', acting as President, has entrusted the cabinet to Kazimierz Bartel, with Piłsudski as Minister of Military Affairs. ',
        holder + ', pełniący obowiązki prezydenta, powierzył rząd Kazimierzowi Bartlowi, a Piłsudski został w nim ministrem spraw wojskowych. ')) +
      (sanacjaNeedsPPS(Q) ? L('Piłsudski needs our votes and offers PPS two portfolios in the cabinet.', 'Piłsudski potrzebuje naszych głosów i proponuje PPS dwa resorty w rządzie.') :
        L('The camp of Piłsudski can do without our votes.', 'Sanacja może się obejść bez naszych głosów.'));
    Q.pl_c2_g_enter_why = chapterTwoGovernmentStatus(Q, 'enter').reason;
    return S.chapter_two;
  }

  function chapterTwoGovernmentChoose(Q, choice) {
    const status = chapterTwoGovernmentStatus(Q, choice);
    if (!status.available) throw new Error('chapterTwoGovernmentChoose: ' + choice + ': ' + status.reason);
    const S = Q.S, spec = GOVERNMENT_CHOICES[choice], cabinet = S.cabinet, cause = 'chapter_two:government:' + choice;
    cabinet.pps_mode = spec.mode;
    cabinet.supporter_ids = spec.mode === 'external_support' ? ['pps'] : [];
    cabinet.partner_ids = spec.mode === 'member' ? ['pps'] : [];
    government.changeRelation(Q, 'pilsudski', spec.relation, cause);
    government.factionReactions(Q, spec.factions.map(f => Object.assign({}, f)), {id: cause, kind: 'chapter_two_government'});
    S.chapter_two.government_choice = choice;
    S.cooldowns[SANACJA_STANCE_KEY] = Q.time + SANACJA_STANCE_COOLDOWN;
    S.history.reasons.push({t: Q.time, kind: 'chapter_two_government', choice: choice, cabinet_id: cabinet.id});
    // Z — 1.56: the cabinet of Piłsudski himself after the election of 1928 on the path C.
    const pm = cabinet.pm === 'pilsudski' ? ['Piłsudski', 'Piłsudskiego'] : ['Bartel', 'Bartla'];
    // Z — 1.76 (5A): joining, PPS chooses two portfolios on the next pages (portfolioPickChoose writes the result).
    if (choice === 'enter') beginPortfolioPick(Q, 'government');
    else portfolioPickView(Q);
    Q.pl_c2_g_result = choice === 'enter' ? '' :
      choice === 'support' ? L('PPS backs the cabinet of ' + pm[0] + ' from outside, without ministers of its own.', 'PPS popiera rząd ' + pm[1] + ' z zewnątrz, bez własnych ministrów.') :
      L('PPS has gone into opposition to the cabinet of ' + pm[0] + '.', 'PPS przeszła do opozycji wobec rządu ' + pm[1] + '.');
    government.writeGovernmentMirrors(Q);
    party.writeMirrors(Q);
    return S.cabinet;
  }

  // ---- Z — 1.50 (decisions Q1A, Q2B, Q3A, Q4B, Q5A, Q6A, Q7A of 29 XI 2026; docs/POLISH_CHAPTER2_OUTLINE.md 6): the path S month by month ------
  // After the card of the cabinet and the election of the President chapter II starts: the report of chapter I is kept in S.chapter_one,
  // S.chapter is the chapter under way, and the game goes on month by month until the Sejm ends its term in November 1927 (Q1A; the election
  // and the rest of stage 2 come in 1.51). The cards of the first stage come at their moments, counted from the start of chapter II, so a
  // coup in another month moves them with it; the dates in the comments are those of a coup in May 1926. All the reactions are game values (P).
  const CHAPTER_TWO_PAUSE = rules.timeOf(1927, 11);
  const SANACJA_STANCE_KEY = 'sanacja_stance', SANACJA_STANCE_COOLDOWN = 6;
  const SANACJA_ORGS_KEY = 'sanacja_orgs', SANACJA_ORGS_COOLDOWN = 12;
  const SEJM_MAJORITY = 223;
  const sanacjaRule = Q => !!(Q && Q.S && rules.chapterNumber(Q.S) === 2 && Q.S.chapter_two && Q.S.chapter_two.path === 'S');
  // Z — 1.54: the path L (the legal government won the coup), played until its pause after the election of 1928 and the new cabinet.
  const legalRule = Q => !!(Q && Q.S && rules.chapterNumber(Q.S) === 2 && Q.S.chapter_two && Q.S.chapter_two.path === 'L');
  const playingL = Q => legalRule(Q) && Q.S.chapter.status === 'active' && !legalPauseDue(Q) && !government.formationPending(Q);
  const pilsudskiArrested = S => !!S.chapter_two && S.chapter_two.pilsudski === 'house_arrest';
  // Z — 1.51: the first stage is played until the pause after the election and the Marshal (chapterTwoPauseDue).
  const playingS = Q => sanacjaRule(Q) && Q.S.chapter.status === 'active' && !chapterTwoPauseDue(Q) && !government.formationPending(Q);
  // Z — 1.56: after the path C turned into S or L the cards of the path count their moments from the switch.
  const pathStart = S => (typeof S.chapter_two.path_started_at === 'number' ? S.chapter_two.path_started_at : S.chapter_two.started_at || 0);
  const sinceStart = (Q, months) => Q.time >= pathStart(Q.S) + months;
  const stageEvents = S => (S.chapter_two.events = S.chapter_two.events || {});
  const clubSeats = (S, ids) => (S.parliament.clubs || []).filter(c => ids.indexOf(c.id) >= 0).reduce((n, c) => n + c.seats, 0);

  function chapterTwoStart(Q) {
    const S = Q.S, record = S.chapter_two;
    if (rules.chapterNumber(S) === 2) return S.chapter;
    if (!record || record.number !== 2) throw new Error('chapterTwoStart: chapter II has not been entered');
    S.chapter_one = S.chapter;
    S.chapter = {status: 'active', reason: null, trigger_id: null, report: null, unemployment_bill: null, number: 2,
      initiatives: projects.chapterInitiatives(S.chapter_one)};
    record.started_at = Q.time;
    record.events = record.events || {};
    record.precedents = record.precedents || [];
    if (S.cabinet && record.path === 'S') S.cabinet.sanacja = true;
    if (record.path === 'C') shadowStart(Q, record);
    if (rules.cooldownRemaining(Q, SANACJA_STANCE_KEY) === 0) S.cooldowns[SANACJA_STANCE_KEY] = Q.time + SANACJA_STANCE_COOLDOWN;
    S.history.reasons.push({t: Q.time, kind: 'chapter_two_start', path: record.path});
    government.writeGovernmentMirrors(Q);
    return S.chapter;
  }

  // The reactions of one decision: the relation with Piłsudski and other actors, the dissent of the currents, the authority of the Sejm (as
  // entries of its journal, K4A), democracy and the credibility of PPS.
  function react(Q, spec, cause) {
    const S = Q.S, P = S.politics;
    if (spec.relation) government.changeRelation(Q, 'pilsudski', spec.relation, cause);
    for (const actor of Object.keys(spec.relations || {})) {
      if (S.actors.relations[actor] !== undefined) government.changeRelation(Q, actor, spec.relations[actor], cause);
    }
    // Z — 1.52: a reaction that angers a current carries its demand, so that a split comes from the mechanics (E3): the Piłsudczycy, angered
    // by a step against the camp, demand the support of its cabinet; the Centre and the Left, angered by a step towards it while PPS backs the
    // cabinet or sits in it, demand that PPS leave it.
    for (const faction of Object.keys(spec.factions || {})) {
      const dissent = spec.factions[faction];
      let reverse = null;
      if (dissent > 0 && S.cabinet && S.cabinet.sanacja) {
        if (faction === 'pilsudczycy' && (spec.relation || 0) < 0) reverse = {kind: 'sanacja_support'};
        else if (faction !== 'pilsudczycy' && (spec.relation || 0) > 0 && S.cabinet.pps_mode !== 'opposition') reverse = {kind: 'leave_cabinet', cabinet_id: S.cabinet.id};
      }
      // Z — 1.54 (decision 4A): on the path L the Piłsudczycy, angered by a step that does not stand by Piłsudski, demand that PPS call for an
      // amnesty for him while he is under arrest (PolishParty.reverseLive).
      if (dissent > 0 && faction === 'pilsudczycy' && (spec.relation || 0) <= 0 && legalRule(Q) && pilsudskiArrested(S)) reverse = {kind: 'pils_amnesty'};
      // Z — 1.56 (the user's answer to 5): on the path C the Piłsudczycy demand the joint list with the ZNR while it is still possible.
      if (dissent > 0 && faction === 'pilsudczycy' && spec.znr_list && shadowRule(Q)) reverse = {kind: 'znr_list', election_id: spec.znr_list};
      government.factionReaction(Q, faction, {dissent: dissent}, {id: cause, kind: 'chapter_two', reverse: reverse});
    }
    // The authority of the Sejm is read from its journal at the next settlement.
    if (spec.authority) politics.addLogEntry(S, spec.authority > 0 ? 'sejm_defense' : 'precedent', cause, Q.time);
    if (spec.democracy) P.democracy = clip(P.democracy + spec.democracy, 0, 100);
    if (spec.credibility) government.changeCredibility(Q, cause, spec.credibility, 'chapter_two');
  }

  // A precedent of going round the Sejm (K4A, hidden): an entry of the journal of the Sejm, a little less democracy, and Piłsudski speaks
  // against the Sejm (Q6A).
  function precedent(Q, id, democracy) {
    const S = Q.S, record = S.chapter_two, P = S.politics;
    record.precedents = record.precedents || [];
    if (record.precedents.some(p => p.id === id)) return null;
    politics.addLogEntry(S, 'precedent', 'sanacja:' + id, Q.time);
    P.democracy = clip(P.democracy - democracy, 0, 100);
    const entry = {id: id, t: Q.time, democracy: -democracy};
    record.precedents.push(entry);
    S.history.reasons.push({t: Q.time, kind: 'sanacja_precedent', id: id});
    politics.sanacjaSpeech(Q, id);
    return entry;
  }

  function setPpsMode(Q, mode, options) {
    const cabinet = Q.S.cabinet;
    if (!cabinet) return;
    // Z — 1.87 (decision 3B): a change of stance lets the agreement in defence of the Republic come again after PPS declined it.
    if (cabinet.pps_mode !== mode && Q.S.chapter_two && Q.S.chapter_two.centrolew_declined) delete Q.S.chapter_two.centrolew_declined;
    cabinet.pps_mode = mode;
    cabinet.supporter_ids = mode === 'external_support' ? ['pps'] : cabinet.supporter_ids.filter(id => id !== 'pps');
    cabinet.partner_ids = mode === 'member' ? ['pps'] : cabinet.partner_ids.filter(id => id !== 'pps');
    for (const key of Object.keys(cabinet.portfolios)) if (mode !== 'member' && cabinet.portfolios[key] === 'pps') cabinet.portfolios[key] = 'expert';
    // Z — 1.76 (5A): when PPS chooses its portfolios on the next pages, none is given here.
    if (mode === 'member' && !(options && options.noLabour)) cabinet.portfolios.labor = 'pps';
  }

  // ---- The election of the President (Q2B): the National Assembly elects Piłsudski, he declines and names Ignacy Mościcki; in the new election
  // PPS backs Mościcki or Adolf Bniński of the right, and the candidate of Piłsudski has the best chance (PL-POST-COUP-1926-PPS; since 1.75
  // two separate elections, PL-PRESIDENT-ELECTIONS-1926).
  // Z — 1.85 (the user's note of 13 XII 2026): each election has the same two steps as every election of the President — PPS puts forward its own
  // candidate, Zygmunt Marek, or backs the likely candidate from the start (Piłsudski on 31 V, Mościcki on 1 VI; not the candidate of the right),
  // and only after Marek, who drops out with the votes of the left alone, does PPS choose in the last vote between the two others or cast blank
  // ballots. Piłsudski is elected on 31 V in every case and declines.
  const PRESIDENT_CANDIDATES = Object.freeze({sanacja: Object.freeze({id: 'ignacy_moscicki', name: 'Ignacy Mościcki'}),
    right: Object.freeze({id: 'adolf_bninski', name: 'Adolf Bniński'})});
  const PRESIDENT_CHANCE = Object.freeze({sanacja: 0.90, right: 0.65, blank: 0.80});
  const PRESIDENT_EFFECTS = Object.freeze({
    pilsudski: {relation: 3, factions: {pilsudczycy: -2, lewica: 1}},
    own: {relation: -1, factions: {centrum: -1}},
    sanacja: {relation: 2, factions: {pilsudczycy: -1, lewica: 1}},
    right: {relation: -6, relations: {zln: 3}, factions: {pilsudczycy: 6, lewica: 4, centrum: 2}},
  });
  // The last vote of the first election: Piłsudski weighs as his candidate does in the second.
  const FIRST_LAST_EFFECTS = Object.freeze({pilsudski: PRESIDENT_EFFECTS.sanacja, right: PRESIDENT_EFFECTS.right});
  const PRESIDENT_STEPS = Object.freeze({nominate: ['own', 'pilsudski'], first_last: ['pilsudski', 'right', 'blank'], second: ['own', 'sanacja'],
    final: ['sanacja', 'right', 'blank']});

  function presidentStatus(Q, step, choice) {
    const record = Q.S.chapter_two;
    if (!record || record.path !== 'S' || !record.government_choice) return no('');
    if (!PRESIDENT_STEPS[step] || PRESIDENT_STEPS[step].indexOf(choice) < 0) return no('');
    const p = record.president || {};
    if (step === 'nominate') return !p.nominee ? OK : no('');
    if (step === 'first_last') return p.nominee === 'own' && !p.first_last ? OK : no('');
    const firstDone = !!p.nominee && (p.nominee !== 'own' || !!p.first_last);
    if (step === 'second') return firstDone && !p.second && !p.winner ? OK : no('');
    if (step === 'final') return p.second === 'own' && !p.winner ? OK : no('');
    return no('');
  }

  function presidentView(Q) {
    Q.pl_c2_p_intro = L('The National Assembly, the Sejm and the Senate together, elects the new President. The candidate of the majority is Józef Piłsudski, and the right puts forward Adolf Bniński. PPS can put forward a candidate of its own or back Piłsudski from the start.',
      'Zgromadzenie Narodowe, czyli Sejm i Senat razem, wybiera nowego prezydenta. Kandydatem większości jest Józef Piłsudski, a prawica wystawia Adolfa Bnińskiego. PPS może zgłosić własnego kandydata albo od początku poprzeć Piłsudskiego.');
    return Q.S.chapter_two.president || null;
  }
  const lastIntro = (rival, rivalPl) => L('Our candidate, Zygmunt Marek, won only the votes of the left and drops out. In the last vote ' + rival +
    ' and Adolf Bniński, the candidate of the right, remain. PPS decides for whom its MPs and senators vote.',
    'Nasz kandydat Zygmunt Marek zdobył tylko głosy lewicy i odpada. W ostatnim głosowaniu zostali ' + rivalPl +
    ' i Adolf Bniński, kandydat prawicy. PPS decyduje, na kogo głosują jej posłowie i senatorowie.');
  function firstResult(Q, vote) {
    Q.pl_c2_p_first = (vote === 'pilsudski' ?
      L('The Assembly elected Piłsudski, with the votes of PPS too, but Piłsudski did not accept the office. ',
        'Zgromadzenie wybrało Piłsudskiego, także głosami PPS, ale Piłsudski nie przyjął urzędu. ') :
      vote === 'right' ?
      L('PPS voted for Adolf Bniński, but the Assembly elected Piłsudski with the votes of other clubs. Piłsudski did not accept the office, however. ',
        'PPS głosowała na Adolfa Bnińskiego, ale Zgromadzenie wybrało Piłsudskiego głosami innych klubów. Piłsudski nie przyjął jednak urzędu. ') :
      L('PPS cast blank ballots, and the Assembly elected Piłsudski with the votes of other clubs. Piłsudski did not accept the office, however. ',
        'PPS oddała puste kartki, a Zgromadzenie wybrało Piłsudskiego głosami innych klubów. Piłsudski nie przyjął jednak urzędu. ')) +
      L('The next day the Assembly meets for a new election.', 'Następnego dnia Zgromadzenie zbierze się do nowych wyborów.');
  }

  // The first election (31 V): our own candidate leads to the last vote; backing Piłsudski ends it at once.
  function presidentNominate(Q, choice) {
    if (!presidentStatus(Q, 'nominate', choice).available) throw new Error('presidentNominate: ' + choice);
    const record = Q.S.chapter_two;
    record.president = {nominee: choice, first_last: null, second: null, final: null, winner: null, side: null, roll: null, t: null};
    react(Q, PRESIDENT_EFFECTS[choice], 'chapter_two:president:' + choice);
    Q.pl_c2_p_first_last = choice === 'own' ? 1 : 0;
    if (choice === 'own') Q.pl_c2_p_last_intro = lastIntro('Józef Piłsudski', 'Józef Piłsudski');
    else firstResult(Q, 'pilsudski');
    return record.president;
  }
  function presidentFirstLast(Q, choice) {
    if (!presidentStatus(Q, 'first_last', choice).available) throw new Error('presidentFirstLast: ' + choice);
    const p = Q.S.chapter_two.president;
    p.first_last = choice;
    if (FIRST_LAST_EFFECTS[choice]) react(Q, FIRST_LAST_EFFECTS[choice], 'chapter_two:president:first_last:' + choice);
    Q.pl_c2_p_first_last = 0;
    firstResult(Q, choice);
    return p;
  }

  // The new election (1 VI): our own candidate leads to the last vote between Mościcki and Bniński; backing Mościcki decides at once.
  function presidentSecond(Q, choice) {
    if (!presidentStatus(Q, 'second', choice).available) throw new Error('presidentSecond: ' + choice);
    const p = Q.S.chapter_two.president;
    p.second = choice;
    react(Q, PRESIDENT_EFFECTS[choice], choice === 'own' ? 'chapter_two:president:second:own' : 'chapter_two:president:' + choice);
    Q.pl_c2_p_final_last = choice === 'own' ? 1 : 0;
    if (choice === 'own') {
      Q.pl_c2_p_last_intro = lastIntro('Ignacy Mościcki, the candidate of Piłsudski,', 'Ignacy Mościcki, kandydat Piłsudskiego,');
      return p;
    }
    return presidentResolve(Q, 'sanacja');
  }
  function presidentFinal(Q, choice) {
    if (!presidentStatus(Q, 'final', choice).available) throw new Error('presidentFinal: ' + choice);
    if (PRESIDENT_EFFECTS[choice]) react(Q, PRESIDENT_EFFECTS[choice], 'chapter_two:president:' + choice);
    Q.pl_c2_p_final_last = 0;
    return presidentResolve(Q, choice);
  }
  function presidentResolve(Q, choice) {
    const S = Q.S, p = S.chapter_two.president;
    const r = rules.roll(S, 'chapter_two:president_1926');
    const side = r < PRESIDENT_CHANCE[choice] ? 'sanacja' : 'right', winner = PRESIDENT_CANDIDATES[side];
    Object.assign(p, {final: choice, winner: winner.id, side: side, roll: r, t: Q.time});
    Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: winner.id, holder_name: winner.name, status: 'elected', since: isoMonth(Q.time)};
    S.history.reasons.push({t: Q.time, kind: 'president_1926', winner: winner.id, pps: choice});
    Q.pl_c2_p_result = side === 'sanacja' ?
      L('Ignacy Mościcki has been elected President' + (choice === 'sanacja' ? ', with the votes of PPS too.' : choice === 'blank' ? ', while PPS cast blank ballots.' :
        ', although PPS voted for his rival.'),
        'Prezydentem został Ignacy Mościcki' + (choice === 'sanacja' ? ', także głosami PPS.' : choice === 'blank' ? ', a PPS oddała puste kartki.' :
          ', choć PPS głosowała na jego rywala.')) :
      L('Adolf Bniński, the candidate of the right, has been elected President' + (choice === 'right' ? ', with the votes of PPS too' : '') +
        ': the camp of Piłsudski must reckon with a President who is not its own.',
        'Prezydentem został Adolf Bniński, kandydat prawicy' + (choice === 'right' ? ', także głosami PPS' : '') +
        ': sanacja musi się liczyć z prezydentem spoza swoich szeregów.');
    government.writeGovernmentMirrors(Q);
    return p;
  }

  // ---- The amendment of the constitution (about VII 1926): the President dissolves the chambers on a motion of the cabinet and issues decrees
  // with the force of law; the budget of the cabinet comes into force when the chambers do not pass it in time (PL-AUGUST-AMENDMENT-1926). The
  // amendment passes; PPS chooses how it votes. The postulates of PPS from the debate of 1925 that still wait are decided by the camp:
  // it takes those that strengthen the executive and, when it needs the votes of PPS, the others but the separation of the Church and
  // a single chamber.
  const AMENDMENT_EFFECTS = Object.freeze({
    whole: {relation: 3, factions: {pilsudczycy: -3, centrum: 4, lewica: 5}, democracy: -1},
    dissolution: {relation: -1, factions: {pilsudczycy: 2, centrum: -1}},
    reject: {relation: -4, factions: {pilsudczycy: 6, centrum: -2, lewica: -3}, authority: 1},
  });
  const SANACJA_OWN = Object.freeze(['presidential_arbitration', 'constructive_vonc']);
  const SANACJA_NEVER = Object.freeze(['church_separation', 'unicameral']);
  const sanacjaAmendmentDue = Q => playingS(Q) && !stageEvents(Q.S).amendment && sinceStart(Q, 2);

  function sanacjaAmendmentChoose(Q, choice) {
    if (!sanacjaAmendmentDue(Q) || !AMENDMENT_EFFECTS[choice]) throw new Error('sanacjaAmendmentChoose: ' + choice);
    const S = Q.S, record = S.chapter_two;
    react(Q, AMENDMENT_EFFECTS[choice], 'chapter_two:amendment:' + choice);
    stageEvents(S).amendment = {choice: choice, t: Q.time};
    record.amendment = {decrees: true, dissolution: true, t: Q.time};
    const needs = sanacjaNeedsPPS(Q), t = Q.time;
    const decide = (_, id) => SANACJA_OWN.indexOf(id) >= 0 ? {id: id, taken: true, why: 'own', parties: []} :
      needs && SANACJA_NEVER.indexOf(id) < 0 ? {id: id, taken: true, why: 'pps', parties: []} : {id: id, taken: false, why: 'sanacja', parties: []};
    const result = projects.amendmentResolve(Q, {force: true, decide: decide});
    const lines = result && result.t === t ? result.decisions.map(d => projects.motionName(d.id) + ' — ' +
      (d.taken ? L('taken', 'przyjęty') : L('rejected', 'odrzucony'))) : [];
    Q.pl_c2_a_result = L('The amendment passes with the votes of the majority: from now on the President may dissolve the Sejm and the Senate on a motion of the cabinet and issue decrees with the force of law.',
      'Nowela przechodzi głosami większości: prezydent może odtąd rozwiązać Sejm i Senat na wniosek rządu i wydawać rozporządzenia z mocą ustawy.') +
      (lines.length ? ' ' + L('Our postulates: ', 'Nasze postulaty: ') + lines.join('; ') + '.' : '');
    government.writeGovernmentMirrors(Q);
    return record.amendment;
  }

  // ---- The reappointment of a dismissed cabinet (about IX 1926): the Sejm, where the right and the centre (and PPS in opposition) have the
  // majority, passes a vote of no confidence; the President appoints the same cabinet again, and soon Piłsudski himself heads it
  // (PL-POST-COUP-1926-COURSE: 24–30 IX and 2 X 1926). A precedent; only with a President of the camp.
  const CONFIDENCE_EFFECTS = Object.freeze({
    condemn: {relation: -5, factions: {pilsudczycy: 6, centrum: -2, lewica: -2}, authority: 1, democracy: 1},
    tolerate: {relation: 2, factions: {pilsudczycy: -1}},
    legal: {relation: 4, factions: {pilsudczycy: -4, centrum: 4, lewica: 4}, democracy: -1},
  });
  function sejmHostile(S) {
    return clubSeats(S, ['zln', 'pschd', 'psl_piast'].concat(S.cabinet && S.cabinet.pps_mode === 'opposition' ? ['pps'] : [])) >= SEJM_MAJORITY;
  }
  function sanacjaConfidenceDue(Q) {
    const S = Q.S, p = S.chapter_two && S.chapter_two.president;
    return playingS(Q) && !stageEvents(S).confidence && sinceStart(Q, 4) && !!p && p.side === 'sanacja' && sejmHostile(S);
  }
  function sanacjaConfidenceChoose(Q, choice) {
    if (!sanacjaConfidenceDue(Q) || !CONFIDENCE_EFFECTS[choice]) throw new Error('sanacjaConfidenceChoose: ' + choice);
    const S = Q.S, cause = 'chapter_two:confidence:' + choice;
    react(Q, CONFIDENCE_EFFECTS[choice], cause);
    stageEvents(S).confidence = {choice: choice, t: Q.time};
    precedent(Q, 'reappointment', 1);
    let extra = '';
    if (choice === 'tolerate') {
      if (sanacjaNeedsPPS(Q)) {
        react(Q, {democracy: 1, factions: {lewica: -1}}, cause + ':kept');
        extra = L(' The cabinet promises PPS to stop the purges in the administration and keeps its word.', ' Rząd obiecuje PPS wstrzymać czystki w administracji i dotrzymuje słowa.');
      } else {
        react(Q, {credibility: -3, factions: {lewica: 3}}, cause + ':broken');
        extra = L(' The cabinet promises PPS to stop the purges in the administration, but it does not keep its word.', ' Rząd obiecuje PPS wstrzymać czystki w administracji, ale nie dotrzymuje słowa.');
      }
    }
    S.cabinet.pm = 'pilsudski';
    S.cabinet.pm_name = 'Józef Piłsudski';
    S.history.reasons.push({t: Q.time, kind: 'sanacja_premier', pm: 'pilsudski'});
    government.writeGovernmentMirrors(Q);
    Q.pl_c2_c_result = ({condemn: L('PPS condemns the reappointment as going round the Sejm.', 'PPS potępia ponowne powołanie rządu jako obejście Sejmu.'),
      tolerate: L('PPS tolerates the cabinet in exchange for a concession.', 'PPS toleruje rząd w zamian za ustępstwo.'),
      legal: L('PPS recognises the decision of the President as lawful.', 'PPS uznaje decyzję prezydenta za zgodną z prawem.')})[choice] + extra +
      L(' A few days later Piłsudski himself takes the office of prime minister.', ' Kilka dni później urząd premiera obejmuje sam Piłsudski.');
    return stageEvents(S).confidence;
  }

  // ---- The press decree (about XI 1926 and V 1927), at most twice, when the camp feels strong: penalties for "false news" and for insulting
  // the authorities (PL-PRESS-DECREES-1926-27). Supporting it is a precedent and leaves a law that may later be used against "Robotnik"; the
  // second decree, repealed by the Sejm, is withheld by a strong camp — a precedent too (the resolution of 19 IX 1927 was published in 1930).
  const DECREE_EFFECTS = Object.freeze({
    counter: {relation: -5, factions: {pilsudczycy: 6, centrum: -2, lewica: -2}, authority: 1, democracy: 1},
    abstain: {factions: {centrum: 2}, credibility: -3},
    support: {relation: 4, factions: {pilsudczycy: -4, centrum: 6, lewica: 6}},
  });
  const DECREE_FIRST = 6, DECREE_GAP = 6, DECREE_STRENGTH = 50, DECREE_WITHHELD = 60;
  const decrees = S => (stageEvents(S).decrees = stageEvents(S).decrees || []);
  function pressDecreeDue(Q) {
    const S = Q.S;
    return playingS(Q) && !!S.politics.due && S.politics.due.polish_event_press_decree === 'decree:' + (decrees(S).length + 1);
  }
  function pressDecreeView(Q) {
    const n = decrees(Q.S).length + 1;
    Q.pl_c2_d_intro = n === 1 ?
      L('The cabinet has issued a decree of the President on the press: prison and fines for spreading "false news" and for insulting the authorities. The Sejm can repeal it, and PPS must decide what its club does.',
        'Rząd wydał rozporządzenie prezydenta o prasie: więzienie i grzywny za rozpowszechnianie „fałszywych wiadomości” i za obrazę władz. Sejm może je uchylić, a PPS musi zdecydować, co zrobi jej klub.') :
      L('The cabinet has issued another decree on the press, broader than the first one. The Sejm can repeal it, and PPS must decide what its club does.',
        'Rząd wydał kolejne rozporządzenie o prasie, szersze od pierwszego. Sejm może je uchylić, a PPS musi zdecydować, co zrobi jej klub.');
  }
  function pressDecreeChoose(Q, choice) {
    if (!pressDecreeDue(Q) || !DECREE_EFFECTS[choice]) throw new Error('pressDecreeChoose: ' + choice);
    const S = Q.S, n = decrees(S).length + 1, cause = 'chapter_two:decree' + n + ':' + choice;
    react(Q, DECREE_EFFECTS[choice], cause);
    decrees(S).push({choice: choice, t: Q.time});
    let text;
    if (choice === 'support') {
      precedent(Q, 'decree' + n, 2);
      S.chapter_two.press_law = true;
      text = L('PPS votes for the decree, and it stays in force.', 'PPS głosuje za rozporządzeniem i zostaje ono w mocy.');
    } else {
      text = choice === 'counter' ? L('The club of PPS moves to repeal the decree, and "Robotnik" campaigns against it; the Sejm repeals it.', 'Klub PPS wnosi o uchylenie rozporządzenia, a „Robotnik” prowadzi kampanię przeciw niemu; Sejm je uchyla.') :
        L('PPS abstains; the other parties repeal the decree.', 'PPS wstrzymuje się od głosu; rozporządzenie uchylają inne partie.');
      if (n === 2 && sanacjaStrength(Q) >= DECREE_WITHHELD) {
        precedent(Q, 'decree_withheld', 1);
        text += L(' The cabinet, however, does not publish the resolution of the Sejm, and the decree is still applied.', ' Rząd nie ogłasza jednak uchwały Sejmu i rozporządzenie nadal jest stosowane.');
      }
    }
    Q.pl_c2_d_result = text;
    return decrees(S)[n - 1];
  }

  // ---- Our man in the cabinet (about X 1926): with PPS outside the cabinet and a Piłsudczyk in the Central Executive Committee, Piłsudski
  // invites him to be a minister on his own responsibility (as J. Moraczewski in X 1926, PL-POST-COUP-1926-COURSE).
  const MINISTER_EFFECTS = Object.freeze({
    agree: {relation: 5, factions: {pilsudczycy: -5, centrum: 4, lewica: 5}},
    suspend: {relation: -2, factions: {pilsudczycy: 4, centrum: -1}},
    expel: {relation: -4, factions: {pilsudczycy: 10, centrum: -2, lewica: -3}},
  });
  function pilsudczykInCkw(Q) {
    const members = party.ckwMembers(Q, party.ckwState(Q).seats);
    const id = members.filter(m => party.ADVISERS[m] && party.ADVISERS[m].faction === 'pilsudczycy')[0];
    return id ? {id: id, name: party.ADVISERS[id].name} : null;
  }
  function sanacjaMinisterDue(Q) {
    const S = Q.S;
    return playingS(Q) && !stageEvents(S).minister && sinceStart(Q, 5) && !!S.cabinet && S.cabinet.pps_mode !== 'member' && !!pilsudczykInCkw(Q);
  }
  function sanacjaMinisterView(Q) {
    const man = pilsudczykInCkw(Q);
    Q.pl_c2_m_name = man ? man.name : '';
    Q.pl_c2_m_intro = L(Q.pl_c2_m_name + ', a member of our Central Executive Committee, has been offered the office of Minister of Public Works by Piłsudski, and he wants to take it on his own responsibility.',
      Q.pl_c2_m_name + ', członek naszego Centralnego Komitetu Wykonawczego, dostał od Piłsudskiego propozycję teki ministra robót publicznych i chce ją przyjąć na własną odpowiedzialność.');
  }
  function sanacjaMinisterChoose(Q, choice) {
    if (!sanacjaMinisterDue(Q) || !MINISTER_EFFECTS[choice]) throw new Error('sanacjaMinisterChoose: ' + choice);
    const S = Q.S, man = pilsudczykInCkw(Q);
    react(Q, MINISTER_EFFECTS[choice], 'chapter_two:minister:' + choice);
    stageEvents(S).minister = {choice: choice, t: Q.time, person: man.id};
    if (choice === 'expel') Q[man.id + '_left_adviser_pool'] = 1;
    Q.pl_c2_m_result = ({agree: L(man.name + ' enters the cabinet as a minister; PPS says he went in as a private person.', man.name + ' wchodzi do rządu jako minister; PPS mówi, że wszedł jako osoba prywatna.'),
      suspend: L(man.name + ' enters the cabinet, and the Committee suspends him as a member of the party.', man.name + ' wchodzi do rządu, a Komitet zawiesza go w prawach członka partii.'),
      expel: L(man.name + ' enters the cabinet and is expelled from PPS; his place in the Committee goes to the next of the Piłsudczycy.', man.name + ' wchodzi do rządu i zostaje wykluczony z PPS; jego miejsce w Komitecie przypada kolejnemu z piłsudczyków.')})[choice];
    party.writeMirrors(Q);
    return stageEvents(S).minister;
  }

  // ---- The camp and the landowners (about X 1926): Piłsudski at the castle of the Radziwiłłs in Nieśwież with the conservative landowners;
  // it alarmed the socialists and the peasant parties (PL-NIESWIEZ-1926).
  const LANDOWNERS_EFFECTS = Object.freeze({
    condemn: {relation: -3, factions: {pilsudczycy: 4, lewica: -3}},
    silent: {factions: {lewica: 2}},
    accept: {relation: 2, factions: {pilsudczycy: -2, centrum: 2, lewica: 4}},
  });
  const landownersDue = Q => playingS(Q) && !stageEvents(Q.S).landowners && sinceStart(Q, 5);
  function landownersChoose(Q, choice) {
    if (!landownersDue(Q) || !LANDOWNERS_EFFECTS[choice]) throw new Error('landownersChoose: ' + choice);
    react(Q, LANDOWNERS_EFFECTS[choice], 'chapter_two:landowners:' + choice);
    stageEvents(Q.S).landowners = {choice: choice, t: Q.time};
    Q.pl_c2_l_result = ({condemn: L('"Robotnik" condemns the alliance of the camp with the landowners.', '„Robotnik” potępia sojusz sanacji z ziemiaństwem.'),
      silent: L('PPS says nothing about the meeting.', 'PPS milczy o spotkaniu.'),
      accept: L('PPS says that Piłsudski may meet all the classes of the country.', 'PPS mówi, że Piłsudski może spotykać się ze wszystkimi warstwami kraju.')})[choice];
    return stageEvents(Q.S).landowners;
  }

  // ---- The Hromada (about I 1927): the arrests of the Belarusian Peasant and Workers' Hromada, its deputies among them; PPS demanded the
  // evidence and defended the immunity of the deputies, not the Hromada itself (PL-HROMADA-1927).
  const HROMADA_EFFECTS = Object.freeze({
    legality: {relation: -2, relations: {other_minorities_rep: 2}, factions: {centrum: -1}, authority: 1},
    hromada: {relation: -4, relations: {other_minorities_rep: 5, kpp: 3}, factions: {pilsudczycy: 4, centrum: 2, lewica: -3}},
    silent: {relations: {other_minorities_rep: -3}, factions: {lewica: 2}},
  });
  // Z — 1.54 (decision 9A): on the path L the arrests come under the cabinet that governs, and the Piłsudczycy have no camp to back, so the
  // reactions name the right instead of Piłsudski; when PPS holds the Ministry of the Interior, the decision is its minister's (the user's
  // addition): set the deputies free, leave the matter to the courts, or dissolve the Hromada. A ministry decision has no vote; its price is
  // the anger of the partners in the cabinet (P).
  const HROMADA_LEGAL_EFFECTS = Object.freeze({
    l_legality: {relations: {other_minorities_rep: 2, zln: -2}, factions: {centrum: -1}, authority: 1},
    l_hromada: {relations: {other_minorities_rep: 5, kpp: 3, zln: -4, pschd: -2}, factions: {centrum: 2, lewica: -3}},
    l_silent: {relations: {other_minorities_rep: -3}, factions: {lewica: 2}},
    m_release: {relations: {other_minorities_rep: 6, kpp: 2, zln: -4}, partners: -4, factions: {centrum: 1, lewica: -3}},
    m_courts: {relations: {other_minorities_rep: 2}, partners: -1, factions: {centrum: -1}, authority: 1},
    m_dissolve: {relations: {other_minorities_rep: -6, zln: 2}, partners: 3, factions: {centrum: 1, lewica: 5}},
  });
  const HROMADA_NATIONALISM = Object.freeze({silent: 1, l_silent: 1, m_dissolve: 2});
  // Z — 1.56 (9A): on the path C the Hromada comes as on the path L.
  const legalSide = Q => legalRule(Q) || shadowRule(Q);
  const hromadaMinistry = Q => legalSide(Q) && !!Q.S.cabinet && Q.S.cabinet.pps_mode === 'member' && Q.S.cabinet.portfolios && Q.S.cabinet.portfolios.interior === 'pps';
  const hromadaDue = Q => (playingS(Q) || playingL(Q) || playingC(Q)) && !stageEvents(Q.S).hromada && sinceStart(Q, 8);
  function hromadaView(Q) {
    Q.pl_c2_h_path = legalSide(Q) ? (hromadaMinistry(Q) ? 'm' : 'l') : 's';
    // Z — 1.65 (decision 4A of 5 XII 2026): the first sentence says what the Hromada was — a mass movement that worked closely with the
    // communists (S. Szyc 2013, pp. 49–50 and 55; PL-HROMADA-1927).
    const who = L('The Belarusian Peasant and Workers\' Hromada is a mass movement of Belarusian peasants and workers that works closely with the communists. ',
      'Białoruska Włościańsko-Robotnicza Hromada to masowy ruch chłopów i robotników białoruskich, który ściśle współpracuje z komunistami. ');
    Q.pl_c2_h_intro = who + (hromadaMinistry(Q) ?
      L('The police have detained hundreds of its members, its deputies among them; our Minister of the Interior must decide what happens to the Hromada.',
        'Policja zatrzymała setki jej działaczy, w tym posłów; nasz minister spraw wewnętrznych musi zdecydować, co dalej z Hromadą.') :
      // Z — 1.68 (decision 7 of 5 XII 2026): without the sentence on the question of the Marshal of the Sejm.
      L('The police have arrested hundreds of its members, its deputies among them, and the Minister of the Interior announces that it will be dissolved.',
        'Policja aresztowała setki jej działaczy, w tym posłów, a minister spraw wewnętrznych zapowiada jej rozwiązanie.'));
  }
  function hromadaChoose(Q, choice) {
    const legal = legalSide(Q), ministry = hromadaMinistry(Q);
    const spec = legal ? HROMADA_LEGAL_EFFECTS[choice] : HROMADA_EFFECTS[choice];
    const fits = !legal ? ['legality', 'hromada', 'silent'] : ministry ? ['m_release', 'm_courts', 'm_dissolve'] : ['l_legality', 'l_hromada', 'l_silent'];
    if (!hromadaDue(Q) || !spec || fits.indexOf(choice) < 0) throw new Error('hromadaChoose: ' + choice);
    const cause = 'chapter_two:hromada:' + choice;
    const partners = partnersOf(Q.S.cabinet);
    react(Q, spec, cause);
    if (spec.partners) relateClubs(Q, partners, spec.partners, cause);
    // Z — 1.57 (2A): silence about the arrests builds nationalism, the dissolution of the Hromada by our minister more so.
    if (HROMADA_NATIONALISM[choice]) rules.seedProfile(Q, 'nationalism', HROMADA_NATIONALISM[choice], cause);
    stageEvents(Q.S).hromada = {choice: choice, t: Q.time};
    // Z — 1.68 (decision 7): the results follow the user's three answers.
    Q.pl_c2_h_result = ({legality: L('PPS defends the deputies of the Hromada against an unlawful removal of their immunity and demands the evidence of their guilt.',
        'PPS broni posłów Hromady przed nielegalnym odebraniem immunitetu i żąda dowodów ich winy.'),
      hromada: L('PPS defends the Hromada as a people\'s movement and its right to act.', 'PPS broni Hromady jako ruchu ludowego i jej prawa do działania.'),
      silent: L('PPS does nothing about the arrests.', 'PPS nic nie robi w sprawie aresztowań.'),
      m_release: L('Our minister sets the deputies free and refuses to dissolve the Hromada; the partners in the cabinet are angry.', 'Nasz minister zwalnia posłów i odmawia rozwiązania Hromady; partnerzy w rządzie są oburzeni.'),
      m_courts: L('Our minister releases the deputies and leaves the charges to the courts.', 'Nasz minister zwalnia posłów, a zarzuty zostawia sądom.'),
      m_dissolve: L('Our minister dissolves the Hromada; the minorities turn away from PPS, and the Left of the party protests.', 'Nasz minister rozwiązuje Hromadę; mniejszości odwracają się od PPS, a Lewica partii protestuje.')})[choice.replace(/^l_/, '')];
    return stageEvents(Q.S).hromada;
  }

  // ---- The card „Stosunek do rządów Piłsudskiego” (Q3A): about every six months; it replaces the line towards Piłsudski and the card of the
  // relation to the cabinet. Z — 1.76 (decision 5A of 10 XII 2026, the user's note: „albo wchodzimy do rządu i wybieramy ministerstwa, albo
  // popieramy będąc poza nim, albo zostajemy w opozycji”): three options — join the cabinet and choose two portfolios (only when Piłsudski
  // needs the votes of PPS; when PPS already sits in it, stay in it), back it from outside (leaving the cabinet when PPS sits in it), or
  // opposition. The credit of trust and the conditions left the card. The reactions are game values (P).
  const STANCE_EFFECTS = Object.freeze({
    enter: {relation: 4, factions: {pilsudczycy: -4, centrum: 3, lewica: 4}},
    stay: {relation: 2, factions: {pilsudczycy: -1, lewica: 2}},
    support: {relation: 2, factions: {pilsudczycy: -1, lewica: 2}},
    leave: {relation: -2, factions: {pilsudczycy: 4, lewica: -2}},
    opposition: {relation: -6, factions: {pilsudczycy: 8, centrum: -1, lewica: -2}},
    keep_opposition: {factions: {pilsudczycy: 2}},
  });
  const STANCE_CHOICES = Object.freeze(['enter', 'support', 'opposition']);
  // Z — 1.97: in chapter III the card comes while the cabinet of the camp governs (campRuleThree).
  function sanacjaStanceAvailable(Q) {
    return ((playingS(Q) && !!Q.S.chapter_two.government_choice) || campRuleThree(Q)) && rules.cooldownRemaining(Q, SANACJA_STANCE_KEY) === 0 &&
      !portfolioPickPending(Q);
  }
  // Z — 1.54 (decision 10A): the cards of chapter II are the month's action.
  const ACTION_USED = () => no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
  const ppsModeOf = S => (S.cabinet ? S.cabinet.pps_mode : 'opposition');
  // The effects of a choice from the present position of PPS.
  function stanceEffectKey(S, choice) {
    const mode = ppsModeOf(S);
    if (choice === 'enter') return mode === 'member' ? 'stay' : 'enter';
    if (choice === 'support') return mode === 'member' ? 'leave' : 'support';
    return mode === 'opposition' ? 'keep_opposition' : 'opposition';
  }
  function sanacjaStanceStatus(Q, choice) {
    if (!sanacjaStanceAvailable(Q) || STANCE_CHOICES.indexOf(choice) < 0) return no('');
    if (!rules.mainActionAvailable(Q)) return ACTION_USED();
    if (choice === 'enter' && ppsModeOf(Q.S) !== 'member' && !sanacjaNeedsPPS(Q)) {
      return no(fourthChapter(Q.S) ? L('The sanacja offers us no portfolio: it can do without our votes.', 'Sanacja nie proponuje nam resortów, bo może się obejść bez naszych głosów.') :
        L('Piłsudski offers us no portfolio: his camp can do without our votes.', 'Piłsudski nie proponuje nam resortów, bo sanacja może się obejść bez naszych głosów.'));
    }
    // Z — 2.06 (6B): while our leaders are in prison after the revolution, PPS enters no cabinet.
    if (choice === 'enter' && ppsModeOf(Q.S) !== 'member' && ppsBarred(Q.S)) return no(barredWhy(Q.S));
    return OK;
  }
  function sanacjaStanceView(Q) {
    const S = Q.S, mode = ppsModeOf(S);
    const own = S.cabinet ? SANACJA_PORTFOLIOS.filter(key => S.cabinet.portfolios[key] === 'pps') : [];
    // Z — 1.60 (audit of chapter II): one sentence about the cabinet and our votes, so that the card keeps two sentences on top.
    Q.pl_c2_s_intro = L('The cabinet of the camp of Piłsudski, headed by ' + (S.cabinet ? S.cabinet.pm_name : '') + ', governs, and PPS ', 'Rządzi gabinet sanacji, na którego czele stoi ' + (S.cabinet ? S.cabinet.pm_name : '') + ', a PPS ') +
      (mode === 'member' ? (own.length ? L('sits in it and holds ' + portfolioList(own), 'w nim zasiada i kieruje resortami: ' + portfolioList(own)) : L('sits in it', 'w nim zasiada')) :
        mode === 'external_support' ? L('backs it from outside', 'popiera go z zewnątrz') : L('is in opposition', 'jest w opozycji')) +
      '; ' + (sanacjaNeedsPPS(Q) ? (fourthChapter(S) ? L('the sanacja needs our votes.', 'sanacja potrzebuje naszych głosów.') : L('Piłsudski needs our votes.', 'Piłsudski potrzebuje naszych głosów.')) : L('the camp of Piłsudski can do without our votes.', 'sanacja może się obejść bez naszych głosów.'));
    for (const c of STANCE_CHOICES) Q['pl_c2_s_' + c + '_why'] = sanacjaStanceStatus(Q, c).reason;
    Q.pl_c2_s_mode = mode === 'member' ? 2 : mode === 'external_support' ? 1 : 0;
    Q.pl_c2_s_opposition = mode === 'opposition' ? 1 : 0;
  }
  function sanacjaStanceChoose(Q, choice) {
    const status = sanacjaStanceStatus(Q, choice);
    if (!status.available) throw new Error('sanacjaStanceChoose: ' + choice + ': ' + status.reason);
    // Z — 1.54 (decision 10A): the card is the month's action, like the other cards of the deck.
    rules.commitMainAction(Q, 'party.sanacja_stance', {option: choice});
    const S = Q.S, key = stanceEffectKey(S, choice), cause = 'chapter_two:stance:' + key + ':t' + Q.time;
    const text = ({
      enter: '',
      stay: L('PPS stays in the cabinet of the camp of Piłsudski.', 'PPS zostaje w rządzie sanacji.'),
      support: ppsModeOf(S) === 'external_support' ? L('PPS goes on backing the cabinet from outside.', 'PPS nadal popiera rząd z zewnątrz.') :
        L('PPS backs the cabinet of the camp of Piłsudski from outside, without ministers of its own.', 'PPS popiera rząd sanacji z zewnątrz, bez własnych ministrów.'),
      leave: L('Our ministers leave the cabinet, and PPS backs it from outside.', 'Nasi ministrowie odchodzą z rządu, a PPS popiera go z zewnątrz.'),
      opposition: L('PPS goes into opposition to the cabinet of the camp of Piłsudski.', 'PPS przechodzi do opozycji wobec rządu sanacji.'),
      keep_opposition: L('PPS stays in opposition to the cabinet of the camp of Piłsudski.', 'PPS pozostaje w opozycji wobec rządu sanacji.'),
    })[key];
    if (key === 'enter') beginPortfolioPick(Q, 'stance');
    else if (key === 'support' || key === 'leave') setPpsMode(Q, 'external_support');
    else if (key === 'opposition') setPpsMode(Q, 'opposition');
    react(Q, STANCE_EFFECTS[key], cause);
    S.cooldowns[SANACJA_STANCE_KEY] = Q.time + SANACJA_STANCE_COOLDOWN;
    stageEvents(S).stances = (stageEvents(S).stances || []).concat([{choice: choice, effect: key, t: Q.time}]);
    Q.pl_c2_s_result = text;
    portfolioPickView(Q);
    government.writeGovernmentMirrors(Q);
    party.writeMirrors(Q);
    return S.cabinet;
  }

  // ---- Z — 1.76 (decision 5A): the portfolios of PPS in a cabinet of the camp. The camp keeps Military Affairs, the Interior and Foreign
  // Affairs; PPS chooses two of the other six, one page each, and each of them brings its ministry cards, as in chapter I (P).
  const SANACJA_PORTFOLIOS = Object.freeze(['labor', 'finance', 'economic', 'justice', 'agriculture', 'education']);
  const SANACJA_PORTFOLIO_COUNT = 2;
  const PORTFOLIO_TITLE = Object.freeze({labor: ['Labour and Social Welfare', 'Praca i Opieka Społeczna'], finance: ['Treasury', 'Skarb'],
    economic: ['Industry and Trade', 'Przemysł i Handel'], justice: ['Justice', 'Sprawiedliwość'], agriculture: ['Agriculture', 'Rolnictwo'],
    education: ['Education', 'Oświata']});
  const portfolioTitle = key => L(PORTFOLIO_TITLE[key][0], PORTFOLIO_TITLE[key][1]);
  const portfolioList = keys => keys.map(portfolioTitle).join(L(' and ', ' oraz '));
  function portfolioPickPending(Q) {
    const pick = Q.S && Q.S.chapter_two && Q.S.chapter_two.portfolio_pick;
    return !!pick && pick.left > 0;
  }
  function beginPortfolioPick(Q, from) {
    const S = Q.S;
    setPpsMode(Q, 'member', {noLabour: true});
    S.chapter_two.portfolio_pick = {from: from, left: SANACJA_PORTFOLIO_COUNT, picked: [], t: Q.time};
    portfolioPickView(Q);
    return S.chapter_two.portfolio_pick;
  }
  function portfolioPickStatus(Q, key) {
    const S = Q.S;
    if (!portfolioPickPending(Q) || SANACJA_PORTFOLIOS.indexOf(key) < 0) return no('');
    if (S.cabinet.portfolios[key] === 'pps') return no(L('This portfolio is already ours.', 'Ten resort już jest nasz.'));
    return OK;
  }
  function portfolioPickView(Q) {
    const S = Q.S, pick = S.chapter_two && S.chapter_two.portfolio_pick;
    Q.pl_c2_pf_step = pick && pick.picked.length ? 2 : 1;
    Q.pl_c2_pf_from = pick && pick.from === 'stance' ? 2 : 1;
    Q.pl_c2_pf_first = pick && pick.picked.length ? portfolioTitle(pick.picked[0]) : '';
    Q.pl_c2_pf_pending = portfolioPickPending(Q) ? 1 : 0;
    for (const key of SANACJA_PORTFOLIOS) Q['pl_c2_pf_' + key + '_why'] = portfolioPickStatus(Q, key).reason;
  }
  function portfolioPickChoose(Q, key) {
    const status = portfolioPickStatus(Q, key);
    if (!status.available) throw new Error('portfolioPickChoose: ' + key + ': ' + status.reason);
    const S = Q.S, pick = S.chapter_two.portfolio_pick, cabinet = S.cabinet;
    cabinet.portfolios[key] = 'pps';
    pick.picked.push(key);
    pick.left -= 1;
    S.history.reasons.push({t: Q.time, kind: 'chapter_two_portfolio', portfolio: key, from: pick.from});
    if (!pick.left) {
      const text = L('PPS has joined the cabinet of the camp of Piłsudski. Our portfolios are ' + portfolioList(pick.picked) + '.',
        'PPS weszła do rządu sanacji. Nasze resorty to ' + portfolioList(pick.picked) + '.');
      if (pick.from === 'stance') Q.pl_c2_s_result = text;
      else Q.pl_c2_g_result = text;
      government.writeGovernmentMirrors(Q);
      party.writeMirrors(Q);
    }
    portfolioPickView(Q);
    return pick;
  }

  // ---- The card „Organizacje wobec Sanacji” (from about I 1927, once a year): whether the unions and other organisations of PPS work with
  // those of the camp. Cooperation helps the unions now and opens them to the influence of the camp later (1.52).
  const ORGS_EFFECTS = Object.freeze({
    cooperate: {relation: 3, factions: {pilsudczycy: -4, centrum: 2, lewica: 4}},
    labour: {relation: 1, factions: {pilsudczycy: 1, lewica: 1}},
    refuse: {relation: -3, factions: {pilsudczycy: 6, lewica: -2}},
  });
  const ORGS_REACH = 2;
  function sanacjaOrgsAvailable(Q) {
    return playingS(Q) && sinceStart(Q, 8) && rules.cooldownRemaining(Q, SANACJA_ORGS_KEY) === 0;
  }
  function sanacjaOrgsChoose(Q, choice) {
    if (!sanacjaOrgsAvailable(Q) || !ORGS_EFFECTS[choice]) throw new Error('sanacjaOrgsChoose: ' + choice);
    rules.commitMainAction(Q, 'party.sanacja_orgs', {option: choice}); // Z — 1.54 (10A)
    const S = Q.S;
    react(Q, ORGS_EFFECTS[choice], 'chapter_two:orgs:' + choice + ':t' + Q.time);
    if (choice === 'cooperate') for (const id of Object.keys(S.unions || {})) S.unions[id].reach = clip(S.unions[id].reach + ORGS_REACH, 0, 100);
    S.chapter_two.orgs = choice;
    S.cooldowns[SANACJA_ORGS_KEY] = Q.time + SANACJA_ORGS_COOLDOWN;
    Q.pl_c2_o_result = ({cooperate: L('Our unions work with the organisations of the camp; with the help of the state they gain members.', 'Nasze związki współpracują z organizacjami sanacji; z pomocą państwa zyskują członków.'),
      labour: L('Our organisations work with those of the camp only in matters of work and wages.', 'Nasze organizacje współpracują z organizacjami sanacji tylko w sprawach pracy i płac.'),
      refuse: L('Our organisations refuse to work with those of the camp.', 'Nasze organizacje odmawiają współpracy z organizacjami sanacji.')})[choice];
    party.writeMirrors(Q);
    return choice;
  }

  // The news of the month on the path S (Q7A): the founding of OWP (XII 1926), the works at Mościce (V 1927), the stabilisation loan (X 1927).
  const COUNTRY_NEWS = Object.freeze([
    {t: rules.timeOf(1926, 12), path: 'S', text: ['Roman Dmowski has founded the Camp of Great Poland in Poznań, to unite the right against the rule of Piłsudski.',
      'Roman Dmowski założył w Poznaniu Obóz Wielkiej Polski, który ma skupić prawicę przeciw rządom Piłsudskiego.']},
    {t: rules.timeOf(1927, 5), path: 'S', text: ['At Mościce near Tarnów the building of the state works of nitrogen compounds has begun.',
      'W Mościcach pod Tarnowem ruszyła budowa państwowej fabryki związków azotowych.']},
    {t: rules.timeOf(1927, 10), path: 'S', text: ['The cabinet has signed a stabilisation loan in the United States, and an American financial adviser comes to Warsaw.',
      'Rząd podpisał w Stanach Zjednoczonych pożyczkę stabilizacyjną, a do Warszawy przyjeżdża amerykański doradca finansowy.']},
    // Z — 1.53 (G9A, PL-DEPRESSION-1929-30): the crash in New York (X 1929) and the first signs of the crisis in Poland.
    {t: rules.timeOf(1929, 11), text: ['Share prices have collapsed on the stock exchange in New York. In Poland production has been falling since the summer, and prices are dropping.',
      'Na giełdzie w Nowym Jorku runęły kursy akcji. W Polsce produkcja spada już od lata, a ceny idą w dół.']},
    {t: rules.timeOf(1930, 3), text: ['Grain is getting cheaper and the farms are losing money, and the factories dismiss workers: almost three hundred thousand are registered as unemployed.',
      'Zboże tanieje, gospodarstwa przynoszą straty, a fabryki zwalniają robotników: bezrobotnych zarejestrowano już prawie trzysta tysięcy.']},
  ]);
  function countryNotice(Q) {
    // Z — 1.98: the news of chapter III written by the game (the trade unionists form).
    // Z — 2.10 (decision 2A): the notices of chapter IV are written to the same record.
    if (lateChapter(Q.S)) {
      const record = c3Record(Q.S);
      return (record && record.notices || []).filter(n => n.t === Q.time).map(n => L(n.text[0], n.text[1])).join(' ');
    }
    const onS = playingS(Q);
    // Z — 1.55 (7A): on the path L too, from the second stage — the news of the crisis and the news written by the game; the news of 1926–27
    // belongs to the path S only.
    if (!(onS || legalStage2(Q) || playingC(Q)) || Q.time < (Q.S.chapter_two.started_at || 0)) return '';
    // Z — 1.53: also the news written by the game itself — the dissolution of the Sejm, the closed session.
    return COUNTRY_NEWS.filter(n => onS || n.path !== 'S').concat(Q.S.chapter_two.notices || []).filter(n => n.t === Q.time)
      .map(n => L(n.text[0], n.text[1])).join(' ');
  }

  // At each settlement on the path S: the press decree comes when the camp is strong enough, at most twice; Z — 1.51: BBWR is founded when the
  // lists open, two months before the vote.
  function chapterTwoSettle(Q, t) {
    const S = Q.S, now = t + 1, n = decrees(S).length, next = S.parliament.next_election;
    if (!bbwrFounded(Q) && next && now >= next.time - 2) foundBBWR(Q);
    // Z — 1.53: the third stage — the first signs of the crisis, the price of a place in the cabinet, the closed session, the dissolution of
    // the Sejm and the arrests.
    stageThreeSettle(Q, now);
    if (n >= 2 || S.politics.due.polish_event_press_decree === 'decree:' + (n + 1)) return;
    if (now >= pathStart(S) + DECREE_FIRST + DECREE_GAP * n && sanacjaStrength(Q) >= DECREE_STRENGTH) {
      S.politics.due.polish_event_press_decree = 'decree:' + (n + 1);
    }
  }

  // ---- Z — 1.51 (decisions D1B, D2A, D3A, D4A, D5A, D6A, D7A, D8A of 29 XI 2026): BBWR, the election of 1928 and the Marshal ----------------
  // BBWR is a party of its own, added to the roster when it is founded (D1B): two months before the vote it takes in every cell of the
  // electorate a share of the voters of the other parties — most from NPR, PSL Piast, the Christian Democrats, PSL Wyzwolenie and the
  // minorities, less from ZLN and PPS, none from the KPP — scaled by the strength of the camp (D2A; P). At the count the abuses of the camp
  // move up to four more points to it. The aim in the historical course: about 20–25% (PL-ELECTION-1928: 21% of its own list, about 25%
  // with its allies).
  const BBWR_SOURCES = Object.freeze({npr: 0.35, psl_piast: 0.25, pschd: 0.20, psl_wyzwolenie: 0.15, minorities_bloc: 0.12, zln: 0.08, other: 0.6});
  const BBWR_PPS = Object.freeze({member: 0.15, external_support: 0.10, opposition: 0.05});
  // Z — 1.90 (decision 11B of 13 XII 2026): dark steel grey, apart from the violet of the national minorities (#7C5AA6).
  const BBWR_COLOR = '#4A5560';
  const bbwrFounded = Q => !!(Q && Array.isArray(Q.parties) && Q.parties.indexOf('bbwr') >= 0);
  // Z — 1.56: the name of the party of the camp in the texts — ZNR when it was founded on the path C, BBWR otherwise.
  // Z — 2.10 (decision 5A): „Sanacja” and OZN while the sanacja governs in chapter IV (campNameMonth).
  const CAMP_NAMES = Object.freeze({znr: 'ZNR', sanacja: 'Sanacja', ozn: 'OZN'});
  const campName = S => (S && S.chapter_two && CAMP_NAMES[S.chapter_two.camp_name]) || 'BBWR';
  // The name in the tabs and the Library (polish_opening_state): pl_camp_name, and which description of the party the Library shows.
  function writeCampMirrors(Q) {
    const founded = bbwrFounded(Q);
    Q.pl_camp_name = campName(Q.S);
    Q.pl_znr = founded && Q.pl_camp_name === 'ZNR' ? 1 : 0;
    // Z — 2.10: the descriptions of the Library for the names of chapter IV.
    Q.pl_sanacja_desc = founded && Q.pl_camp_name === 'Sanacja' ? 1 : 0;
    Q.pl_ozn_desc = founded && Q.pl_camp_name === 'OZN' ? 1 : 0;
    Q.pl_bbwr_desc = founded && Q.pl_camp_name === 'BBWR' ? 1 : 0;
  }

  // Z — 1.56 (the user's answer to 5): on the path C the list of Piłsudski stands from outside the power as the Związek Naprawy Rzeczypospolitej
  // (ZNR; historically a group of his followers formed after the coup of 1926, PL-ZNR-1926) — the same party of the game under another name,
  // with fewer voters (P).
  // Z — 1.65 (decision 6A of 5 XII 2026): a page on the founding of BBWR (the path S) or of the ZNR (the path C) in the month it is founded,
  // without a choice — only „Przyjmujemy do wiadomości”. A save that founded the camp's party long before shows no page (P).
  function bbwrNoticeDue(Q) {
    const S = Q && Q.S, b = S && S.chapter_two && S.chapter_two.bbwr;
    return !!b && !b.noticed && S.chapter.status !== 'ended' && rules.chapterNumber(S) === 2 && Q.time <= b.founded_at + 2;
  }
  function bbwrNoticeView(Q) {
    const S = Q.S, b = S.chapter_two && S.chapter_two.bbwr, znr = campName(S) === 'ZNR';
    if (b && !b.noticed) b.noticed = Q.time;
    Q.pl_bbwr_heading = znr ? L('The ZNR is founded', 'Powstaje ZNR') : L('BBWR is founded', 'Powstaje BBWR');
    Q.pl_bbwr_text = znr ?
      L('Before the election the followers of Piłsudski found the Union for the Repair of the Republic and put up their own list for the Sejm. The list will take votes from many parties, PPS among them.',
        'Przed wyborami zwolennicy Piłsudskiego zakładają Związek Naprawy Rzeczypospolitej i wystawiają własną listę do Sejmu. Lista odbierze głosy wielu partiom, także PPS.') :
      L('Before the election the followers of Piłsudski found the Nonpartisan Bloc for Cooperation with the Government, headed by Walery Sławek. The bloc goes to the election with a list of its own and will take votes from many parties, PPS among them.',
        'Przed wyborami zwolennicy Piłsudskiego zakładają Bezpartyjny Blok Współpracy z Rządem, na którego czele staje Walery Sławek. Blok idzie do wyborów z własną listą i odbierze głosy wielu partiom, także PPS.');
  }
  function foundBBWR(Q, opts) {
    const S = Q.S, electorate = globalThis.PolishElectorate, znr = !!(opts && opts.name === 'ZNR');
    if (bbwrFounded(Q) || !electorate || !S.society || !Array.isArray(S.society.cells)) return null;
    Q.parties.push('bbwr');
    if (Array.isArray(S.society.parties) && S.society.parties.indexOf('bbwr') < 0) S.society.parties.push('bbwr');
    if (znr) S.chapter_two.camp_name = 'znr';
    Q.party_names = Object.assign({}, Q.party_names, {bbwr: znr ? 'ZNR' : 'BBWR'});
    Q.party_colors = Object.assign({}, Q.party_colors, {bbwr: BBWR_COLOR});
    const factor = clip(sanacjaStrength(Q) / 70, 0.6, 1.2) * (opts && typeof opts.scale === 'number' ? opts.scale : 1);
    const mode = S.cabinet ? S.cabinet.pps_mode : 'opposition';
    const shares = Object.assign({}, BBWR_SOURCES, {pps: BBWR_PPS[mode] || 0.05});
    for (const cell of S.society.cells) {
      cell.propensity.bbwr = 0;
      for (const party of Object.keys(shares)) {
        if (typeof cell.propensity[party] === 'number') electorate.transfer(cell, party, 'bbwr', cell.propensity[party] * shares[party] * factor);
      }
    }
    S.actors.relations.bbwr = clip(typeof S.actors.relations.pilsudski === 'number' ? S.actors.relations.pilsudski : 50, 0, 100);
    if (S.cabinet && S.cabinet.sanacja && S.cabinet.supporter_ids.indexOf('bbwr') < 0) S.cabinet.supporter_ids = S.cabinet.supporter_ids.concat(['bbwr']);
    S.chapter_two.bbwr = {founded_at: Q.time, factor: round(factor, 4), name: znr ? 'ZNR' : 'BBWR'};
    Q.pl_camp_name = znr ? 'ZNR' : 'BBWR';
    if (government.syncCampLabel) government.syncCampLabel(Q);
    S.history.reasons.push({t: Q.time, kind: 'bbwr_founded', factor: round(factor, 4), name: znr ? 'ZNR' : 'BBWR'});
    electorate.writeClassMirrors(Q);
    electorate.recomputeSupport(Q);
    Q.bbwr_relation = Math.round(S.actors.relations.bbwr);
    return S.chapter_two.bbwr;
  }

  // The abuses of the camp at the count: up to 4 points to BBWR from the other parties in proportion to their votes, more when the camp is
  // strong and democracy weak (P). Called by PolishInstitutions.recordSejmElection on the votes in %.
  function electionAbuse(Q, votes) {
    // Z — 2.03 (decision 5): the count of an election prepared by the cabinet of the right in chapter III.
    // Z — 2.11: a PPS that boycotts the law of the right gets no votes.
    if (fourthChapter(Q.S)) rightLawVotes(Q, votes);
    if (lateChapter(Q.S) && c3Record(Q.S) && c3Record(Q.S).right_election) {
      const amount = rightElectionAbuse(Q, votes);
      if (amount) return amount;
    }
    if (!sanacjaRule(Q) || !bbwrFounded(Q) || typeof votes.bbwr !== 'number') return 0;
    const S = Q.S;
    let shift = clip((sanacjaStrength(Q) - 45) / 5, 0, 4) * (S.politics.democracy < 60 ? 1.25 : 1), cap = 4;
    // Z — 1.53 (G8): at the election after the dissolution the abuses are larger — up to 8 points: half a point for each precedent of going
    // round the Sejm (at most 2), 2 after the arrests, when the lists of the opposition are annulled in part of the country; a camp forced
    // to give way by a strike or an armed resistance abuses half as much (G6A).
    if (dissolved(S)) {
      const ev = stageEvents(S), arrests = ev.arrests || {};
      shift += Math.min(2, 0.5 * (S.chapter_two.precedents || []).length) + (arrests.happened ? 2 : 0);
      if (arrests.freed) shift *= 0.5;
      cap = 8;
    }
    shift = round(shift, 4);
    const amount = Math.min(shift, cap);
    const others = Object.keys(votes).filter(p => p !== 'bbwr'), sum = others.reduce((n, p) => n + votes[p], 0);
    if (!(amount > 0) || !(sum > 0)) return 0;
    for (const p of others) votes[p] = votes[p] - amount * votes[p] / sum;
    votes.bbwr += amount;
    S.chapter_two.abuse = {t: Q.time, points: amount};
    return amount;
  }

  // ---- The joint lists with the camp (D3A): a joint list when PPS is strong and the camp weak; a start on the list of BBWR when PPS is
  // subordinated — it gives up the left policy of the party.
  const CAMP_LISTS = Object.freeze({
    camp_joint: {members: ['pps', 'bbwr'], name: 'PPS and the camp of Piłsudski', name_pl: 'PPS i sanacja',
      effects: {relation: 5, relations: {bbwr: 6}, factions: {pilsudczycy: -4, centrum: 5, lewica: 8}}},
    bbwr_list: {members: ['bbwr', 'pps'], name: 'BBWR', name_pl: 'BBWR',
      effects: {relation: 8, relations: {bbwr: 10}, factions: {pilsudczycy: -8, centrum: 10, lewica: 15}, credibility: -10}},
    // Z — 1.56 (the user's answer to 5): on the path C a joint list with the ZNR, possible only when the relation with Piłsudski is good.
    znr_joint: {members: ['pps', 'bbwr'], name: 'PPS and ZNR', name_pl: 'PPS i ZNR',
      effects: {relation: 5, relations: {bbwr: 6}, factions: {pilsudczycy: -4, centrum: 5, lewica: 8}}},
  });
  // When PPS passes over a joint list with the ZNR that it could have had, the Piłsudczycy are displeased and demand it (PolishParty).
  const ZNR_PASSED = Object.freeze({factions: {pilsudczycy: 4}});
  const CAMP_JOINT_RELATION = 70;
  const BBWR_LIST_RELATION = 75;
  function campListWindow(Q) {
    const govt = globalThis.PolishGovernment;
    return govt && govt.listWindow ? govt.listWindow(Q) : {open: false};
  }
  const hasList = (S, w) => S.history.negotiations.some(n => n.kind === 'electoral_list' && n.election_id === w.election_id && n.accepted);
  function campListStatus(Q, id) {
    const S = Q.S, w = campListWindow(Q), mode = S.cabinet ? S.cabinet.pps_mode : 'opposition';
    if (id === 'znr_joint') {
      if (!shadowRule(Q) || !bbwrFounded(Q) || !w.open) return no('');
      if (hasList(S, w)) return no(L('PPS already has its list for this election.', 'PPS ma już swoją listę na te wybory.'));
      if ((S.actors.relations.pilsudski || 0) < CAMP_JOINT_RELATION) {
        return no(L('Piłsudski offers a joint list only to a party on good terms with him.', 'Piłsudski proponuje wspólną listę tylko partii, z którą jest w dobrych stosunkach.'));
      }
      return OK;
    }
    if (!sanacjaRule(Q) || !bbwrFounded(Q) || !w.open) return no('');
    if (hasList(S, w)) {
      return no(L('PPS already has its list for this election.', 'PPS ma już swoją listę na te wybory.'));
    }
    const needs = sanacjaNeedsPPS(Q);
    // Z — 1.53 (the user's note to G8): a PPS that backs the camp can always go to the election with BBWR — as a partner when the camp needs
    // it or values it (a relation of at least 70), on the list of BBWR otherwise; a PPS that has yielded to Piłsudski twice is offered his
    // list in any case.
    if (id === 'camp_joint') {
      if (mode === 'opposition') return no(L('Only when PPS backs the cabinet or sits in it.', 'Tylko gdy PPS popiera rząd albo w nim zasiada.'));
      if (!needs && (S.actors.relations.pilsudski || 0) < CAMP_JOINT_RELATION) return no(L('The camp is strong enough to stand alone and offers no joint list.', 'Sanacja jest dość silna, by iść sama, i nie proponuje wspólnej listy.'));
      return OK;
    }
    if (id === 'bbwr_list') {
      if (mode === 'opposition') return no(L('Only when PPS backs the cabinet or sits in it.', 'Tylko gdy PPS popiera rząd albo w nim zasiada.'));
      // Z — 1.65 (decision 5A of 5 XII 2026): the list of BBWR only for a PPS on very friendly terms with Piłsudski (75, the word „bardzo
      // przyjazne”), also after PPS has yielded to him twice.
      if ((S.actors.relations.pilsudski || 0) < BBWR_LIST_RELATION) return no(L('Needs very friendly relations with Piłsudski.', 'Wymaga bardzo przyjaznych stosunków z Piłsudskim.'));
      if (needs && !S.chapter_two.subordinated) return no(L('PPS is strong enough to stand as a partner, not on the list of ' + campName(S) + '.', 'PPS jest dość silna, by iść jako partner, a nie z listy ' + campName(S) + '.'));
      return OK;
    }
    // Z — 1.87 (decision 5B of 13 XII 2026): the democratic left of the agreement, without its centre — only while PSL Piast or the
    // Christian Democrats are still in it, so it is a real choice.
    if (id === 'centrolew_left') {
      if (!dissolved(S) || !S.chapter_two.centrolew) return no('');
      if (mode !== 'opposition') return no(L('Only for a PPS in opposition.', 'Tylko dla PPS w opozycji.'));
      const partners = centrolewListPartners(Q, w.election_id);
      if (!partners.some(p => AGREEMENT_CENTRE.indexOf(p) >= 0) || !partners.some(p => AGREEMENT_LEFT.indexOf(p) >= 0)) return no('');
      return OK;
    }
    // Z — 1.53 (G4A): the list of the Centrolew at the election after the dissolution, for a PPS in opposition with the agreement.
    if (id === 'centrolew_list') {
      if (!dissolved(S) || !S.chapter_two.centrolew) return no('');
      if (mode !== 'opposition') return no(L('Only for a PPS in opposition.', 'Tylko dla PPS w opozycji.'));
      if (!centrolewListPartners(Q, w.election_id).length) return no(L('Our partners stand on other lists.', 'Nasi partnerzy startują z innych list.'));
      return OK;
    }
    return no('');
  }
  // The start on the list of BBWR gives up the left policy: the lines of the party towards Piłsudski and the form of power follow the camp,
  // the main opponent becomes the communists, the programme drops the socialisation and the taxes on wealth (P).
  function renounceLeftPolicy(Q) {
    const S = Q.S, strategy = S.actors.pps.strategy || {};
    strategy.pils_influence = 'support';
    strategy.form_of_power = 'strong_presidency'; // Z — 1.54: the value of the card (1.51 wrote an unknown one)
    strategy.main_opponent = 'communists';
    if (S.actors.pps.program && Array.isArray(S.actors.pps.program.priorities)) {
      S.actors.pps.program.priorities = S.actors.pps.program.priorities.filter(p => p !== 'socialisation' && p !== 'wealth_taxes');
    }
    S.actors.pps.strategy = strategy;
    S.chapter_two.renounced_left = Q.time;
  }
  const andList = (items, last) => (items.length > 1 ? items.slice(0, -1).join(', ') + last + items[items.length - 1] : items.join(''));
  function campListChoose(Q, id) {
    const status = campListStatus(Q, id);
    if (!status.available) throw new Error('campListChoose: ' + id + ': ' + status.reason);
    const S = Q.S, w = campListWindow(Q), list = id === 'centrolew_list' ? centrolewList(Q, w.election_id) :
      id === 'centrolew_left' ? centrolewLeftList(Q, w.election_id) : CAMP_LISTS[id];
    react(Q, list.effects, 'chapter_two:list:' + id);
    if (id === 'bbwr_list') renounceLeftPolicy(Q);
    S.parliament.alliances.push({id: id + '_' + w.election_id, election_id: w.election_id, name: list.name, name_pl: list.name_pl || list.name, members: list.members.slice(),
      accepted_by: list.members.filter(m => m !== 'pps'), nomination_terms: 'proportional_to_votes', valid_until: w.vote_time, withdrawal_rules: 'closed_when_lists_close',
      status: 'accepted', option_id: id, signed_at: Q.time, profile: '', programme: {}});
    S.history.negotiations.push({id: 'neg-' + (S.history.negotiations.length + 1) + '-t' + Q.time, kind: 'electoral_list', option_id: id,
      election_id: w.election_id, t: Q.time, cost_t: 0, profile_id: 'camp_list_v1', evaluations: [], accepted: true, snapshot: ''});
    Q.pl_list_camp_result = id === 'znr_joint' ?
      L('PPS stands on a joint list with the Union for the Repair of the Republic; the seats are shared in proportion to the votes, and each keeps its own club.',
        'PPS idzie do wyborów na wspólnej liście ze Związkiem Naprawy Rzeczypospolitej; mandaty dzielą się według głosów, a każdy zachowuje własny klub.') :
      id === 'centrolew_left' ?
      L('PPS stands on the joint list “The Left in Defence of the Republic” with ' + andList(list.members.filter(m => m !== 'pps').map(m => government.ACTOR_PROFILES[m].name), ' and ') +
        '. ' + andList(list.left_out.map(m => government.ACTOR_PROFILES[m].name), ' and ') + ' take it badly, and our relations with them worsen.',
        'PPS idzie do wyborów na wspólnej liście „Lewica w obronie Republiki” razem z ' + andList(list.members.filter(m => m !== 'pps').map(m => PARTY_WITH[m] || m), ' i ') +
        '. ' + capitalFirst(andList(list.left_out.map(m => PARTY_NOM[m] || m), ' i ')) + (list.left_out.length > 1 ? ' przyjmują' : ' przyjmuje') +
        ' to źle, a nasze stosunki z ' + (list.left_out.length > 1 ? 'nimi' : list.left_out[0] === 'pschd' ? 'nią' : 'nim') + ' się pogarszają.') :
      id === 'centrolew_list' ?
      // Z — 1.60 (audit of chapter II): „i” before the last partner.
      L('PPS stands on the joint list ' + (list.name === 'Centrolew' ? 'of the Centrolew' : '“' + list.name + '”') + ' with ' + andList(list.members.filter(m => m !== 'pps').map(m => government.ACTOR_PROFILES[m].name), ' and ') +
        '; the seats are shared in proportion to the votes, and each party keeps its own club.',
        'PPS idzie do wyborów na wspólnej liście ' + (list.name_pl === 'Centrolew' ? 'Centrolewu' : '„' + list.name_pl + '”') + ' razem z ' + andList(list.members.filter(m => m !== 'pps').map(m => PARTY_WITH[m] || m), ' i ') +
        '; mandaty dzielą się według głosów, a każda partia zachowuje własny klub.') : id === 'camp_joint' ?
      L('PPS stands on a joint list with the camp of Piłsudski; the seats are shared in proportion to the votes, and each keeps its own club.',
        'PPS idzie do wyborów na wspólnej liście z sanacją; mandaty dzielą się według głosów, a każdy zachowuje własny klub.') :
      L('The candidates of PPS stand on the list of ' + campName(S) + '. The party gives up its left policy: it backs the influence of Piłsudski and a stronger presidency, and drops the socialisation and the taxes on wealth.',
        'Kandydaci PPS startują z listy ' + campName(S) + '. Partia wyrzeka się lewicowej polityki: popiera wpływ Piłsudskiego i silniejszą prezydenturę, a porzuca uspołecznienie i podatki majątkowe.');
    party.writeMirrors(Q);
    return S.parliament.alliances[S.parliament.alliances.length - 1];
  }

  // Z — 1.56: PPS chose another list, or none, while the joint list with the ZNR was open to it — once for the election.
  // `open` is whether the list was possible before the choice (an accepted list closes it).
  function znrPassed(Q, open) {
    const S = Q.S, w = campListWindow(Q);
    if (!(typeof open === 'boolean' ? open : campListStatus(Q, 'znr_joint').available) || stageEvents(S).znr_passed) return null;
    stageEvents(S).znr_passed = {t: Q.time, election_id: w.election_id};
    react(Q, Object.assign({znr_list: w.election_id}, ZNR_PASSED), 'chapter_two:znr_passed');
    return stageEvents(S).znr_passed;
  }

  // ---- The push for an early election (D4A): a card of the party from about six months after the start, when PPS is strong. When the camp
  // is weak or needs the votes of PPS, the President dissolves the Sejm (the amendment allows it) and the election comes about three months
  // later; otherwise the camp refuses.
  const EARLY_FROM = 6, EARLY_STRONG = Object.freeze({leverage: 35, seats: 45}), EARLY_WEAK = 55;
  function earlyElectionAvailable(Q) {
    const S = Q.S, next = S && S.parliament && S.parliament.next_election;
    if (!playingS(Q) || !sinceStart(Q, EARLY_FROM) || stageEvents(S).early || !next || next.kind !== 'term_end' || next.time - Q.time < 5) return false;
    if (!S.chapter_two.amendment) return false;
    // Z — 1.60 (audit of chapter II): only the Sejm elected in 1922 can be dissolved early in chapter II (the card names it); the Sejm of
    // 1928 serves to the end of the chapter.
    if (String(next.opened_at || '').slice(0, 4) !== '1922') return false;
    const seats = (S.parliament.clubs || []).filter(c => c.id === 'pps').reduce((n, c) => n + c.seats, 0);
    return ppsLeverage(Q) >= EARLY_STRONG.leverage || seats >= EARLY_STRONG.seats;
  }
  const isoDay = t => isoMonth(t) + '-01';
  function earlyElectionChoose(Q) {
    if (!earlyElectionAvailable(Q)) throw new Error('earlyElectionChoose: not available');
    rules.commitMainAction(Q, 'party.early_election', {}); // Z — 1.54 (10A)
    const S = Q.S, institutions = globalThis.PolishInstitutions;
    const agreed = sanacjaNeedsPPS(Q) || sanacjaStrength(Q) < EARLY_WEAK;
    stageEvents(S).early = {t: Q.time, agreed: agreed};
    if (agreed && institutions && institutions.scheduleElection) {
      const record = institutions.scheduleElection({kind: 'dissolution', dissolved_at: isoDay(Q.time), announced_at: isoDay(Q.time), basis: 'presidential_dissolution_1926'});
      S.parliament.next_election = record;
      react(Q, {relation: 2, factions: {lewica: -1}}, 'chapter_two:early:agreed');
      Q.pl_c2_e_result = L('The President dissolves the Sejm on a motion of the cabinet; the election is held on ' + record.vote_date + '.',
        'Prezydent rozwiązuje Sejm na wniosek rządu; wybory odbędą się ' + rules.dateText(record.vote_date) + '.');
    } else {
      react(Q, {relation: -3, factions: {pilsudczycy: 2}}, 'chapter_two:early:refused');
      Q.pl_c2_e_result = L('The camp refuses: it does not want an election before the end of the term.', 'Sanacja odmawia: nie chce wyborów przed końcem kadencji.');
    }
    return stageEvents(S).early;
  }

  // ---- The contest of the result (D7A): when BBWR wins less than 15% of the votes, the camp tries to annul the election in a part of the
  // country. PPS defends the result, agrees to repeat the vote in the contested districts, or mediates (P; an alternative course).
  const CONTEST_SHARE = 15, CONTEST_SEATS = Object.freeze({repeat: 15, partial: 8});
  function latestChapterTwoElection(Q) {
    const S = Q.S, started = S.chapter_two && typeof S.chapter_two.started_at === 'number' ? S.chapter_two.started_at : Infinity;
    const results = Q.sejm_results || [];
    const r = results[results.length - 1];
    return r && rules.timeOf(Number(r.year), Number(r.month)) >= started ? r : null;
  }
  function contestDue(Q) {
    const S = Q.S, r = latestChapterTwoElection(Q);
    return sanacjaRule(Q) && S.chapter.status === 'active' && !!r && !stageEvents(S).contest && typeof r.party_votes.bbwr === 'number' &&
      S.chapter_two.variant !== 'shadow_election' &&
      // Z — 2.01 (2A): only an election held while the camp governs; not the election of 1928 when the camp takes power two years later.
      rules.timeOf(Number(r.year), Number(r.month)) >= pathStart(S) &&
      r.party_votes.bbwr < CONTEST_SHARE && !Q.sejm_election_in_progress;
  }
  function moveSeatsToBBWR(Q, n) {
    const S = Q.S, clubs = S.parliament.clubs, bbwr = clubs.filter(c => c.id === 'bbwr')[0];
    if (!bbwr) return 0;
    let moved = 0;
    const donors = clubs.filter(c => c.id !== 'bbwr' && c.seats > 0).sort((a, b) => b.seats - a.seats);
    for (let i = 0; moved < n && donors.length; i = (i + 1) % donors.length) {
      if (donors[i].seats > 0) { donors[i].seats -= 1; bbwr.seats += 1; moved += 1; }
      if (donors.every(d => d.seats <= 0)) break;
    }
    // The seats of the parties follow the clubs.
    if (Q.sejm_parliament && Q.sejm_parliament.party_seats) {
      const seats = {};
      for (const party of Object.keys(Q.sejm_parliament.party_seats)) seats[party] = 0;
      for (const c of clubs) seats[c.electoral_party_id || c.id] = (seats[c.electoral_party_id || c.id] || 0) + c.seats;
      Q.sejm_parliament.party_seats = seats;
    }
    return moved;
  }
  const CONTEST_EFFECTS = Object.freeze({
    defend: {relation: -6, factions: {pilsudczycy: 5, centrum: -2, lewica: -2}, authority: 1},
    repeat: {relation: 4, factions: {pilsudczycy: -3, centrum: 5, lewica: 5}},
    mediate: {relation: 0, factions: {}},
  });
  function contestChoose(Q, choice) {
    if (!contestDue(Q) || !CONTEST_EFFECTS[choice]) throw new Error('contestChoose: ' + choice);
    const S = Q.S;
    react(Q, CONTEST_EFFECTS[choice], 'chapter_two:contest:' + choice);
    let seats = 0, text;
    if (choice === 'defend') {
      if (S.politics.democracy >= 55) text = L('The result stands: the courts and the Sejm refuse to annul the election.', 'Wynik się utrzymuje: sądy i Sejm odmawiają unieważnienia wyborów.');
      else { seats = moveSeatsToBBWR(Q, CONTEST_SEATS.repeat); precedent(Q, 'annulment', 2); text = L('The camp annuls the vote in a part of the country anyway; ' + campName(S) + ' wins the repeated vote.', 'Sanacja i tak unieważnia głosowanie w części kraju; ' + campName(S) + ' wygrywa powtórzone wybory.'); }
    } else if (choice === 'repeat') {
      seats = moveSeatsToBBWR(Q, CONTEST_SEATS.repeat);
      precedent(Q, 'annulment', 2);
      text = L('The vote is repeated in the contested districts, and ' + campName(S) + ' wins them.', 'Głosowanie zostaje powtórzone w zakwestionowanych okręgach, a ' + campName(S) + ' je wygrywa.');
    } else if (sanacjaNeedsPPS(Q)) {
      text = L('Piłsudski, who needs our votes, accepts the result.', 'Piłsudski, który potrzebuje naszych głosów, przyjmuje wynik.');
    } else {
      seats = moveSeatsToBBWR(Q, CONTEST_SEATS.partial);
      precedent(Q, 'annulment', 1);
      text = L('The sides agree to repeat the vote in a few districts, and ' + campName(S) + ' wins them.', 'Strony godzą się powtórzyć głosowanie w kilku okręgach, a ' + campName(S) + ' je wygrywa.');
    }
    stageEvents(S).contest = {choice: choice, t: Q.time, seats: seats};
    Q.pl_c2_x_result = text + (seats ? L(' ' + campName(S) + ' gains ' + seats + ' seats.', ' ' + campName(S) + ' zyskuje ' + seats + ' ' + rules.plural(seats, 'mandat', 'mandaty', 'mandatów') + '.') : '');
    government.writeGovernmentMirrors(Q);
    return stageEvents(S).contest;
  }

  // ---- The Marshal of 1928 (the user's table): the effects of the choice of PPS and of the result.
  const SPEAKER_1928_EFFECTS = Object.freeze({
    daszynski: {relation: -4, relations: {bbwr: -4}, factions: {pilsudczycy: 3, centrum: -2, lewica: -2}},
    bartel: {relation: 5, relations: {bbwr: 5}, factions: {pilsudczycy: -4, centrum: 6, lewica: 6}, credibility: -4},
    rataj: {relations: {psl_piast: 4}, factions: {lewica: 2}},
  });
  // Z — 1.54: on the path L the Marshal is no gesture towards the camp — Daszyński against Rataj divides PPS from the centre (P).
  const SPEAKER_1928_LEGAL_EFFECTS = Object.freeze({
    daszynski: {relations: {psl_piast: -3, pschd: -2}, factions: {centrum: -2, lewica: -2}},
    rataj: {relations: {psl_piast: 4, pschd: 2}, factions: {lewica: 2}},
  });
  function speaker1928Effects(Q, run) {
    // Z — 1.97: in chapter III without the club of the camp the contest is the one of the path L.
    const noCamp = lateChapter(Q.S) && !(Q.S.parliament.clubs || []).some(c => c.id === 'bbwr' && c.seats > 0);
    const table = legalRule(Q) || noCamp ? SPEAKER_1928_LEGAL_EFFECTS : SPEAKER_1928_EFFECTS;
    if (!run || !table[run.pps_decision] || (run.effects_applied || []).indexOf('c2_speaker') >= 0) return null;
    react(Q, table[run.pps_decision], 'chapter_two:speaker:' + run.pps_decision);
    if (run.pps_decision === 'daszynski' && (run.winner_id === 'ignacy_daszynski' || run.winner_id === 'pps_candidate')) {
      react(Q, {authority: 1, credibility: 3}, 'chapter_two:speaker:daszynski_won');
      Q.S.chapter_two.daszynski_marshal = Q.time;
    }
    run.effects_applied = (run.effects_applied || []).concat(['c2_speaker']);
    return run;
  }

  // The pause of 1.50–1.52 (in October 1929, before the third stage). Z — 1.53: the third stage is played, so chapter II no longer pauses;
  // it ends with its own balance (PolishInstitutions.endChapterIfDue). A game saved at the pause goes on from it.
  function chapterTwoPauseDue() {
    return false;
  }

  // ---- Z — 1.52 (decisions E1A–E8 of 3 XII 2026): the second stage of the path S, 1928–1929 ------------------------------------------------
  const stage2 = Q => playingS(Q) && !!latestChapterTwoElection(Q) && !contestDue(Q) && !!Q.S.parliament.speaker;
  const militarismOn = S => rules.profileActive(S, 'militarism');
  const parliamentarismOn = S => rules.profileActive(S, 'parliamentarism');
  const ppsMode = S => (S.cabinet ? S.cabinet.pps_mode : 'opposition');

  // ---- May Day (E2: once in chapter II, in April after the election of the chapter): a joint march with the communists, a march of our own,
  // or one guarded by the Milicja. A guarded march may end in a clash (PL-MAYDAY-1928: two dead and about 200 wounded in Warsaw in 1928).
  const MAYDAY_EFFECTS = Object.freeze({
    joint: {relation: -2, relations: {kpp: 6}, factions: {lewica: -4, centrum: 4, pilsudczycy: 3}},
    own: {relations: {kpp: -2}, factions: {}},
    guarded: {relations: {kpp: -4}, factions: {centrum: -1}},
  });
  // Z — 1.54 (decision 9A): on the path L too, in April after the election, also while the new cabinet is being formed.
  const stage2L = Q => legalRule(Q) && Q.S.chapter.status === 'active' && !legalPauseDue(Q) && !!latestChapterTwoElection(Q) && !!Q.S.parliament.speaker;
  // Z — 1.97: in chapter III May Day comes every year, in April, after the opening of the chapter; in a deep crisis the marches clash more often.
  // Z — 2.10 (decision 2A): May Day every year also in chapter IV, after its opening page.
  const maydayThree = Q => lateOpen(Q.S) &&
    Q.month === 4 && !(Q.S.chapter_three.mayday || {})[Q.year];
  const maydayDue = Q => ((stage2(Q) || stage2L(Q)) && !stageEvents(Q.S).mayday && Q.month === 4) || maydayThree(Q);
  const MAYDAY_CRISIS = Object.freeze({unemployment: 15, chance: 0.1});
  function maydayChoose(Q, choice) {
    if (!maydayDue(Q) || !MAYDAY_EFFECTS[choice]) throw new Error('maydayChoose: ' + choice);
    const S = Q.S, militia = S.militia && S.militia.strength > 0 && !S.militia.banned, three = lateChapter(S);
    const tag = three ? 'chapter_three:mayday:' + Q.year : 'chapter_two:mayday';
    react(Q, MAYDAY_EFFECTS[choice], tag + ':' + choice);
    const crisis = three && S.economy && S.economy.unemployment >= MAYDAY_CRISIS.unemployment ? MAYDAY_CRISIS.chance : 0;
    const chance = choice === 'guarded' ? clip(0.25 + (militia ? 0.25 : 0) + ((S.actors.relations.kpp || 0) < 30 ? 0.2 : 0) + crisis, 0, 0.8) :
      choice === 'own' ? 0.15 + crisis : 0;
    const clash = chance > 0 && rules.roll(S, tag) < chance;
    let text = ({joint: L('PPS and the communists march together; the day passes without a fight, but the Centre of the party grumbles.', 'PPS i komuniści idą we wspólnym pochodzie; dzień mija bez bójek, ale Centrum partii szemrze.'),
      own: L('PPS marches on its own.', 'PPS idzie we własnym pochodzie.'),
      guarded: L('PPS marches on its own, guarded by its Milicja.', 'PPS idzie we własnym pochodzie pod osłoną swojej Milicji.')})[choice];
    if (clash) {
      const serious = choice === 'guarded';
      S.politics.violence = clip(S.politics.violence + (serious ? 5 : 2), 0, 100);
      react(Q, {relations: {kpp: serious ? -6 : -2}, factions: {lewica: serious ? 4 : 1, centrum: serious ? 2 : 0}}, tag + ':clash');
      text += serious ? L(' The marches of PPS and the communists clash in the streets; shots are fired, there are dead and hundreds of wounded.', ' Pochody PPS i komunistów starły się na ulicach; padły strzały, są zabici i setki rannych.') :
        L(' At the end of the day there are scuffles with the communists.', ' Pod koniec dnia dochodzi do bójek z komunistami.');
    }
    const record = {choice: choice, t: Q.time, clash: clash};
    if (three) S.chapter_three.mayday[Q.year] = record;
    else stageEvents(S).mayday = record;
    Q.pl_c2_md_result = text;
    return record;
  }

  // ---- The congress of the Labour and Socialist International (about VIII 1928, E3 without the Bund): whether the rule of Piłsudski is
  // fascism. PPS called it a dictatorship, not fascism (PL-LSI-1928).
  const LSI_EFFECTS = Object.freeze({
    dictatorship: {relation: -1, factions: {centrum: -1}},
    fascism: {relation: -8, relations: {kpp: 2}, factions: {lewica: -4, pilsudczycy: 6}},
    defend: {relation: 5, factions: {pilsudczycy: -3, centrum: 4, lewica: 5}},
  });
  const lsiDue = Q => stage2(Q) && !stageEvents(Q.S).lsi && Q.time >= rules.timeOf(1928, 8);
  function lsiChoose(Q, choice) {
    if (!lsiDue(Q) || !LSI_EFFECTS[choice]) throw new Error('lsiChoose: ' + choice);
    react(Q, LSI_EFFECTS[choice], 'chapter_two:lsi:' + choice);
    stageEvents(Q.S).lsi = {choice: choice, t: Q.time};
    Q.pl_c2_i_result = ({dictatorship: L('The delegates of PPS say that Poland is ruled by a dictatorship, but not by fascism.', 'Delegaci PPS mówią, że w Polsce rządzi dyktatura, ale nie faszyzm.'),
      fascism: L('The delegates of PPS call the rule of Piłsudski fascism.', 'Delegaci PPS nazywają rządy Piłsudskiego faszyzmem.'),
      defend: L('The delegates of PPS defend the cabinet of Piłsudski against the charges.', 'Delegaci PPS bronią rządu Piłsudskiego przed zarzutami.')})[choice];
    return stageEvents(Q.S).lsi;
  }

  // ---- The affair of the abuses (about II–VI 1929, E4A): the cabinet overspent the budget and took money of the state for the campaign of
  // BBWR (PL-CZECHOWICZ-1929). Open to any PPS outside the cabinet; parliamentarism makes the committee stronger. The vote on the Tribunal of
  // State follows the clubs: all but BBWR, the former Revolutionary Faction, NPR, the others and a governing PPS vote for it (P).
  const ABUSES_EFFECTS = Object.freeze({
    tribunal: {relation: -6, factions: {pilsudczycy: 5, centrum: -2, lewica: -3}},
    committee: {relation: -3, factions: {pilsudczycy: 2, lewica: -1}},
    silent: {relation: 1, factions: {lewica: 2, centrum: 1}},
  });
  // Z — 1.56: not after the path C — the camp did not govern in the year of the overspent budget.
  const abusesDue = Q => stage2(Q) && !stageEvents(Q.S).abuses && Q.time >= rules.timeOf(1929, 2) && bbwrFounded(Q) && !shadowVariant(Q.S);
  function abusesStatus(Q, choice) {
    if (!abusesDue(Q) || !ABUSES_EFFECTS[choice]) return no('');
    if (choice !== 'silent' && ppsMode(Q.S) === 'member') return no(L('PPS sits in the cabinet it would accuse.', 'PPS zasiada w rządzie, który miałaby oskarżać.'));
    return OK;
  }
  function abusesChoose(Q, choice) {
    const status = abusesStatus(Q, choice);
    if (!status.available) throw new Error('abusesChoose: ' + choice + ': ' + status.reason);
    const S = Q.S, cause = 'chapter_two:abuses:' + choice;
    react(Q, ABUSES_EFFECTS[choice], cause);
    let text;
    if (choice === 'tribunal') {
      const against = ['bbwr', 'pps_dfr', 'npr', 'other'];
      const yes = S.parliament.clubs.filter(c => against.indexOf(c.id) < 0).reduce((n, c) => n + c.seats, 0);
      const no = S.parliament.clubs.filter(c => against.indexOf(c.id) >= 0).reduce((n, c) => n + c.seats, 0);
      const passed = yes > no;
      stageEvents(S).abuses = {choice: choice, t: Q.time, yes: yes, no: no, passed: passed};
      if (passed) {
        react(Q, {authority: 1}, cause + ':passed');
        politics.sanacjaSpeech(Q, 'tribunal');
        text = L('The Sejm puts the Minister of the Treasury before the Tribunal of State (' + yes + ' to ' + no + '). Piłsudski testifies as a witness and attacks the Sejm, and the proceedings stall.',
          'Sejm stawia ministra skarbu przed Trybunałem Stanu (' + yes + ' do ' + no + '). Piłsudski zeznaje jako świadek i atakuje Sejm, a postępowanie utyka.');
      } else {
        text = L('The motion to put the minister before the Tribunal of State fails (' + yes + ' to ' + no + ').', 'Wniosek o postawienie ministra przed Trybunałem Stanu upada (' + yes + ' do ' + no + ').');
      }
    } else if (choice === 'committee') {
      const strong = parliamentarismOn(S);
      if (strong) react(Q, {authority: 1, credibility: 2}, cause + ':parliamentarism');
      stageEvents(S).abuses = {choice: choice, t: Q.time, strong: strong};
      text = strong ? L('A committee of the Sejm examines the accounts of the cabinet in detail, and its report weighs on the camp.', 'Komisja sejmowa szczegółowo bada rachunki rządu, a jej sprawozdanie obciąża sanację.') :
        L('A committee of the Sejm examines the accounts of the cabinet.', 'Komisja sejmowa bada rachunki rządu.');
    } else {
      stageEvents(S).abuses = {choice: choice, t: Q.time};
      text = L('PPS says nothing about the accounts of the cabinet.', 'PPS milczy o rachunkach rządu.');
    }
    Q.pl_c2_ab_result = text;
    return stageEvents(S).abuses;
  }

  // ---- The cabinet of the colonels (about IV 1929, E5A): a strong camp gives most portfolios to the officers of Piłsudski. With militarism and a
  // relation of at least 70 PPS may join it (the user's notes); the premier is Kazimierz Świtalski (PL-COLONELS-1929).
  const COLONELS_STRENGTH = 65, COLONELS_RELATION = 70;
  const COLONELS_EFFECTS = Object.freeze({
    condemn: {relation: -5, factions: {pilsudczycy: 6, lewica: -2}, authority: 1},
    accept: {factions: {lewica: 2}},
    enter: {relation: 5, factions: {pilsudczycy: -5, centrum: 4, lewica: 6}},
  });
  const colonelsDue = Q => stage2(Q) && !stageEvents(Q.S).colonels && Q.time >= rules.timeOf(1929, 4) && sanacjaStrength(Q) >= COLONELS_STRENGTH;
  function colonelsStatus(Q, choice) {
    const S = Q.S;
    if (!colonelsDue(Q) || !COLONELS_EFFECTS[choice]) return no('');
    if (choice === 'enter') {
      if (ppsMode(S) === 'member') return no(L('PPS already sits in the cabinet.', 'PPS już jest w rządzie.'));
      if (!militarismOn(S)) return no(L('Only a party of militarism is welcome in a cabinet of officers.', 'Do rządu oficerów zaprasza się tylko PPS, w której działa militaryzm.'));
      if ((S.actors.relations.pilsudski || 0) < COLONELS_RELATION) return no(L('Our relation with Piłsudski is too cool.', 'Nasza relacja z Piłsudskim jest zbyt chłodna.'));
    }
    return OK;
  }
  function colonelsChoose(Q, choice) {
    const status = colonelsStatus(Q, choice);
    if (!status.available) throw new Error('colonelsChoose: ' + choice + ': ' + status.reason);
    const S = Q.S;
    S.cabinet.pm = 'switalski';
    S.cabinet.pm_name = 'Kazimierz Świtalski';
    react(Q, COLONELS_EFFECTS[choice], 'chapter_two:colonels:' + choice);
    if (choice === 'enter') setPpsMode(Q, 'member');
    stageEvents(S).colonels = {choice: choice, t: Q.time};
    Q.pl_c2_co_result = ({condemn: L('PPS condemns the rule of the officers.', 'PPS potępia rządy oficerów.'),
      accept: L('PPS takes note of the new cabinet.', 'PPS przyjmuje nowy rząd do wiadomości.'),
      enter: L('PPS joins the cabinet of the colonels and takes the Ministry of Labour.', 'PPS wchodzi do rządu pułkowników i obejmuje resort pracy.')})[choice];
    government.writeGovernmentMirrors(Q);
    party.writeMirrors(Q);
    return stageEvents(S).colonels;
  }

  // ---- The Centrolew, step 1 (E6A: from about XI 1928, and only while PPS is in opposition; if it goes into opposition later, the card comes
  // then): an agreement in defence of the Republic, of the left only (PSL Wyzwolenie, NPR) or broad (also PSL Piast and the Christian
  // Democrats). A partner accepts at a relation of at least 55; after a refusal the card waits three months (PL-CENTROLEW-1928-29).
  const CENTROLEW_KEY = 'centrolew_step1', CENTROLEW_RETRY = 3, CENTROLEW_RELATION = 55;
  // Z — 1.77 (the user's note and decision 3A of 11 XII 2026): NPR does not decide the agreement. The agreement of the left is PPS and PSL
  // Wyzwolenie, as the commission of 14 XI 1928 (without NPR); the broad one adds PSL Piast, and NPR and the Christian Democrats join it
  // without a condition, as in the Centrolew of 14 IX 1929. Only the two PSL need a relation of 55 (`required`).
  // Z — 1.90 (decision 11B of 13 XII 2026): NPR joins the agreement of the left too, without a condition; the agreement of the left is called
  // „Lewica w obronie Republiki”, and only the broad one is the Centrolew (a label of the game: PL-CARDS-1.90).
  const CENTROLEW = Object.freeze({
    left: {partners: ['psl_wyzwolenie', 'npr'], required: ['psl_wyzwolenie'], factions: {lewica: -2, pilsudczycy: 5}},
    broad: {partners: ['psl_wyzwolenie', 'npr', 'psl_piast', 'pschd'], required: ['psl_wyzwolenie', 'psl_piast'], factions: {lewica: 2, centrum: -2, pilsudczycy: 5}},
  });
  // Z — 1.87 (the user's note and decision 3B of 13 XII 2026): the agreement is an event on the screen, not a card of the party deck, and it
  // comes also while PPS backs the cabinet from outside, with the options of withdrawing the support and proposing the agreement. It does not
  // use the decision of the month. It comes only when a partner is ready (a relation of 55), so that it is never a card with one option.
  // Declined, it comes back only after PPS has changed its stance towards the cabinet (setPpsMode).
  const CENTROLEW_MODES = Object.freeze(['opposition', 'external_support']);
  const centrolewLow = (S, kind) => CENTROLEW[kind].required.filter(p => (S.actors.relations[p] || 0) < CENTROLEW_RELATION);
  const centrolewReady = S => Object.keys(CENTROLEW).some(kind => !centrolewLow(S, kind).length);
  function centrolewAvailable(Q) {
    const S = Q.S, mode = ppsMode(S), declined = S.chapter_two && S.chapter_two.centrolew_declined;
    if (!stage2(Q) || CENTROLEW_MODES.indexOf(mode) < 0 || Q.time < rules.timeOf(1928, 11) || S.chapter_two.centrolew ||
      rules.cooldownRemaining(Q, CENTROLEW_KEY) > 0) return false;
    return centrolewReady(S) && !(declined && declined.mode === mode);
  }
  // Z — 1.60 (decision D2A of 5 XII 2026): an option whose partner has a relation below 55 is greyed with the reason, as on the list card.
  function centrolewStatus(Q, kind) {
    if (!centrolewAvailable(Q) || !CENTROLEW[kind]) return no('');
    const S = Q.S, low = centrolewLow(S, kind);
    if (!low.length) return OK;
    const en = low.map(p => government.ACTOR_PROFILES[p] ? government.ACTOR_PROFILES[p].name : p), pl = low.map(p => PARTY_WITH[p] || p);
    const and = (items, word) => (items.length > 1 ? items.slice(0, -1).join(', ') + word + items[items.length - 1] : items[0]);
    return no(low.length > 1 ? L('Relations with ' + and(en, ' and ') + ' are below ' + CENTROLEW_RELATION + '.', 'Relacje z ' + and(pl, ' i ') + ' są niższe niż ' + CENTROLEW_RELATION + '.') :
      L('Relation with ' + en[0] + ' is below ' + CENTROLEW_RELATION + '.', 'Relacja z ' + pl[0] + ' jest niższa niż ' + CENTROLEW_RELATION + '.'));
  }
  function centrolewView(Q) {
    for (const kind of Object.keys(CENTROLEW)) Q['pl_c2_cl_' + kind + '_why'] = centrolewStatus(Q, kind).reason || '';
    Q.pl_c2_cl_support = ppsMode(Q.S) === 'external_support' ? 1 : 0;
  }
  // Declining: PPS stays where it is; the event comes back after a change of stance.
  function centrolewDecline(Q) {
    if (!centrolewAvailable(Q)) throw new Error('centrolewDecline: not due');
    const S = Q.S, mode = ppsMode(S);
    S.chapter_two.centrolew_declined = {mode: mode, t: Q.time};
    if (S.politics.due) S.politics.due.polish_event_centrolew = 'declined:t' + Q.time;
    S.history.actions.push({t: Q.time, action_id: 'event.centrolew.decline', cost_t: 0});
    Q.pl_c2_cl_result = mode === 'external_support' ?
      L('PPS goes on backing the cabinet from outside and joins no agreement against it.', 'PPS nadal popiera rząd z zewnątrz i nie wchodzi w porozumienie przeciw niemu.') :
      L('PPS stays in opposition on its own, without an agreement with the other parties.', 'PPS zostaje w opozycji sama, bez porozumienia z innymi stronnictwami.');
    return null;
  }
  function centrolewChoose(Q, kind) {
    if (!centrolewAvailable(Q) || !CENTROLEW[kind]) throw new Error('centrolewChoose: ' + kind);
    // Z — 1.87 (decision 3B): an event, not the decision of the month (Z — 1.54–1.86: the card used it).
    Q.S.history.actions.push({t: Q.time, action_id: 'event.centrolew.' + kind, cost_t: 0});
    const S = Q.S, spec = CENTROLEW[kind], cause = 'chapter_two:centrolew:' + kind + ':t' + Q.time;
    const withdrawn = ppsMode(S) === 'external_support';
    const refusing = spec.required.filter(p => (S.actors.relations[p] || 0) < CENTROLEW_RELATION);
    if (refusing.length) {
      S.cooldowns[CENTROLEW_KEY] = Q.time + CENTROLEW_RETRY;
      if (S.politics.due) S.politics.due.polish_event_centrolew = 'refused:t' + Q.time;
      const names = refusing.map(p => government.ACTOR_PROFILES[p] ? government.ACTOR_PROFILES[p].name : p);
      Q.pl_c2_cl_result = L('The talks fail: ' + names.join(', ') + ' do not trust PPS enough yet. We can try again in three months.',
        'Rozmowy się nie udają: ' + names.join(', ') + ' jeszcze nie ufają PPS dość. Możemy spróbować za trzy miesiące.');
      return null;
    }
    const relations = {};
    for (const p of spec.partners) relations[p] = 5;
    relations.bbwr = -4;
    // Z — 1.87 (decision 3B): a PPS that backs the cabinet withdraws its support first, as on the card of its stance towards the camp.
    if (withdrawn) {
      setPpsMode(Q, 'opposition');
      react(Q, STANCE_EFFECTS.opposition, cause + ':withdraw');
      stageEvents(S).stances = (stageEvents(S).stances || []).concat([{choice: 'opposition', effect: 'opposition', t: Q.time, via: 'centrolew'}]);
      government.writeGovernmentMirrors(Q);
    }
    react(Q, {relation: -4, relations: relations, factions: spec.factions}, cause);
    S.chapter_two.centrolew = {kind: kind, partners: spec.partners.slice(), t: Q.time};
    Q.pl_c2_cl_result = (withdrawn ? L('PPS withdraws its support from the cabinet and goes into opposition. ', 'PPS wycofuje poparcie dla rządu i przechodzi do opozycji. ') : '') + (kind === 'left' ?
      L('PPS, PSL Wyzwolenie and NPR form the agreement “The Left in Defence of the Republic”.', 'PPS, PSL „Wyzwolenie” i NPR tworzą porozumienie „Lewica w obronie Republiki”.') :
      L('PPS, PSL Wyzwolenie, PSL Piast, NPR and the Christian Democrats form the Centrolew to defend the Republic and democracy together.',
        'PPS, PSL „Wyzwolenie”, PSL „Piast”, NPR i chadecja tworzą Centrolew, porozumienie we wspólnej obronie Republiki i demokracji.'));
    party.writeMirrors(Q);
    return S.chapter_two.centrolew;
  }

  // ---- Z — 1.53 (decisions G1A–G11A of 3 XII 2026): the third stage of the path S, X 1929 – XI 1930, and the end of chapter II --------------
  // The stage opens with an event, not a date (G1A): from October 1929 the pressure on the Sejm comes once the conflict of the camp with the
  // Sejm is ripe — the Sejm put a minister before the Tribunal of State or its committee weighed on the camp, the opposition agreed in defence
  // of the Republic, Daszyński is the Marshal, or the Sejm overthrew a cabinet. A PPS in the cabinet or behind it meets the price of its place
  // instead (G2A). The camp dissolves the Sejm after the peak of the conflict (G7A), arrests the leaders of a strong opposition (G5A, G6A) and
  // wins an election whose result follows the strength of the camp and the state of its rivals (G8); the election, or the end of 1930 without
  // one, ends chapter II with its balance (G11A, PolishInstitutions.endChapterIfDue). All the reactions are game values (P); the facts are in
  // HISTORICAL_SOURCES.md (PL-OFFICERS-1929, PL-SWITALSKI-FALL-1929, PL-KRAKOW-CONGRESS-1930, PL-BREST-1930, PL-ELECTION-1930,
  // PL-ROBOTNIK-CONFISCATIONS-1929-30, PL-PACIFICATION-1930, PL-DEPRESSION-1929-30).
  const STAGE3_FROM = rules.timeOf(1929, 10);
  const stage3 = Q => stage2(Q) && Q.time >= STAGE3_FROM;
  const dissolved = S => !!(S.chapter_two && S.chapter_two.dissolution);
  const heat = S => stageEvents(S).heat || 0;
  const addHeat = (S, n) => { stageEvents(S).heat = heat(S) + n; };
  function notice(S, t, en, pl) {
    // Z — 2.03: in chapter III the news of the month reads the notices of chapter III (countryNotice), so they are written there.
    if (S.chapter_three && lateChapter(S)) S.chapter_three.notices = (S.chapter_three.notices || []).concat([{t: t, text: [en, pl]}]);
    else S.chapter_two.notices = (S.chapter_two.notices || []).concat([{t: t, text: [en, pl]}]);
  }
  function sejmConflict(Q) {
    const S = Q.S, record = S.chapter_two, ev = stageEvents(S);
    return !!(record.daszynski_marshal || record.centrolew || (ev.abuses && (ev.abuses.passed || ev.abuses.strong)) ||
      (ev.no_confidence || []).some(v => v.passed));
  }
  const PARTY_WITH = Object.freeze({psl_wyzwolenie: 'PSL „Wyzwolenie”', npr: 'NPR', psl_piast: 'PSL „Piast”', pschd: 'chadecją'});

  // ---- The pressure on the Sejm (G1A; PL-OFFICERS-1929): armed officers in the Sejm on the day the session opens (31 X 1929), or, when the
  // conflict ripens only in 1930, a session opened and adjourned the same day and closed without a sitting (V–VI 1930). With Daszyński as the
  // Marshal the defence is his refusal to open the sitting under sabres; a PPS in the cabinet calms the dispute, stands with Piłsudski or leaves.
  const SABRES_EFFECTS = Object.freeze({
    defend: {relation: -6, factions: {pilsudczycy: 6, centrum: -1, lewica: -3}, authority: 1, credibility: 2},
    compromise: {relation: 2, factions: {lewica: 3}},
    street: {relation: -8, relations: {kpp: 2}, factions: {pilsudczycy: 6, centrum: 4, lewica: -4}},
    soften: {relation: -2, factions: {pilsudczycy: 2, centrum: -1, lewica: -1}},
    with_pils: {relation: 6, factions: {pilsudczycy: -5, centrum: 6, lewica: 8}, credibility: -4},
    leave: {relation: -8, factions: {pilsudczycy: 8, centrum: -2, lewica: -4}, credibility: 3},
  });
  const SABRES_OUTSIDE = Object.freeze(['defend', 'compromise', 'street']), SABRES_MEMBER = Object.freeze(['soften', 'with_pils', 'leave']);
  const SESSION_FROM = rules.timeOf(1930, 3);
  const sabresDue = Q => stage3(Q) && !stageEvents(Q.S).sabres && !dissolved(Q.S) && sejmConflict(Q);
  const sabresSession = Q => Q.time >= SESSION_FROM;
  function sabresStatus(Q, choice) {
    if (!sabresDue(Q) || !SABRES_EFFECTS[choice]) return no('');
    const member = ppsMode(Q.S) === 'member';
    if (member && SABRES_OUTSIDE.indexOf(choice) >= 0) return no(L('PPS sits in the cabinet.', 'PPS zasiada w rządzie.'));
    if (!member && SABRES_MEMBER.indexOf(choice) >= 0) return no(L('PPS does not sit in the cabinet.', 'PPS nie zasiada w rządzie.'));
    return OK;
  }
  // Z — 1.95 (the user's note of 14 XII 2026, „w moim scenariuszu Daszyński nie jest marszałkiem”): the card asks the Marshal only while the
  // present Marshal of the Sejm comes from PPS; otherwise the club of PPS decides.
  function ppsMarshal(S) {
    const sp = S.parliament && S.parliament.speaker;
    return sp && sp.club_id === 'pps' && sp.name ? String(sp.name).split(' ').slice(-1)[0] : null;
  }
  function sabresView(Q) {
    const S = Q.S, member = ppsMode(S) === 'member', marshalName = ppsMarshal(S), marshal = !!marshalName;
    Q.pl_c2_sb_member = member ? 1 : 0;
    Q.pl_c2_sb_title = sabresSession(Q) ? L('A Session without Sittings', 'Sesja bez posiedzeń') : L('Sabres in the Sejm', 'Szable w Sejmie');
    const what = sabresSession(Q) ?
      L('The President has opened the session of the Sejm and adjourned it the same day; now the cabinet wants to close it without a single sitting, so that the Sejm cannot call it to account.',
        'Prezydent otworzył sesję Sejmu i tego samego dnia ją odroczył; teraz rząd chce ją zamknąć bez jednego posiedzenia, żeby Sejm nie mógł go rozliczyć.') :
      L('On the day the session opens, armed officers loyal to Piłsudski have filled the lobby of the Sejm.', 'W dniu otwarcia sesji kuluary Sejmu wypełnili uzbrojeni oficerowie wierni Piłsudskiemu.');
    Q.pl_c2_sb_intro = what + ' ' + (member ? L('The ministers of PPS must decide where they stand.', 'Ministrowie PPS muszą zdecydować, po której stronie stoją.') :
      marshal && !sabresSession(Q) ? L('Marshal ' + marshalName + ' must decide whether he opens the sitting.', 'Marszałek ' + marshalName + ' musi zdecydować, czy otworzy posiedzenie.') :
        L('The club of PPS must decide how to answer.', 'Klub PPS musi zdecydować, jak odpowiedzieć.'));
    Q.pl_c2_sb_defend_lead = marshal && !sabresSession(Q) ? L('Our Marshal refuses to open the sitting under sabres.', 'Nasz marszałek nie otwiera posiedzenia pod groźbą szabel.') :
      L('Our club protests in the Sejm and in the press.', 'Nasz klub protestuje w Sejmie i w prasie.');
  }
  function sabresChoose(Q, choice) {
    const status = sabresStatus(Q, choice);
    if (!status.available) throw new Error('sabresChoose: ' + choice + ': ' + status.reason);
    const S = Q.S, session = sabresSession(Q), marshalName = ppsMarshal(S), marshal = !!marshalName && !session;
    react(Q, SABRES_EFFECTS[choice], 'chapter_two:sabres:' + choice);
    precedent(Q, session ? 'closed_session' : 'officers', 2);
    if (choice === 'leave') setPpsMode(Q, 'opposition');
    if (choice === 'street') S.politics.violence = clip(S.politics.violence + 4, 0, 100);
    if (choice === 'defend' || choice === 'street' || choice === 'leave') addHeat(S, 1);
    stageEvents(S).sabres = {choice: choice, t: Q.time, variant: session ? 'session' : 'officers'};
    const texts = {
      defend: marshal ? L('Marshal ' + marshalName + ' tells the officers that he will not open the sitting under sabres and revolvers, and postpones it. The camp has to step back, but it does not forget.',
        'Marszałek ' + marshalName + ' oświadcza oficerom, że pod szablami i rewolwerami nie otworzy posiedzenia, i odracza je. Sanacja musi się cofnąć, ale tego nie zapomni.') :
        session ? L('PPS and the opposition protest against the closing of the Sejm and demand an extraordinary session.', 'PPS i opozycja protestują przeciw zamknięciu Sejmu i żądają sesji nadzwyczajnej.') :
          L('The club of PPS protests in the Sejm and in "Robotnik"; the sitting is postponed until the officers leave.', 'Klub PPS protestuje w Sejmie i w „Robotniku”; posiedzenie zostaje odłożone, aż oficerowie wyjdą.'),
      compromise: marshal ? L('The Marshal opens the sitting in the presence of the officers, and the session goes on.', 'Marszałek otwiera posiedzenie w obecności oficerów i sesja toczy się dalej.') :
        L('PPS seeks a settlement with the cabinet; the dispute calms down, but the camp has seen that the Sejm can be frightened.', 'PPS szuka ugody z rządem; spór cichnie, ale sanacja przekonała się, że Sejm można zastraszyć.'),
      street: L('PPS calls the workers of Warsaw into the streets; the police disperse the crowds, and there are wounded.', 'PPS wyprowadza robotników Warszawy na ulice; policja rozpędza tłumy, są ranni.'),
      soften: session ? L('The ministers of PPS calm the dispute inside the cabinet; the session is closed, but the cabinet promises to call the Sejm in the autumn.',
        'Ministrowie PPS łagodzą spór wewnątrz rządu; sesja zostaje zamknięta, ale rząd obiecuje zwołać Sejm jesienią.') :
        L('The ministers of PPS calm the dispute inside the cabinet; the officers leave, and the Sejm sits later.', 'Ministrowie PPS łagodzą spór wewnątrz rządu; oficerowie wychodzą, a Sejm obraduje później.'),
      with_pils: L('PPS stands with Piłsudski and says that the Sejm has brought this on itself.', 'PPS staje po stronie Piłsudskiego i mówi, że Sejm sam to na siebie sprowadził.'),
      leave: L('The ministers of PPS resign in protest, and the party goes into opposition.', 'Ministrowie PPS składają dymisję na znak protestu, a partia przechodzi do opozycji.'),
    };
    Q.pl_c2_sb_result = texts[choice];
    government.writeGovernmentMirrors(Q);
    party.writeMirrors(Q);
    return stageEvents(S).sabres;
  }

  // ---- The price of a place in the cabinet (G2A): about every six months Piłsudski demands obedience from a PPS that sits in his cabinet or
  // backs it — a budget without amendments, the removal of his critics from the leadership of PPS, the closing of the session. PPS yields,
  // resists with its unions, its Milicja and the other parties (it succeeds when Piłsudski needs its votes, otherwise only by chance), or
  // leaves. After two concessions Piłsudski offers a place on the list of BBWR.
  const DEMANDS = Object.freeze(['budget', 'critics', 'session']);
  const DEMAND_EFFECTS = Object.freeze({
    yield: {relation: 5, factions: {pilsudczycy: -4, centrum: 4, lewica: 6}, credibility: -3},
    resist_won: {relation: -3, factions: {pilsudczycy: 2, centrum: -1, lewica: -2}, credibility: 2},
    resist_lost: {relation: -6, factions: {pilsudczycy: 4, lewica: -2}},
    leave: {relation: -6, factions: {pilsudczycy: 8, centrum: -2, lewica: -4}, credibility: 3},
  });
  const DEMAND_FIRST = rules.timeOf(1929, 11), DEMAND_GAP = 6, SUBORDINATED_AFTER = 2;
  const demands = S => (stageEvents(S).demands = stageEvents(S).demands || []);
  function demandDue(Q) {
    const S = Q.S;
    return stage3(Q) && ppsMode(S) !== 'opposition' && !!S.politics.due && S.politics.due.polish_event_sanacja_demand === 'demand:' + (demands(S).length + 1);
  }
  const demandKind = S => DEMANDS[demands(S).length % DEMANDS.length];
  function resistChance(Q) {
    if (sanacjaNeedsPPS(Q)) return 1;
    return organisationsChance(Q.S);
  }
  // Z — 1.77: the chance that the strength of our unions and the Milicja makes a cabinet give way, also on the card „Budżet w kryzysie”.
  function organisationsChance(S) {
    const ids = Object.keys(S.unions || {}), reach = ids.length ? ids.reduce((n, id) => n + S.unions[id].reach, 0) / ids.length : 0;
    const militia = S.militia && !S.militia.banned ? S.militia.strength : 0;
    return round(clip(0.1 + reach / 200 + (militia >= 300 ? 0.1 : 0), 0.1, 0.5), 4);
  }
  function demandView(Q) {
    const S = Q.S, kind = demandKind(S), member = ppsMode(S) === 'member';
    Q.pl_c2_dm_intro = ({
      budget: L('Piłsudski demands that PPS vote for the budget of the cabinet without a single amendment, and lets it be known that he will remember who did not.',
        'Piłsudski żąda, by PPS głosowała za budżetem rządu bez jednej poprawki, i daje do zrozumienia, że zapamięta, kto tego nie zrobi.'),
      critics: L('Piłsudski demands that PPS remove from its leadership the deputies who attack his rule in the Sejm and in the press.',
        'Piłsudski żąda, by PPS usunęła ze swoich władz posłów, którzy atakują jego rządy w Sejmie i w prasie.'),
      session: L('Piłsudski demands that PPS back the closing of the session of the Sejm without a single sitting.',
        'Piłsudski żąda, by PPS poparła zamknięcie sesji Sejmu bez jednego posiedzenia.')})[kind] + ' ' +
      (member ? L('The ministers of PPS must answer.', 'Ministrowie PPS muszą odpowiedzieć.') : L('PPS, which backs the cabinet from outside, must answer.', 'PPS, która popiera rząd z zewnątrz, musi odpowiedzieć.')) + ' ' +
      (sanacjaNeedsPPS(Q) ? L('Piłsudski needs our votes.', 'Piłsudski potrzebuje naszych głosów.') : L('His camp can do without our votes.', 'Sanacja może się obejść bez naszych głosów.'));
    Q.pl_c2_dm_member = member ? 1 : 0;
  }
  function demandChoose(Q, choice) {
    if (!demandDue(Q) || ['yield', 'resist', 'leave'].indexOf(choice) < 0) throw new Error('demandChoose: ' + choice);
    const S = Q.S, n = demands(S).length + 1, kind = demandKind(S), cause = 'chapter_two:demand' + n + ':' + choice;
    let text, won = null;
    if (choice === 'yield') {
      react(Q, DEMAND_EFFECTS.yield, cause);
      if (kind === 'session') precedent(Q, 'closed_session', 2);
      text = ({budget: L('PPS votes for the budget without amendments.', 'PPS głosuje za budżetem bez poprawek.'),
        critics: L('The critics of Piłsudski leave the leadership of PPS.', 'Krytycy Piłsudskiego odchodzą z władz PPS.'),
        session: L('PPS backs the closing of the session.', 'PPS popiera zamknięcie sesji.')})[kind];
      if (demands(S).filter(d => d.choice === 'yield').length + 1 >= SUBORDINATED_AFTER && !S.chapter_two.subordinated) {
        S.chapter_two.subordinated = Q.time;
        text += L(' Piłsudski now counts PPS among his own and offers its candidates places on the list of ' + campName(S) + '.', ' Piłsudski liczy już PPS do swoich i proponuje jej kandydatom miejsca na liście ' + campName(S) + '.');
      }
    } else if (choice === 'resist') {
      won = rules.roll(S, 'chapter_two:demand' + n) < resistChance(Q);
      react(Q, won ? DEMAND_EFFECTS.resist_won : DEMAND_EFFECTS.resist_lost, cause + (won ? ':won' : ':lost'));
      if (won) {
        text = L('PPS says no and lets the camp see its unions and its allies in the Sejm; Piłsudski withdraws the demand.',
          'PPS odmawia i pokazuje sanacji swoje związki i sojuszników w Sejmie; Piłsudski wycofuje żądanie.');
      } else {
        setPpsMode(Q, 'opposition');
        text = L('PPS says no, but Piłsudski does not give way: he says that his camp can govern without the socialists, and PPS finds itself in opposition.',
          'PPS odmawia, ale Piłsudski nie ustępuje: oświadcza, że sanacja obejdzie się bez socjalistów, i PPS znajduje się w opozycji.');
      }
    } else {
      react(Q, DEMAND_EFFECTS.leave, cause);
      setPpsMode(Q, 'opposition');
      text = L('PPS refuses and goes into opposition.', 'PPS odmawia i przechodzi do opozycji.');
    }
    demands(S).push({kind: kind, choice: choice, t: Q.time, won: won});
    Q.pl_c2_dm_result = text;
    government.writeGovernmentMirrors(Q);
    party.writeMirrors(Q);
    return demands(S)[n - 1];
  }

  // ---- A vote of no confidence (G3A; PL-SWITALSKI-FALL-1929): a card of the Parliament deck for a PPS in opposition, at most twice. The
  // opposition clubs vote for it, the camp, the former Revolutionary Faction, the others and NPR (unless it is in the Centrolew) against.
  // When it passes, Piłsudski appoints the next cabinet — milder while the camp is weaker, harder when it is strong — and the conflict grows.
  const NO_CONFIDENCE_KEY = 'sanacja_no_confidence', NO_CONFIDENCE_GAP = 4, NO_CONFIDENCE_MAX = 2, NO_CONFIDENCE_FROM = rules.timeOf(1929, 11);
  // Z — 2.01 (decision 3A of 14 XII 2026; the user's notes: „premierem może zostać sam Piłsudski, kiedy sytuacja jest mniej stabilna może użyć
  // swojego autorytetu”): when the Sejm overthrows a cabinet of the camp while the camp is strong, Piłsudski himself takes over the cabinet, as
  // he was premier from X 1926 to VI 1928 and from VIII to XII 1930 (PL-CARDS-2.01). His cabinet is harder: the next vote of no confidence
  // waits twice as long, and the arrests under it are heavy. P.
  const NO_CONFIDENCE_GAP_PILS = 8;
  const PILSUDSKI_PREMIER = Object.freeze({pm: 'pilsudski', pm_name: 'Józef Piłsudski'});
  const NO_CONFIDENCE_EFFECTS = Object.freeze({
    passed: {relation: -5, factions: {pilsudczycy: 5, lewica: -2}, authority: 1},
    failed: {relation: -3, factions: {pilsudczycy: 3, lewica: -1}},
  });
  const votesOfNoConfidence = S => (stageEvents(S).no_confidence = stageEvents(S).no_confidence || []);
  function noConfidenceAvailable(Q) {
    const S = Q.S;
    return stage3(Q) && Q.time >= NO_CONFIDENCE_FROM && ppsMode(S) === 'opposition' && !dissolved(S) &&
      votesOfNoConfidence(S).length < NO_CONFIDENCE_MAX && rules.cooldownRemaining(Q, NO_CONFIDENCE_KEY) === 0;
  }
  function noConfidenceTally(S) {
    const partners = S.chapter_two.centrolew ? S.chapter_two.centrolew.partners : [];
    const camp = ['bbwr', 'pps_dfr', 'other'].concat(partners.indexOf('npr') >= 0 ? [] : ['npr']);
    return {yes: S.parliament.clubs.filter(c => camp.indexOf(c.id) < 0).reduce((n, c) => n + c.seats, 0),
      no: S.parliament.clubs.filter(c => camp.indexOf(c.id) >= 0).reduce((n, c) => n + c.seats, 0)};
  }
  function noConfidenceView(Q) {
    const S = Q.S;
    Q.pl_c2_nc_intro = L('The cabinet headed by ' + S.cabinet.pm_name + ' governs against the Sejm. The club of PPS can move a vote of no confidence; if the opposition has a majority, the cabinet falls, but Piłsudski appoints the next one.',
      'Rząd, na którego czele stoi ' + S.cabinet.pm_name + ', rządzi wbrew Sejmowi. Klub PPS może złożyć wniosek o wotum nieufności; jeśli opozycja ma większość, rząd upadnie, ale Piłsudski powoła następny.');
  }
  function noConfidenceChoose(Q) {
    if (!noConfidenceAvailable(Q)) throw new Error('noConfidenceChoose: not available');
    const S = Q.S, votes = votesOfNoConfidence(S), tally = noConfidenceTally(S), passed = tally.yes > tally.no, before = S.cabinet.pm_name;
    react(Q, passed ? NO_CONFIDENCE_EFFECTS.passed : NO_CONFIDENCE_EFFECTS.failed, 'chapter_two:no_confidence' + (votes.length + 1) + (passed ? ':passed' : ':failed'));
    let next = null, milder = false;
    if (passed) {
      addHeat(S, 1);
      const strong = sanacjaStrength(Q) >= COLONELS_STRENGTH;
      milder = !strong && before !== 'Kazimierz Bartel';
      next = milder ? {pm: 'bartel', pm_name: 'Kazimierz Bartel'} : strong && S.cabinet.pm !== 'pilsudski' ? PILSUDSKI_PREMIER :
        before !== 'Walery Sławek' ? {pm: 'slawek', pm_name: 'Walery Sławek'} : PILSUDSKI_PREMIER;
      S.cabinet.pm = next.pm;
      S.cabinet.pm_name = next.pm_name;
    }
    const himself = !!next && next.pm === 'pilsudski';
    S.cooldowns[NO_CONFIDENCE_KEY] = Q.time + (himself ? NO_CONFIDENCE_GAP_PILS : NO_CONFIDENCE_GAP);
    votes.push({t: Q.time, yes: tally.yes, no: tally.no, passed: passed, before: before, after: next ? next.pm_name : null, milder: milder});
    Q.pl_c2_nc_result = passed && himself ?
      L('The Sejm passes the vote of no confidence (' + tally.yes + ' to ' + tally.no + '). The premier resigns, and Piłsudski takes over the cabinet himself; his cabinet will be still harder towards the Sejm.',
        'Sejm uchwala wotum nieufności (' + tally.yes + ' do ' + tally.no + '). Premier ustępuje, a rząd obejmuje sam Piłsudski; jego rząd będzie jeszcze twardszy wobec Sejmu.') :
      passed ?
      L('The Sejm passes the vote of no confidence (' + tally.yes + ' to ' + tally.no + '). The premier resigns, and Piłsudski appoints a new cabinet headed by ' + next.pm_name +
        (milder ? ', milder towards the Sejm.' : ', still harder towards the Sejm.'),
        'Sejm uchwala wotum nieufności (' + tally.yes + ' do ' + tally.no + '). Premier ustępuje, a Piłsudski powołuje nowy rząd; na jego czele staje ' + next.pm_name +
        (milder ? ', łagodniejszy wobec Sejmu.' : ', jeszcze twardszy wobec Sejmu.')) :
      L('The motion fails (' + tally.yes + ' to ' + tally.no + '), and the cabinet stays.', 'Wniosek upada (' + tally.yes + ' do ' + tally.no + '), a rząd zostaje.');
    government.writeGovernmentMirrors(Q);
    party.writeMirrors(Q);
    return votes[votes.length - 1];
  }

  // ---- The congress of the Centrolew (G4A; PL-KRAKOW-CONGRESS-1930): after the agreement, about VI 1930 or before the lists of an earlier
  // election, PPS chooses the programme — the defence of democracy (the alliance holds), a social and economic programme (it convinces workers
  // and peasants, but PSL Piast and the Christian Democrats leave), or the call to remove the dictatorship (it mobilises the workers, but gives
  // the camp a pretext for the arrests). The list of the Centrolew follows on the list card.
  const CONGRESS_FROM = rules.timeOf(1930, 6);
  const CONGRESS_EFFECTS = Object.freeze({
    democracy: {relation: -3, factions: {pilsudczycy: 3, centrum: -2}},
    social: {relation: -3, relations: {psl_piast: -5, pschd: -5}, factions: {pilsudczycy: 3, centrum: 2, lewica: -4}},
    dictatorship: {relation: -8, factions: {pilsudczycy: 6, centrum: 4, lewica: -4}},
  });
  const CONGRESS_VOTES = Object.freeze({democracy: [['new_middle'], 0.3], social: [['workers', 'rural'], 0.8], dictatorship: [['workers'], 0.6]});
  function congressDue(Q) {
    const S = Q.S, next = S.parliament.next_election;
    if (!stage3(Q) || !S.chapter_two.centrolew || stageEvents(S).congress || ppsMode(S) !== 'opposition') return false;
    if (dissolved(S)) return !!next && Q.time <= next.time - 2;
    return Q.time >= CONGRESS_FROM;
  }
  // Z — 1.60 (audit of chapter II): the option of the social programme names only the partners who are really in the agreement.
  function congressView(Q) {
    const c = Q.S.chapter_two.centrolew, leaving = ((c && c.partners) || []).filter(p => p === 'psl_piast' || p === 'pschd');
    Q.pl_c2_cg_social_cost = leaving.length ? L(', but ' + leaving.map(p => government.ACTOR_PROFILES[p].name).join(' and ') + (leaving.length > 1 ? ' leave' : ' leaves') + ' the agreement',
      ', ale z porozumienia ' + (leaving.length > 1 ? 'odchodzą ' : 'odchodzi ') + leaving.map(p => p === 'pschd' ? 'chadecja' : PARTY_WITH[p]).join(' i ')) : '';
  }
  function congressChoose(Q, choice) {
    if (!congressDue(Q) || !CONGRESS_EFFECTS[choice]) throw new Error('congressChoose: ' + choice);
    const S = Q.S, c = S.chapter_two.centrolew, electorate = globalThis.PolishElectorate;
    react(Q, CONGRESS_EFFECTS[choice], 'chapter_two:congress:' + choice);
    const leaving = choice === 'social' ? c.partners.filter(p => p === 'psl_piast' || p === 'pschd') : [];
    c.programme = choice;
    c.list_partners = c.partners.filter(p => leaving.indexOf(p) < 0);
    const spec = CONGRESS_VOTES[choice];
    if (electorate && S.society && Array.isArray(S.society.cells)) {
      electorate.shiftPps(S, cell => spec[0].indexOf(cell.class_id) >= 0, spec[1]);
      electorate.writeClassMirrors(Q);
      electorate.recomputeSupport(Q);
    }
    if (choice === 'dictatorship') addHeat(S, 1);
    stageEvents(S).congress = {choice: choice, t: Q.time, leaving: leaving};
    Q.pl_c2_cg_result = ({
      democracy: L('The congress in Kraków calls for the defence of parliamentary democracy and of the rule of law, and the whole alliance stands behind it.',
        'Kongres w Krakowie wzywa do obrony demokracji parlamentarnej i praworządności, a za uchwałą staje całe porozumienie.'),
      social: L('The congress adopts a social and economic programme: the protection of labour, the land reform and the fight against high prices. Workers and peasants listen more closely',
        'Kongres przyjmuje program społeczno-gospodarczy: ochronę pracy, reformę rolną i walkę z drożyzną. Robotnicy i chłopi słuchają uważniej') +
        (leaving.length ? L(', but ' + leaving.map(p => government.ACTOR_PROFILES[p].name).join(' and ') + ' leave the agreement.', ', ale z porozumienia ' + (leaving.length > 1 ? 'odchodzą ' : 'odchodzi ') +
          leaving.map(p => p === 'pschd' ? 'chadecja' : PARTY_WITH[p]).join(' i ') + '.') : '.'),
      dictatorship: L('The congress vows to fight until the dictatorship of Piłsudski is removed. The halls are full, but the premier promises consequences, and the camp has a pretext to strike at the opposition.',
        'Kongres zapowiada walkę aż do usunięcia dyktatury Piłsudskiego. Sale są pełne, ale premier zapowiada konsekwencje, a sanacja ma pretekst, by uderzyć w opozycję.'),
    })[choice];
    party.writeMirrors(Q);
    return stageEvents(S).congress;
  }
  // The partners of PPS on the list of the Centrolew: those of the agreement who stayed after the congress and stand on no other list.
  function centrolewListPartners(Q, electionId) {
    const S = Q.S, c = S.chapter_two.centrolew;
    if (!c) return [];
    const taken = (S.parliament.alliances || []).filter(a => a.election_id === electionId && a.status === 'accepted');
    return (c.list_partners || c.partners).filter(p => !taken.some(a => a.members.indexOf(p) >= 0) && S.actors.relations[p] !== undefined);
  }
  // Z — 1.87 (decision 5B of 13 XII 2026): the list of the democratic left within the agreement — PPS with its left partners; the centre
  // partners left out take it badly (−5 each, P).
  const AGREEMENT_LEFT = Object.freeze(['psl_wyzwolenie', 'npr']), AGREEMENT_CENTRE = Object.freeze(['psl_piast', 'pschd']);
  const LEFT_OUT_RELATION = -5;
  const PARTY_NOM = Object.freeze({pps: 'PPS', psl_wyzwolenie: 'PSL „Wyzwolenie”', npr: 'NPR', psl_piast: 'PSL „Piast”', pschd: 'chadecja'});
  const capitalFirst = text => (text ? text.charAt(0).toUpperCase() + text.slice(1) : text);
  function centrolewLeftList(Q, electionId) {
    const all = centrolewListPartners(Q, electionId), partners = all.filter(p => AGREEMENT_LEFT.indexOf(p) >= 0);
    const leftOut = all.filter(p => AGREEMENT_CENTRE.indexOf(p) >= 0), relations = {bbwr: -3};
    for (const p of partners) relations[p] = 3;
    for (const p of leftOut) relations[p] = LEFT_OUT_RELATION;
    return {members: ['pps'].concat(partners), left_out: leftOut, name: 'The Left in Defence of the Republic', name_pl: 'Lewica w obronie Republiki',
      effects: {relation: -2, relations: relations, factions: {pilsudczycy: 2}}};
  }
  // The list card after the dissolution with the agreement: the lists of chapter I give way to those of the agreement, named by their parties.
  const agreementListsShown = Q => sanacjaRule(Q) && !!Q.S.chapter_two && !!Q.S.chapter_two.dissolution && !!Q.S.chapter_two.centrolew;
  function agreementListView(Q) {
    const S = Q.S, c = S.chapter_two && S.chapter_two.centrolew, w = campListWindow(Q);
    Q.pl_list_agreement_lists = agreementListsShown(Q) ? 1 : 0;
    if (!c || !w.election_id) return;
    const names = ids => andList(ids.map(p => L(government.ACTOR_PROFILES[p].name, PARTY_NOM[p] || p)), L(' and ', ' i '));
    Q.pl_list_centrolew_members = names(['pps'].concat(centrolewListPartners(Q, w.election_id)));
    // Z — 1.90 (decision 11B): the list of the agreement of the left bears its name.
    Q.pl_list_centrolew_label = c.kind === 'left' ? L('“The Left in Defence of the Republic”', '„Lewica w obronie Republiki”') : L('the Centrolew', 'Centrolewu');
    const gone = (c.partners || []).filter(p => (c.list_partners || c.partners).indexOf(p) < 0);
    Q.pl_list_centrolew_gone = gone.length ? ' ' + L(names(gone) + ' left the agreement after the congress.',
      capitalFirst(names(gone)) + (gone.length > 1 ? ' odeszły' : gone[0] === 'pschd' ? ' odeszła' : ' odeszło') + ' z porozumienia po kongresie.') : '';
    const left = centrolewLeftList(Q, w.election_id);
    Q.pl_list_centrolew_left_members = names(left.members);
    const many = left.left_out.length > 1;
    Q.pl_list_centrolew_left_cut = left.left_out.length ? L(names(left.left_out) + ' will take it badly, and our relations with ' + (many ? 'them' : 'it') + ' worsen.',
      names(left.left_out) + (many ? ' przyjmą' : ' przyjmie') + ' to źle, a nasze stosunki z ' + (many ? 'nimi' : left.left_out[0] === 'pschd' ? 'nią' : 'nim') + ' się pogorszą.') : '';
    Q.pl_list_centrolew_left_reason = campListStatus(Q, 'centrolew_left').reason;
  }
  function centrolewList(Q, electionId) {
    const partners = centrolewListPartners(Q, electionId), relations = {bbwr: -3};
    for (const p of partners) relations[p] = 3;
    // Z — 1.90 (decision 11B): the list of the agreement of the left bears its name; only the broad agreement goes as the Centrolew.
    const left = Q.S.chapter_two.centrolew && Q.S.chapter_two.centrolew.kind === 'left';
    return {members: ['pps'].concat(partners), name: left ? 'The Left in Defence of the Republic' : 'Centrolew', name_pl: left ? 'Lewica w obronie Republiki' : 'Centrolew',
      effects: {relation: -2, relations: relations, factions: {pilsudczycy: 2}}};
  }

  // ---- The dissolution of the Sejm (G7A): after the peak of the conflict — by default at the end of August 1930 (PL-ELECTION-1930: the
  // Sejm and the Senate were dissolved on 30 VIII 1930, the vote was held on 16 XI), from April 1930 when the conflict has grown three times
  // (the defence of the Sejm, the street, a cabinet overthrown, the call to remove the dictatorship). A PPS in the cabinet that Piłsudski
  // needs keeps the Sejm alive; chapter II then ends on 1 I 1931 without an election.
  const DISSOLUTION_DEFAULT = rules.timeOf(1930, 9), DISSOLUTION_EARLY = rules.timeOf(1930, 4), DISSOLUTION_LAST = rules.timeOf(1930, 10), HEAT_EARLY = 4;
  function dissolutionDue(Q, now) {
    const S = Q.S;
    if (dissolved(S) || now < STAGE3_FROM || now > DISSOLUTION_LAST || !latestChapterTwoElection(Q) || Q.sejm_election_in_progress) return false;
    if (ppsMode(S) === 'member' && sanacjaNeedsPPS(Q)) return false;
    return now >= DISSOLUTION_DEFAULT || (now >= DISSOLUTION_EARLY && heat(S) >= HEAT_EARLY);
  }
  function dissolveSejm(Q, now) {
    const S = Q.S, institutions = globalThis.PolishInstitutions;
    const day = now === DISSOLUTION_DEFAULT ? '1930-08-30' : isoDay(now);
    const record = institutions.scheduleElection({kind: 'dissolution', dissolved_at: day, announced_at: day, basis: 'presidential_dissolution_1926'});
    S.parliament.next_election = record;
    S.chapter_two.dissolution = {t: now, dissolved_at: day, vote_date: record.vote_date, early: now < DISSOLUTION_DEFAULT};
    S.history.reasons.push({t: now, kind: 'sanacja_dissolution', vote_date: record.vote_date});
    // Z — 2.01 (decision 3A): Piłsudski takes over the cabinet himself to lead the camp into the election, as on 25 VIII 1930.
    if (S.cabinet && S.cabinet.status === 'active' && S.cabinet.sanacja && S.cabinet.pm !== 'pilsudski') {
      S.chapter_two.dissolution.premier_before = S.cabinet.pm_name;
      S.cabinet.pm = PILSUDSKI_PREMIER.pm;
      S.cabinet.pm_name = PILSUDSKI_PREMIER.pm_name;
      S.chapter_two.dissolution.pils_premier = true;
      S.history.reasons.push({t: now, kind: 'pils_premier_dissolution', before: S.chapter_two.dissolution.premier_before});
      notice(S, now, 'Before the dissolution of the Sejm Piłsudski takes over the cabinet himself, to lead his camp into the election.',
        'Przed rozwiązaniem Sejmu rząd obejmuje sam Piłsudski, żeby poprowadzić sanację do wyborów.');
      government.writeGovernmentMirrors(Q);
    }
    notice(S, now, 'The President has dissolved the Sejm and the Senate; the election is held on ' + record.vote_date + '.',
      'Prezydent rozwiązał Sejm i Senat; wybory odbędą się ' + rules.dateText(record.vote_date) + '.');
    bbwrWave(Q);
    return S.chapter_two.dissolution;
  }

  // ---- The second wave of BBWR (G8): when the Sejm is dissolved, BBWR wins over another share of the voters of the other parties — scaled by
  // the strength of the camp (the authority of Piłsudski, the times, the President, the Sejm), less from the parties of the Centrolew, which
  // stand together, and from a PPS in opposition; none from the KPP (P). The abuses at the count follow (electionAbuse).
  const BBWR_WAVE = Object.freeze({npr: 0.40, psl_piast: 0.40, pschd: 0.35, psl_wyzwolenie: 0.20, minorities_bloc: 0.20, zln: 0.15, other: 0.6});
  const BBWR_WAVE_PPS = Object.freeze({member: 0.15, external_support: 0.10, opposition: 0.03});
  const BBWR_WAVE_UNITED = 0.6;
  function bbwrWave(Q) {
    const S = Q.S, electorate = globalThis.PolishElectorate, ev = stageEvents(S);
    if (!bbwrFounded(Q) || !electorate || !S.society || !Array.isArray(S.society.cells) || ev.wave) return null;
    const factor = round(clip((sanacjaStrength(Q) - 40) / 30, 0, 1.3), 4);
    const united = S.chapter_two.centrolew ? S.chapter_two.centrolew.list_partners || S.chapter_two.centrolew.partners : [];
    const shares = Object.assign({}, BBWR_WAVE, {pps: BBWR_WAVE_PPS[ppsMode(S)] || 0.03});
    for (const p of united) if (shares[p] !== undefined) shares[p] *= BBWR_WAVE_UNITED;
    for (const cell of S.society.cells) {
      if (typeof cell.propensity.bbwr !== 'number') continue;
      for (const party of Object.keys(shares)) {
        if (typeof cell.propensity[party] === 'number') electorate.transfer(cell, party, 'bbwr', cell.propensity[party] * shares[party] * factor);
      }
    }
    ev.wave = {t: Q.time, factor: factor};
    electorate.writeClassMirrors(Q);
    electorate.recomputeSupport(Q);
    return ev.wave;
  }

  // ---- The arrests (G5A; PL-BREST-1930): after the dissolution, only against a PPS in opposition and only when the camp is strong — more
  // likely after the call to remove the dictatorship and after a fight in the streets. They hit the press, the money and the members of the
  // party and its Milicja; PPS stays legal. Historically on the night of 9/10 IX 1930 (Barlicki, Dubois, Lieberman, Pragier, Ciołkosz, Mastek).
  // Z — 1.87 (the user's note and decision 6A of 13 XII 2026): the arrests always come against a PPS in opposition after the dissolution, as
  // in IX 1930; the strength of the camp decides only how heavy they are. A camp below 55, unless roused by the call to remove the dictatorship
  // or a fight in the streets, arrests fewer people: half the losses of the press, the money, the members and the Milicja (P). Z — 1.53–1.86:
  // they came only from a strength of 55 and then by a roll.
  // Z — 1.88 (the user's note and decision 1B of 13 XII 2026): they come also when PPS sits in the cabinet of the camp or backs it from outside;
  // then the police take the leaders of the rest of the opposition, PPS loses nothing, and the event polish_event_brest_cabinet asks it to stay
  // silent or to protest and leave the cabinet (Z — 1.53–1.87: no arrests at all while PPS was not in opposition).
  const ARRESTS_STRENGTH = 55, ARRESTS_LIGHT = 0.5, ARRESTS_PILS_LIGHT = 0.75;
  function arrestsRoll(Q, now) {
    const S = Q.S, ev = stageEvents(S), next = S.parliament.next_election, mode = ppsMode(S), ours = mode === 'opposition';
    if (!dissolved(S) || ev.arrests || !next || now >= next.time) return null;
    // The arrests follow the congress of the Centrolew while it can still be held (PL-BREST-1930: the congress in June, the arrests in
    // September), so that its resolution weighs on them.
    if (ours && S.chapter_two.centrolew && !ev.congress && now <= next.time - 2) return null;
    const strength = sanacjaStrength(Q);
    const radical = ev.congress && ev.congress.choice === 'dictatorship', street = ev.sabres && ev.sabres.choice === 'street';
    // Z — 2.01 (3A): under a cabinet of Piłsudski himself the arrests of a weaker camp are heavier — three quarters of the full losses
    // instead of a half; the camp still takes only several leaders (6A of 1.87).
    const himself = !!S.cabinet && S.cabinet.status === 'active' && S.cabinet.pm === 'pilsudski';
    const heavy = !!(strength >= ARRESTS_STRENGTH || radical || street), share = heavy ? 1 : himself ? ARRESTS_PILS_LIGHT : ARRESTS_LIGHT;
    ev.arrests = {t: now, happened: true, chance: 1, heavy: heavy, pps_mode: mode, share: share, premier: S.cabinet ? S.cabinet.pm_name : null};
    if (ours) {
      party.addPressRestriction(Q, {id: 'brest:t' + now, event_id: 'chapter_two:arrests', reach_penalty: Math.round(10 * share), expires_at: now + 3});
      S.party_orgs.cash = round(Math.max(0, S.party_orgs.cash - Math.min(2, S.party_orgs.cash * 0.25) * share), 2);
      S.party_orgs.apparatus.member_index = round(S.party_orgs.apparatus.member_index * (1 - 0.05 * share), 4);
      if (S.militia) S.militia.strength = Math.round(S.militia.strength * (1 - 0.15 * share));
    }
    S.chapter_two.precedents = S.chapter_two.precedents || [];
    if (!S.chapter_two.precedents.some(p => p.id === 'arrests')) {
      politics.addLogEntry(S, 'precedent', 'sanacja:arrests', now);
      S.politics.democracy = clip(S.politics.democracy - 3, 0, 100);
      S.chapter_two.precedents.push({id: 'arrests', t: now, democracy: -3});
    }
    if (ours) S.politics.due.polish_event_brest = 'arrests';
    else S.politics.due.polish_event_brest_cabinet = 'arrests';
    S.history.reasons.push({t: now, kind: 'sanacja_arrests', heavy: heavy, pps_mode: mode});
    return ev.arrests;
  }

  // ---- Z — 1.88 (the user's note and decisions 1B and 2A of 13 XII 2026): the arrests while PPS sits in the cabinet of the camp or backs it
  // from outside. PPS stays silent and keeps its place, or protests and leaves the cabinet (withdraws its support) for the opposition; the camp
  // then arrests none of its people (2A). An alternate-history course: in IX 1930 PPS was in opposition (PL-BREST-1930). Game values (P).
  const BREST_CABINET_EFFECTS = Object.freeze({
    silent: {relations: {psl_wyzwolenie: -5, psl_piast: -5}, factions: {pilsudczycy: -2, centrum: 3, lewica: 6}},
    protest: {relations: {psl_wyzwolenie: 5, psl_piast: 3}},
  });
  function brestCabinetDue(Q) {
    const S = Q.S;
    return sanacjaRule(Q) && S.chapter.status === 'active' && !!S.politics.due && S.politics.due.polish_event_brest_cabinet === 'arrests' &&
      !stageEvents(S).brest_cabinet && ['member', 'external_support'].indexOf(ppsMode(S)) >= 0;
  }
  function brestCabinetView(Q) {
    const arrests = stageEvents(Q.S).arrests;
    Q.pl_c2_bc_light = arrests && arrests.heavy === false ? 1 : 0;
    Q.pl_c2_bc_member = ppsMode(Q.S) === 'member' ? 1 : 0;
  }
  function brestCabinetChoose(Q, choice) {
    if (!brestCabinetDue(Q) || !BREST_CABINET_EFFECTS[choice]) throw new Error('brestCabinetChoose: ' + choice);
    const S = Q.S, mode = ppsMode(S), member = mode === 'member', cause = 'chapter_two:brest_cabinet:' + choice + ':t' + Q.time;
    let text;
    if (choice === 'silent') {
      react(Q, BREST_CABINET_EFFECTS.silent, cause);
      text = member ? L('PPS says nothing about the arrests and stays in the cabinet. The Left of PPS is indignant, and our relations with PSL Wyzwolenie and PSL Piast worsen.',
        'PPS milczy o aresztowaniach i zostaje w rządzie. Lewica PPS jest oburzona, a nasze stosunki z PSL „Wyzwolenie” i PSL „Piast” się pogarszają.') :
        L('PPS says nothing about the arrests and goes on backing the cabinet. The Left of PPS is indignant, and our relations with PSL Wyzwolenie and PSL Piast worsen.',
          'PPS milczy o aresztowaniach i nadal popiera rząd. Lewica PPS jest oburzona, a nasze stosunki z PSL „Wyzwolenie” i PSL „Piast” się pogarszają.');
    } else {
      setPpsMode(Q, 'opposition');
      react(Q, STANCE_EFFECTS.opposition, cause + ':opposition');
      react(Q, BREST_CABINET_EFFECTS.protest, cause);
      stageEvents(S).stances = (stageEvents(S).stances || []).concat([{choice: 'opposition', effect: 'opposition', t: Q.time, via: 'brest_cabinet'}]);
      government.writeGovernmentMirrors(Q);
      text = member ? L('PPS protests against the arrests, and its ministers leave the cabinet; the party goes into opposition.',
        'PPS protestuje przeciw aresztowaniom, a jej ministrowie odchodzą z rządu; partia przechodzi do opozycji.') :
        L('PPS protests against the arrests and withdraws its support from the cabinet; the party goes into opposition.',
          'PPS protestuje przeciw aresztowaniom i wycofuje poparcie dla rządu; partia przechodzi do opozycji.');
    }
    stageEvents(S).brest_cabinet = {choice: choice, t: Q.time, pps_mode: mode};
    S.history.actions.push({t: Q.time, action_id: 'event.brest_cabinet.' + choice, cost_t: 0});
    Q.pl_c2_bc_result = text;
    party.writeMirrors(Q);
    return stageEvents(S).brest_cabinet;
  }

  // ---- The answer to the arrests (G6A): a protest and the campaign (historically; PL-BREST-1930: the Supreme Council of PPS kept the party on
  // the legal path), a general strike (it succeeds with ready unions against a camp that is not too strong; a failure costs the unions), or an
  // armed resistance — rare: a strong Milicja and the partners of the Centrolew. A success forces the camp to free the prisoners and to abuse
  // less at the count, and an armed one weakens the camp; a defeat breaks the Milicja, suspends the press and costs members, but PPS stays legal.
  const BREST_EFFECTS = Object.freeze({
    protest: {factions: {lewica: 2}, credibility: 2},
    strike_won: {relation: -8, factions: {pilsudczycy: 6, centrum: 2, lewica: -4}},
    strike_lost: {relation: -6, factions: {pilsudczycy: 4, centrum: 4}},
    armed_won: {relation: -15, factions: {pilsudczycy: 10, centrum: 4, lewica: -6}},
    armed_lost: {relation: -15, factions: {pilsudczycy: 8, centrum: 8, lewica: -2}},
  });
  const ARMED_SETBACK = 10;
  function brestDue(Q) {
    const S = Q.S;
    return sanacjaRule(Q) && S.chapter.status === 'active' && !!S.politics.due && S.politics.due.polish_event_brest === 'arrests' && !stageEvents(S).brest;
  }
  const unionMean = (S, field) => {
    const ids = Object.keys(S.unions || {});
    return ids.length ? ids.reduce((n, id) => n + (S.unions[id][field] || 0), 0) / ids.length : 0;
  };
  function strikeChance(Q) {
    const S = Q.S;
    return round(clip(unionMean(S, 'readiness') / 200 + unionMean(S, 'reach') / 200 - (sanacjaStrength(Q) - 50) / 100, 0.1, 0.6), 4);
  }
  // Z — 1.90 (the user's note of 13 XII 2026: „opcja oporu zbrojnego powinna być dostępna zawsze, ale tylko bardziej skuteczna w zależności od
  // siły Milicji/AS oraz partnerów”): the armed resistance has no threshold. Its chance grows with the members of the Milicja (up to +0.10 at
  // 1000), its training (up to +0.056), the Akcja Socjalistyczna (+0.03), each partner of the agreement (+0.025) and an army that hesitates
  // (+0.10); from 0.02 to 0.40. A banned Milicja counts only by its partners. Game values (P); 1.54–1.89 needed 400 members and two partners.
  const ARMED = Object.freeze({base: 0.02, members: 0.10, members_full: 1000, training: 0.08, as: 0.03, partner: 0.025, army: 0.10, min: 0.02, max: 0.40});
  function armedPartners(S) {
    const c = S.chapter_two && S.chapter_two.centrolew;
    return c ? (c.list_partners || c.partners).length : 0;
  }
  function armedChance(Q) {
    const S = Q.S, army = forceOf(S, ARMY), m = S.militia, active = !!m && !m.banned;
    const members = active ? ARMED.members * Math.min(1, m.strength / ARMED.members_full) : 0;
    const training = active ? ARMED.training * (m.militancy || 0) : 0;
    const as = active && m.stage === 2 ? ARMED.as : 0;
    return round(clip(ARMED.base + members + training + as + ARMED.partner * armedPartners(S) + (army && army.loyalty_pils < 0.5 ? ARMED.army : 0),
      ARMED.min, ARMED.max), 4);
  }
  // The chance in words for the option: slim, small, fair or real.
  function armedChanceWords(Q) {
    const p = armedChance(Q);
    return p < 0.08 ? L('slim', 'nikłe') : p < 0.16 ? L('small', 'małe') : p < 0.25 ? L('fair', 'umiarkowane') : L('real', 'spore');
  }
  function brestStatus(Q, choice) {
    if (!brestDue(Q) || ['protest', 'strike', 'armed'].indexOf(choice) < 0) return no('');
    return OK;
  }
  function brestView(Q) {
    const arrests = stageEvents(Q.S).arrests;
    Q.pl_c2_br_light = arrests && arrests.heavy === false ? 1 : 0;
    Q.pl_c2_br_armed_why = '';
    Q.pl_c2_br_armed_chance = armedChanceWords(Q);
  }
  function brestChoose(Q, choice) {
    const status = brestStatus(Q, choice);
    if (!status.available) throw new Error('brestChoose: ' + choice + ': ' + status.reason);
    const S = Q.S, arrests = stageEvents(S).arrests, cause = 'chapter_two:brest:' + choice;
    let text, won = null;
    if (choice === 'protest') {
      react(Q, BREST_EFFECTS.protest, cause);
      text = L('PPS protests at rallies and in the press, but keeps to the legal path and goes on with the campaign.', 'PPS protestuje na wiecach i w prasie, ale trzyma się drogi legalnej i prowadzi dalej kampanię.');
    } else if (choice === 'strike') {
      won = rules.roll(S, 'chapter_two:brest_strike') < strikeChance(Q);
      react(Q, won ? BREST_EFFECTS.strike_won : BREST_EFFECTS.strike_lost, cause + (won ? ':won' : ':lost'));
      if (won) {
        arrests.freed = Q.time;
        party.liftPressRestriction(Q, 'brest:t' + arrests.t);
        text = L('The factories and the railways stop. After a few days the camp gives way: the prisoners are released, and the election will be watched more closely.',
          'Stają fabryki i koleje. Po kilku dniach sanacja ustępuje: więźniowie wychodzą na wolność, a wybory będą pilniej obserwowane.');
      } else {
        for (const id of Object.keys(S.unions || {})) {
          S.unions[id].reach = clip(S.unions[id].reach - 4, 0, 100);
          S.unions[id].trust = clip(S.unions[id].trust - 5, 0, 100);
        }
        text = L('Only some factories stop, and the strike fades after a day; the unions lose members and the trust of the workers.',
          'Staje tylko część fabryk, a strajk gaśnie po jednym dniu; związki tracą członków i zaufanie robotników.');
      }
    } else {
      won = rules.roll(S, 'chapter_two:brest_armed') < armedChance(Q);
      react(Q, won ? BREST_EFFECTS.armed_won : BREST_EFFECTS.armed_lost, cause + (won ? ':won' : ':lost'));
      if (won) {
        arrests.freed = Q.time;
        party.liftPressRestriction(Q, 'brest:t' + arrests.t);
        S.chapter_two.setback = ARMED_SETBACK;
        S.politics.violence = clip(S.politics.violence + 10, 0, 100);
        text = L('The Milicja and our partners stand up in several cities, and the army hesitates to fire. The camp gives way: the prisoners are released, but blood has been shed.',
          'Milicja i nasi partnerzy wychodzą do walki w kilku miastach, a wojsko waha się strzelać. Sanacja ustępuje: więźniowie wychodzą na wolność, ale polała się krew.');
      } else {
        S.militia.strength = Math.round(S.militia.strength * 0.3);
        party.addPressRestriction(Q, {id: 'suspension:t' + Q.time, event_id: cause, reach_penalty: 20, expires_at: Q.time + 4});
        S.party_orgs.apparatus.member_index = round(S.party_orgs.apparatus.member_index * 0.9, 4);
        S.politics.violence = clip(S.politics.violence + 8, 0, 100);
        S.chapter_two.armed_defeat = Q.time;
        text = L('The army and the police crush the resistance in a few days. The Milicja is broken, more leaders go to prison and "Robotnik" is suspended, but PPS remains a legal party.',
          'Wojsko i policja w kilka dni łamią opór. Milicja jest rozbita, kolejni przywódcy trafiają do więzienia, a „Robotnik” zostaje zawieszony, ale PPS pozostaje legalną partią.');
      }
    }
    stageEvents(S).brest = {choice: choice, t: Q.time, won: won};
    Q.pl_c2_br_result = text;
    party.writeMirrors(Q);
    return stageEvents(S).brest;
  }

  // ---- The confiscations of "Robotnik" (G10A; PL-ROBOTNIK-CONFISCATIONS-1929-30): for a PPS in opposition, once, from XII 1929, when the
  // press decree is in force or the camp is strong. Print with blank spaces where the confiscated texts were, tone down, or print in defiance
  // and risk a trial.
  const ROBOTNIK_FROM = rules.timeOf(1929, 12);
  const ROBOTNIK_EFFECTS = Object.freeze({
    blank: {factions: {lewica: -1}, credibility: 2},
    tone: {relation: 2, factions: {lewica: 4}, credibility: -3},
    defy: {relation: -3, factions: {pilsudczycy: 2, lewica: -3}, credibility: 3},
  });
  const robotnikDue = Q => stage3(Q) && !stageEvents(Q.S).robotnik && ppsMode(Q.S) === 'opposition' && Q.time >= ROBOTNIK_FROM &&
    (!!Q.S.chapter_two.press_law || (Q.S.chapter_two.precedents || []).some(p => p.id === 'decree_withheld') || sanacjaStrength(Q) >= 55);
  function robotnikChoose(Q, choice) {
    if (!robotnikDue(Q) || !ROBOTNIK_EFFECTS[choice]) throw new Error('robotnikChoose: ' + choice);
    const S = Q.S;
    react(Q, ROBOTNIK_EFFECTS[choice], 'chapter_two:robotnik:' + choice);
    let trial = null, text;
    if (choice === 'blank') {
      party.addPressRestriction(Q, {id: 'robotnik:t' + Q.time, event_id: 'chapter_two:robotnik', reach_penalty: 5, expires_at: Q.time + 2});
      text = L('"Robotnik" comes out with blank spaces where the confiscated texts were, and its readers understand them well.',
        '„Robotnik” wychodzi z białymi plamami w miejscu skonfiskowanych tekstów, a czytelnicy dobrze je rozumieją.');
    } else if (choice === 'tone') {
      text = L('"Robotnik" writes more cautiously, and the confiscations become rarer; the Left of the party says that we have bowed to the censor.',
        '„Robotnik” pisze ostrożniej i konfiskat jest mniej; Lewica partii mówi, że ugięliśmy się przed cenzorem.');
    } else {
      trial = rules.roll(S, 'chapter_two:robotnik_trial') < 0.5;
      if (trial) {
        S.party_orgs.cash = round(Math.max(0, S.party_orgs.cash - 1), 2);
        party.addPressRestriction(Q, {id: 'robotnik:t' + Q.time, event_id: 'chapter_two:robotnik', reach_penalty: 10, expires_at: Q.time + 3});
      }
      text = trial ? L('"Robotnik" prints the confiscated articles again; the editor is tried and fined, and the next issues are seized.',
        '„Robotnik” drukuje skonfiskowane artykuły jeszcze raz; redaktor staje przed sądem i płaci grzywnę, a kolejne numery są zajmowane.') :
        L('"Robotnik" prints the confiscated articles again, and the prosecutor lets it pass.', '„Robotnik” drukuje skonfiskowane artykuły jeszcze raz, a prokurator puszcza to płazem.');
    }
    stageEvents(S).robotnik = {choice: choice, t: Q.time, trial: trial};
    Q.pl_c2_rb_result = text;
    party.writeMirrors(Q);
    return stageEvents(S).robotnik;
  }

  // ---- The pacification of Eastern Galicia (G10A; PL-PACIFICATION-1930): from X 1930, once. The Sejm is dissolved, so PPS can condemn the
  // methods in its press, promise a committee in the next Sejm, or keep silent; a PPS in the cabinet protests inside it.
  const PACIFICATION_AT = rules.timeOf(1930, 10);
  const PACIFICATION_EFFECTS = Object.freeze({
    condemn: {relation: -4, relations: {other_minorities_rep: 6}, factions: {pilsudczycy: 4, lewica: -2}, credibility: 1},
    commission: {relation: -2, relations: {other_minorities_rep: 3}, factions: {pilsudczycy: 2}},
    silent: {relations: {other_minorities_rep: -5}, factions: {lewica: 3}},
  });
  const pacificationDue = Q => sanacjaRule(Q) && Q.S.chapter.status === 'active' && !stageEvents(Q.S).pacification && Q.time >= PACIFICATION_AT &&
    !Q.sejm_election_in_progress && !!latestChapterTwoElection(Q);
  // Z — 1.81 (follow-up 14): with an agreement with the Ukrainian parties (the road of the autonomy card) our partners wait for our word: a
  // condemnation counts 3 more with the minorities, silence 5 less and breaks the agreement (P).
  const PARTNER_MORE = Object.freeze(['condemn', 'm_stop']), PARTNER_LESS = Object.freeze(['silent', 'm_allow']);
  const ukrainianPartners = S => !!projects.ukrainianAgreement && projects.ukrainianAgreement(S);
  function withPartners(Q, effects, choice) {
    if (!ukrainianPartners(Q.S)) return effects;
    const extra = PARTNER_MORE.indexOf(choice) >= 0 ? projects.FOLLOW.partners_more : PARTNER_LESS.indexOf(choice) >= 0 ? projects.FOLLOW.partners_less : 0;
    if (!extra) return effects;
    const out = Object.assign({}, effects, {relations: Object.assign({}, effects.relations || {})});
    out.relations.other_minorities_rep = (out.relations.other_minorities_rep || 0) + extra;
    return out;
  }
  function partnersSentence(Q) {
    return ukrainianPartners(Q.S) ? L(' Our partners in the Ukrainian parties wait for the word of PPS: if we keep silent, our agreement with them breaks.',
      ' Nasi partnerzy z ukraińskich partii czekają na słowo PPS: jeśli przemilczymy pacyfikację, nasze porozumienie z nimi się rozpadnie.') : '';
  }
  function partnersAfter(Q, choice) {
    if (!ukrainianPartners(Q.S) || PARTNER_LESS.indexOf(choice) < 0) return '';
    projects.breakUkrainianAgreement(Q);
    return L(' Our agreement with the Ukrainian parties breaks.', ' Nasze porozumienie z ukraińskimi partiami się rozpada.');
  }
  function pacificationView(Q) {
    Q.pl_c2_pc_member = ppsMode(Q.S) === 'member' ? 1 : 0;
    Q.pl_c2_pc_partners = partnersSentence(Q);
  }
  function pacificationChoose(Q, choice) {
    if (!pacificationDue(Q) || !PACIFICATION_EFFECTS[choice]) throw new Error('pacificationChoose: ' + choice);
    const S = Q.S, member = ppsMode(S) === 'member';
    react(Q, withPartners(Q, PACIFICATION_EFFECTS[choice], choice), 'chapter_two:pacification:' + choice);
    // Z — 1.57 (2A): as on the path L — a condemnation builds multinationality, silence nationalism.
    if (choice === 'condemn') rules.seedProfile(Q, 'federalism', 2, 'chapter_two:pacification:' + choice);
    if (choice === 'silent') rules.seedProfile(Q, 'nationalism', 1, 'chapter_two:pacification:' + choice);
    stageEvents(S).pacification = {choice: choice, t: Q.time};
    Q.pl_c2_pc_result = ({
      condemn: member ? L('The ministers of PPS protest in the cabinet against the beating of the villagers, and "Robotnik" writes about it.', 'Ministrowie PPS protestują w rządzie przeciw biciu chłopów, a „Robotnik” o tym pisze.') :
        L('"Robotnik" condemns the collective punishment of the Ukrainian villages; the Ukrainian press notes that the socialists alone write about it calmly.',
          '„Robotnik” potępia zbiorowe karanie ukraińskich wsi; prasa ukraińska zauważa, że tylko socjaliści piszą o tym uczciwie.'),
      commission: L('PPS announces that in the new Sejm it will demand a committee to examine the pacification.', 'PPS zapowiada, że w nowym Sejmie zażąda komisji do zbadania pacyfikacji.'),
      silent: L('PPS says nothing about the pacification.', 'PPS milczy o pacyfikacji.'),
    })[choice] + partnersAfter(Q, choice);
    party.writeMirrors(Q);
    return stageEvents(S).pacification;
  }

  // ---- The first signs of the crisis (G9A; PL-DEPRESSION-1929-30): from I 1930 the output falls a little and the countryside suffers; the
  // good times of the camp end (a decline, not yet the crisis of chapter III). Added when the time comes, so chapter I does not change.
  const DEPRESSION_SHOCKS = Object.freeze([
    {id: 'depression_1930:output', channel: 'output', value: -0.65, starts_at: rules.timeOf(1930, 1), ends_at: null},
    {id: 'depression_1930:agrarian', channel: 'agrarian', value: 1, starts_at: rules.timeOf(1930, 1), ends_at: null},
  ]);
  function depressionShocks(Q) {
    const E = Q.S.economy, economy = globalThis.PolishEconomy;
    if (!E || !economy || !economy.addShock) return;
    for (const shock of DEPRESSION_SHOCKS) economy.addShock(E, Object.assign({}, shock));
  }

  // At each settlement on the path S in the third stage.
  function stageThreeSettle(Q, now) {
    const S = Q.S;
    if (now >= rules.timeOf(1929, 12)) depressionShocks(Q);
    if (now < STAGE3_FROM || !latestChapterTwoElection(Q) || !S.parliament.speaker) return;
    // The price of a place in the cabinet, about every six months.
    const n = demands(S).length, last = n ? demands(S)[n - 1].t : null;
    if (!dissolved(S) && ppsMode(S) !== 'opposition' && n < DEMANDS.length && S.politics.due.polish_event_sanacja_demand !== 'demand:' + (n + 1) &&
      now >= Math.max(DEMAND_FIRST, last === null ? DEMAND_FIRST : last + DEMAND_GAP)) {
      S.politics.due.polish_event_sanacja_demand = 'demand:' + (n + 1);
    }
    // The session closed without a sitting (V–VI 1930), when the officers came earlier and the camp is strong.
    const sabres = stageEvents(S).sabres;
    if (now === rules.timeOf(1930, 6) && !dissolved(S) && sabres && sabres.variant === 'officers' && sanacjaStrength(Q) >= 55 &&
      !(S.chapter_two.precedents || []).some(p => p.id === 'closed_session')) {
      precedent(Q, 'closed_session', 1);
      notice(S, now, 'The President has opened the session of the Sejm and adjourned it the same day; it is closed without a single sitting.',
        'Prezydent otworzył sesję Sejmu i tego samego dnia ją odroczył; zostaje zamknięta bez jednego posiedzenia.');
    }
    if (dissolutionDue(Q, now)) dissolveSejm(Q, now);
    arrestsRoll(Q, now);
    // The precedents of this settlement enter the journal after its monthly reading, so the authority is read again (15.2: it is always the
    // reading of the journal).
    const P = S.politics;
    P.parliament_authority = rules.authorityFromLog(P.institutional_log, P.authority_at);
  }

  // The introduction of an election in chapter II (Z — 1.53: the page no longer says that the election of 1928 ends chapter I).
  function electionIntro(Q) {
    const S = Q.S;
    // Z — 2.11: an election of chapters III and IV says how it came and, in chapter IV, under which law; before, it read the text of 1928.
    if (S && rules.chapterNumber(S) >= 3) {
      const next = S.parliament.next_election;
      if (!next) return '';
      const date = rules.dateText(next.vote_date);
      let text = next.kind === 'dissolution' ? L('The President has dissolved the Sejm, and the election is held on ' + date + '.', 'Prezydent rozwiązał Sejm, a wybory odbywają się ' + date + '.') :
        L('The term of the Sejm has ended, and the election is held on ' + date + '.', 'Kadencja Sejmu dobiegła końca, a wybory odbywają się ' + date + '.');
      if (next.law === 'sanacja') {
        text += ' ' + L('Under the law of 1935 the Sejm has 208 MPs, and the candidates are put forward by district assemblies.',
          'Według ordynacji z 1935 roku Sejm liczy 208 posłów, a kandydatów wyznaczają zgromadzenia okręgowe.') + ' ' + (lawChoice(S) === 'run' ?
          L('The ludowcy, the national democrats and the Christian democrats boycott the election, and our people stand where the assemblies admitted them.',
            'Ludowcy, endecja i chadecja bojkotują wybory, a nasi ludzie kandydują tam, gdzie dopuściły ich zgromadzenia.') :
          L('PPS, the ludowcy, the national democrats and the Christian democrats boycott the election.', 'PPS, ludowcy, endecja i chadecja bojkotują wybory.'));
      } else if (next.law === 'right') {
        text += ' ' + L('The election is held under the electoral law of the right.', 'Wybory odbywają się według ordynacji prawicy.') +
          (rightLawBoycott(S, next) ? ' ' + L('PPS boycotts it.', 'PPS je bojkotuje.') : '');
      }
      return text;
    }
    if (!S || rules.chapterNumber(S) !== 2 || !S.chapter_two) return '';
    const next = S.parliament.next_election, date = next ? rules.dateText(next.vote_date) : '';
    if (dissolved(S) && S.chapter_two.path === 'L') {
      // Z — 1.60 (audit of chapter II): on what basis — a motion of the cabinet after the amendment, or the consent of the Senate.
      const senate = S.chapter_two.dissolution.basis === 'senate_consent_art26';
      return L('After a long crisis of the cabinets the President has dissolved the Sejm ' + (senate ? 'with the consent of the Senate' : 'on a motion of the cabinet') + ', and the election is held on ' + (next ? next.vote_date : '') + '. This election ends the second chapter: the balance of the chapter follows the result.',
        'Po długim kryzysie rządów prezydent rozwiązał Sejm ' + (senate ? 'za zgodą Senatu' : 'na wniosek rządu') + ', a wybory odbywają się ' + date + '. Te wybory kończą drugi rozdział: po wyniku przyjdzie bilans rozdziału.');
    }
    if (dissolved(S)) {
      return L('The President has dissolved the Sejm, and the election is held on ' + (next ? next.vote_date : '') + '. This election ends the second chapter: the balance of the chapter follows the result.',
        'Prezydent rozwiązał Sejm, a wybory odbywają się ' + date + '. Te wybory kończą drugi rozdział: po wyniku przyjdzie bilans rozdziału.');
    }
    return (next && next.kind === 'dissolution' ?
      L('The President has dissolved the Sejm elected in 1922, and the election is held on ' + next.vote_date + '.', 'Prezydent rozwiązał Sejm wybrany w 1922 roku, a wybory odbywają się ' + date + '.') :
      L('The term of the Sejm elected in 1922 has ended, and the election is held on ' + (next ? next.vote_date : '') + '.', 'Kadencja Sejmu wybranego w 1922 roku dobiegła końca, a wybory odbywają się ' + date + '.')) +
      (!bbwrFounded(Q) ? '' : campName(S) === 'ZNR' ?
        L(' The Union for the Repair of the Republic (ZNR), the list of the followers of Piłsudski, stands for the first time.',
          ' Po raz pierwszy startuje Związek Naprawy Rzeczypospolitej (ZNR), lista zwolenników Piłsudskiego.') :
        L(' BBWR, the bloc of the camp of Piłsudski, stands for the first time.', ' Po raz pierwszy startuje BBWR, blok sanacji.'));
  }

  // The balance of chapter II (G11A): the verdict of the Republic and a few sentences that compare the end of chapter II with the end of
  // chapter I.
  function chapterTwoRepublicVerdict(Q) {
    const S = Q.S, ev = stageEvents(S), seats = clubSeats(S, ['bbwr']);
    // Z — 1.55 (9A): on the path L the Sejm governs; it may only have been dissolved after a long crisis of the cabinets.
    if (S.chapter_two && S.chapter_two.path === 'L') {
      return dissolved(S) ? L('the Republic kept its parliamentary rule, but the Sejm was dissolved after a long crisis of the cabinets',
        'Rzeczpospolita zachowała rządy parlamentarne, ale po długim kryzysie rządów Sejm został rozwiązany') :
        L('the Republic kept its parliamentary rule, and the Sejm sits on to the end of its term', 'Rzeczpospolita zachowała rządy parlamentarne, a Sejm obraduje do końca kadencji');
    }
    if (ev.brest && ev.brest.won) return L('the camp of Piłsudski had to give way to the resistance of the opposition', 'sanacja musiała ustąpić przed oporem opozycji');
    if (dissolved(S)) {
      return (ev.arrests && ev.arrests.happened ? L('the Sejm was dissolved and the leaders of the opposition arrested', 'Sejm został rozwiązany, a przywódcy opozycji aresztowani') :
        L('the Sejm was dissolved', 'Sejm został rozwiązany')) + (seats >= SEJM_MAJORITY ? L(', and ' + campName(S) + ' won a majority', ', a ' + campName(S) + ' zdobył większość') :
          L(', but ' + campName(S) + ' has no majority of its own', ', ale ' + campName(S) + ' nie ma własnej większości'));
    }
    return L('the Sejm survived the term under the rule of the camp', 'Sejm przetrwał rządy sanacji');
  }
  function chapterTwoComparison(Q) {
    const S = Q.S, one = S.chapter_one && S.chapter_one.report ? S.chapter_one.report.state : null;
    if (!one) return '';
    const seats = clubSeats(S, ['pps']), before = one.pps.seats || 0, diff = seats - before;
    const parts = [];
    const mps = seats + ' ' + rules.plural(seats, 'posła', 'posłów', 'posłów');
    parts.push(diff === 0 ? L('PPS has ' + seats + ' MPs, as many as at the end of chapter I.', 'PPS ma ' + mps + ', tylu co na końcu rozdziału I.') :
      L('PPS has ' + seats + ' MPs, ' + Math.abs(diff) + (diff > 0 ? ' more' : ' fewer') + ' than at the end of chapter I.',
        'PPS ma ' + mps + ', o ' + Math.abs(diff) + (diff > 0 ? ' więcej' : ' mniej') + ' niż na końcu rozdziału I.'));
    // Z — 1.56: how the years of Piłsudski in the shadow ended.
    const shadowEnd = shadowSummary(S);
    if (shadowEnd) parts.unshift(shadowEnd);
    const bbwr = clubSeats(S, ['bbwr']);
    if (bbwr) parts.push(L(campName(S) + ' has ' + bbwr + ' MPs in the Sejm.', campName(S) + ' ma w Sejmie ' + bbwr + ' ' + rules.plural(bbwr, 'posła', 'posłów', 'posłów') + '.'));
    if (S.chapter_two && S.chapter_two.path === 'L') parts.push(legalComparison(Q));
    const dem = S.politics.democracy - (one.politics ? one.politics.democracy : S.politics.democracy);
    parts.push(dem <= -8 ? L('Democracy is much weaker than in 1926.', 'Demokracja jest dużo słabsza niż w 1926 roku.') : dem <= -3 ? L('Democracy is weaker than in 1926.', 'Demokracja jest słabsza niż w 1926 roku.') :
      dem >= 3 ? L('Democracy is stronger than in 1926.', 'Demokracja jest silniejsza niż w 1926 roku.') : L('Democracy is about as strong as in 1926.', 'Demokracja jest mniej więcej tak silna jak w 1926 roku.'));
    const members = one.pps.organisations ? S.party_orgs.apparatus.member_index - one.pps.organisations.member_index : 0;
    parts.push(members >= 5 ? L('The party has more members than in 1926.', 'Partia ma więcej członków niż w 1926 roku.') : members <= -5 ? L('The party has fewer members than in 1926.', 'Partia ma mniej członków niż w 1926 roku.') :
      L('The party has about as many members as in 1926.', 'Partia ma mniej więcej tylu członków co w 1926 roku.'));
    const rel = S.actors.relations.pilsudski || 0;
    if (S.chapter_two && S.chapter_two.path === 'L') parts.push(S.chapter_two.pilsudski === 'shadow' ?
      L('Piłsudski stays out of power, and his followers sit in the Sejm.', 'Piłsudski pozostaje poza władzą, a jego zwolennicy zasiadają w Sejmie.') :
      S.chapter_two.pilsudski === 'free' ?
      L('Piłsudski is free after the amnesty and speaks against the Sejm.', 'Piłsudski jest wolny po amnestii i występuje przeciw Sejmowi.') :
      L('Piłsudski is still under house arrest in Sulejówek.', 'Piłsudski wciąż przebywa w areszcie domowym w Sulejówku.'));
    parts.push(rel >= 70 ? L('Piłsudski counts on PPS.', 'Piłsudski liczy na PPS.') : rel >= 45 ? L('Relations with Piłsudski are cool.', 'Stosunki z Piłsudskim są chłodne.') :
      L('Piłsudski treats PPS as an enemy.', 'Piłsudski traktuje PPS jak wroga.'));
    return parts.join(' ');
  }

  // ---- Z — 1.54 (decisions 1A–10A of 3 XII 2026; docs/POLISH_CHAPTER2_OUTLINE.md 7): the path L, stage 1 ---------------------------------------
  // After a victory of the legal government the President stays and Piłsudski is under house arrest in Sulejówek. Chapter II is played month
  // by month from the cabinet after the coup to the election of 1928 and the new cabinet (1.55: and on to the end of the chapter).
  // The user's answer to 2: when PPS was not in the attacked cabinet, the President appoints a crisis cabinet above parties until the
  // election — a non-party premier and experts, backed by the clubs that did not stand with Piłsudski [A]; PPS backs it or stays in
  // opposition. When PPS sat in the cabinet, it governs on as before or calls for the crisis cabinet. Aleksander Skrzyński leads it, as the
  // game already uses him for the non-party premier the President appoints (decision 8; PL-1922-1926-PM-CANDIDATES). Reactions are game values (P).
  const CRISIS_PREMIER = Object.freeze({pm: 'skrzynski', name: 'Aleksander Skrzyński'});
  const LEGAL_DEBT = 5;
  // The clubs of the legal side: all but PPS, the communists and the splinter of the Piłsudczycy. The game does not record the side of the
  // other parties in the coup (historically PSL Wyzwolenie backed Piłsudski too; a simplification of the user's rule).
  function legalClubs(S) {
    return (S.parliament.clubs || []).filter(c => c.seats > 0 && government.ACTOR_PROFILES[c.id] && ['pps', 'kpp', 'pps_dfr'].indexOf(c.id) < 0).map(c => c.id);
  }
  function relateClubs(Q, ids, amount, cause) {
    for (const id of ids) if (Q.S.actors.relations[id] !== undefined) government.changeRelation(Q, id, amount, cause);
  }
  const partnersOf = cabinet => (cabinet && cabinet.partner_ids ? cabinet.partner_ids.filter(id => id !== 'pps') : []);

  function crisisCabinet(Q, mode) {
    const S = Q.S;
    government.historicalCabinet(Q, {id: 'crisis', pm: CRISIS_PREMIER.pm, pm_name: CRISIS_PREMIER.name, pps_mode: mode,
      supporters: legalClubs(S).concat(mode === 'external_support' ? ['pps'] : []), basis: 'president', end_reason: 'coup'});
    S.cabinet.crisis = true;
    S.chapter_two.legal.crisis = true;
    S.history.reasons.push({t: Q.time, kind: 'crisis_cabinet', cabinet_id: S.cabinet.id, pps_mode: mode});
    government.writeGovernmentMirrors(Q); // the top bar names the new cabinet at once
    return S.cabinet;
  }

  // At the entry: who governs, and the gratitude of the legal side for a decisive defence (3B: no page of the debt).
  function afterLegalVictory(Q, record, keepCabinet) {
    const S = Q.S, C = S.coup, use = coupUse(S), cabinet = S.cabinet;
    const member = !!cabinet && cabinet.status === 'active' && cabinet.pps_mode === 'member' && use.side !== 'pils';
    record.legal = {member: member, attacked_pm: Q.chancellor || (cabinet ? cabinet.pm_name : null), attacked_cabinet_id: cabinet ? cabinet.id : null,
      decisive: use.side === 'legal' && C.pps_contribution === 'decisive', pps_side: use.side, crisis: false,
      president: Q.polish_presidency && Q.polish_presidency.current ? Q.polish_presidency.current.holder_name : null};
    if (record.legal.decisive) relateClubs(Q, legalClubs(S), LEGAL_DEBT, 'chapter_two:legal:debt');
    if (keepCabinet) record.legal.election = true;
    else if (!member) crisisCabinet(Q, 'opposition');
  }

  const LEGAL_CHOICES = Object.freeze({
    continue: Object.freeze({factions: {centrum: -2, pilsudczycy: 2}, partners: 4, credibility: 2}),
    crisis_call: Object.freeze({factions: {centrum: -1, lewica: 1}, legal: 2, democracy: 1}),
    crisis_support: Object.freeze({factions: {pilsudczycy: 3, centrum: -1}, legal: 2}),
    crisis_opposition: Object.freeze({factions: {pilsudczycy: -3, centrum: 2}, legal: -3}),
  });
  function legalGovernmentStatus(Q, choice) {
    const record = Q.S.chapter_two;
    if (!record || record.number !== 2 || record.path !== 'L' || !record.legal) return no(L('Only after a victory of the legal government.', 'Tylko po zwycięstwie legalnego rządu.'));
    if (record.government_choice) return no(L('PPS has already decided.', 'PPS już zdecydowała.'));
    if (!LEGAL_CHOICES[choice]) return no(L('Unknown choice.', 'Nieznany wybór.'));
    if ((choice === 'continue' || choice === 'crisis_call') !== record.legal.member) return no('');
    return OK;
  }
  function legalGovernmentView(Q) {
    const record = Q.S.chapter_two, legal = record.legal;
    // Z — 1.68 (decision 5A of 5 XII 2026, the user's note „mniej nazwisk, więcej znaczących słów”): the cabinet after the coup is the
    // crisis cabinet; the President and the attacked cabinet are not named, and the premier of the crisis cabinet is named once.
    const head = L('The President', 'Prezydent');
    const fallen = legal.attacked_pm ? L('The cabinet that the soldiers of Piłsudski moved against has resigned. ', 'Rząd, przeciw któremu wystąpili żołnierze Piłsudskiego, podał się do dymisji. ') :
      L('The cabinet has resigned. ', 'Dotychczasowy rząd podał się do dymisji. ');
    Q.pl_c2_lg_member = legal.member ? 1 : 0;
    // When the coup struck the cabinet of Skrzyński himself, the President entrusts him with the crisis cabinet.
    const same = legal.attacked_pm === CRISIS_PREMIER.name;
    Q.pl_c2_lg_intro = legal.member ?
      L('The legal cabinet in which PPS sits has survived the coup. ' + head + ' stays in office.',
        'Legalny rząd, w którym zasiada PPS, przetrwał zamach. ' + head + ' pozostaje na urzędzie.') :
      // Z — 1.60 (audit of chapter II): the same premier is named once; the President entrusts him again (the page read "the cabinet of
      // Skrzyński resigned; the President entrusted Skrzyński").
      fallen + (same ? L(head + ' has entrusted its premier, Aleksander Skrzyński, with a crisis cabinet above parties, to govern until the election. The parties that did not stand with Piłsudski back it.',
        head + ' ponownie powierzył jego premierowi, Aleksandrowi Skrzyńskiemu, misję, tym razem ponadpartyjnego rządu kryzysowego, który ma rządzić do wyborów. Popierają go partie, które nie stanęły po stronie Piłsudskiego.') :
      L(head + ' has appointed a crisis cabinet above parties, to govern until the election; Aleksander Skrzyński stands at its head. The parties that did not stand with Piłsudski back it.',
        head + ' powołał ponadpartyjny rząd kryzysowy, który ma rządzić do wyborów; na jego czele stanął Aleksander Skrzyński. Popierają go partie, które nie stanęły po stronie Piłsudskiego.'));
    // An empty insert shows as 0 on the page, so the sentence of the debt is part of the introduction.
    if (legal.decisive) Q.pl_c2_lg_intro += L(' Our defence decided the outcome, and the parties of the legal side are grateful to us.',
      ' Nasza obrona przesądziła o wyniku, a partie, które stały po stronie rządu, są nam wdzięczne.');
    return record;
  }
  function legalGovernmentChoose(Q, choice) {
    const status = legalGovernmentStatus(Q, choice);
    if (!status.available) throw new Error('legalGovernmentChoose: ' + choice + ': ' + status.reason);
    const S = Q.S, record = S.chapter_two, spec = LEGAL_CHOICES[choice], cause = 'chapter_two:legal_government:' + choice;
    const partners = partnersOf(S.cabinet);
    if (choice === 'crisis_call') crisisCabinet(Q, 'external_support');
    const cabinet = S.cabinet;
    if (choice === 'crisis_support') {
      cabinet.pps_mode = 'external_support';
      if (cabinet.supporter_ids.indexOf('pps') < 0) cabinet.supporter_ids = cabinet.supporter_ids.concat(['pps']);
    } else if (choice === 'crisis_opposition') {
      cabinet.pps_mode = 'opposition';
      cabinet.supporter_ids = cabinet.supporter_ids.filter(id => id !== 'pps');
    }
    react(Q, {factions: spec.factions, democracy: spec.democracy, credibility: spec.credibility}, cause);
    if (spec.legal) relateClubs(Q, legalClubs(S), spec.legal, cause);
    if (spec.partners) relateClubs(Q, partners, spec.partners, cause);
    record.government_choice = choice;
    S.history.reasons.push({t: Q.time, kind: 'chapter_two_government', choice: choice, cabinet_id: cabinet.id});
    Q.pl_c2_lg_result = ({
      continue: L('PPS stays in the cabinet, and the defence of the Republic has strengthened its place in it.', 'PPS zostaje w rządzie, a obrona Republiki wzmocniła jej pozycję.'),
      crisis_call: L('At the call of PPS the party ministers leave, and a crisis cabinet above parties, led by Aleksander Skrzyński, governs until the election; PPS backs it from outside.',
        'Na wezwanie PPS ministrowie partyjni ustępują, a do wyborów rządzi ponadpartyjny rząd kryzysowy, na którego czele stoi Aleksander Skrzyński; PPS popiera go z zewnątrz.'),
      crisis_support: L('PPS backs the crisis cabinet from outside, without ministers of its own.', 'PPS popiera rząd kryzysowy z zewnątrz, bez własnych ministrów.'),
      crisis_opposition: L('PPS takes no responsibility for the crisis cabinet and stays in opposition.', 'PPS nie bierze odpowiedzialności za rząd kryzysowy i pozostaje w opozycji.'),
    })[choice];
    government.writeGovernmentMirrors(Q);
    party.writeMirrors(Q);
    return cabinet;
  }

  // The pause of the path L (1.54) paused the play after the election of 1928, its Marshal and the new cabinet. Z — 1.55: the path goes on to
  // the end of chapter II, so it no longer pauses; a save made on the page of the pause continues from it (polish_chapter_two.legal_pause).
  function legalPauseDue(Q) {
    return false;
  }

  // ---- The card „Piłsudski w Sulejówku” (decision 4A): once, from the second month — PPS asks for an amnesty, for a trial, or says nothing.
  // The Piłsudczycy angered by a trial or silence demand an amnesty (react); the existing split answers them. The amnesty itself comes in 1.55.
  const SULEJOWEK_EFFECTS = Object.freeze({
    amnesty: Object.freeze({relation: 6, relations: {zln: -3, pschd: -2, psl_piast: -2}, factions: {pilsudczycy: -5, centrum: 2, lewica: 2}}),
    trial: Object.freeze({relation: -8, relations: {zln: 2, pschd: 2, psl_piast: 2}, factions: {pilsudczycy: 10, centrum: -2, lewica: -1}}),
    silence: Object.freeze({factions: {pilsudczycy: 4, lewica: 1}}),
  });
  const sulejowekAvailable = Q => playingL(Q) && pilsudskiArrested(Q.S) && !Q.S.chapter_two.pils_fate && sinceStart(Q, 1);
  function sulejowekStatus(Q, choice) {
    if (!sulejowekAvailable(Q) || !SULEJOWEK_EFFECTS[choice]) return no('');
    if (!rules.mainActionAvailable(Q)) return ACTION_USED();
    return OK;
  }
  function sulejowekView(Q) {
    Q.pl_c2_sj_why = sulejowekStatus(Q, 'silence').reason;
    Q.pl_c2_sj_intro = L('Józef Piłsudski is under house arrest in Sulejówek, and the officers who led his units await the court martial.',
      'Józef Piłsudski przebywa w areszcie domowym w Sulejówku, a oficerowie, którzy prowadzili jego oddziały, czekają na sąd wojskowy.');
  }
  function sulejowekChoose(Q, choice) {
    const status = sulejowekStatus(Q, choice);
    if (!status.available) throw new Error('sulejowekChoose: ' + choice + ': ' + status.reason);
    const S = Q.S, cause = 'chapter_two:sulejowek:' + choice;
    rules.commitMainAction(Q, 'party.sulejowek', {option: choice});
    react(Q, SULEJOWEK_EFFECTS[choice], cause);
    S.chapter_two.pils_fate = choice;
    S.history.reasons.push({t: Q.time, kind: 'pils_fate', choice: choice});
    Q.pl_c2_sj_result = ({
      amnesty: L('PPS calls for an amnesty for Piłsudski and his soldiers: the bloodshed must end, and the Marshal deserves the gratitude of the country for 1920.',
        'PPS wzywa do amnestii dla Piłsudskiego i jego żołnierzy: rozlew krwi trzeba zakończyć, a Marszałkowi kraj zawdzięcza rok 1920.'),
      trial: L('PPS demands a trial: whoever raised his hand against the Republic must answer before a court.', 'PPS żąda procesu: kto podniósł rękę na Rzeczpospolitą, musi odpowiedzieć przed sądem.'),
      silence: L('PPS says nothing about the fate of Piłsudski.', 'PPS milczy o losie Piłsudskiego.'),
    })[choice];
    party.writeMirrors(Q);
    return choice;
  }

  // ---- The trial of the participants of the coup (decision D3A of 5 XII 2026): on the path L, about the middle of 1927 and at least six months
  // after the start of the path, while Piłsudski is under house arrest, the court martial tries the officers who led his units. PPS demands an
  // open trial, backs the pardon of the President (art. 47 of the March Constitution) or says nothing. The kind of court is a gameplay
  // simplification, as on the card „Piłsudski w Sulejówku”; the effects go only through the existing mechanics — relations, the currents
  // and the demand of the Piłsudczycy for an amnesty (react). Our word on the card „Piłsudski w Sulejówku” binds us here too.
  const COUP_TRIAL_AT = rules.timeOf(1927, 6), COUP_TRIAL_AFTER = 6;
  const COUP_TRIAL_EFFECTS = Object.freeze({
    open: Object.freeze({relation: -4, relations: {zln: 2, pschd: 1}, factions: {pilsudczycy: 6, lewica: -2, centrum: -1}}),
    pardon: Object.freeze({relation: 4, relations: {zln: -2, pschd: -1}, factions: {pilsudczycy: -4, lewica: 3}}),
    silent: Object.freeze({factions: {pilsudczycy: 2, lewica: 1}}),
  });
  const coupTrialDue = Q => playingL(Q) && pilsudskiArrested(Q.S) && !dissolved(Q.S) && !Q.sejm_election_in_progress &&
    Q.time >= COUP_TRIAL_AT && sinceStart(Q, COUP_TRIAL_AFTER) && !stageEvents(Q.S).coup_trial;
  const coupTrialStatus = (Q, choice) => (coupTrialDue(Q) && COUP_TRIAL_EFFECTS[choice] ? OK : no(''));
  function coupTrialView(Q) {
    Q.pl_c2_ct_intro = L('Before the court martial begins the trial of the officers who led the units of Piłsudski against the cabinet, while Piłsudski himself stays under house arrest in Sulejówek. The right demands harsh sentences, and the Piłsudczycy in PPS want the President to use his right of pardon.',
      'Przed sądem wojskowym zaczyna się proces oficerów, którzy poprowadzili oddziały Piłsudskiego przeciw rządowi, a sam Piłsudski pozostaje w areszcie domowym w Sulejówku. Prawica żąda surowych wyroków, a piłsudczycy w PPS chcą, żeby prezydent skorzystał z prawa łaski.');
  }
  function coupTrialChoose(Q, choice) {
    if (!coupTrialStatus(Q, choice).available) throw new Error('coupTrialChoose: ' + choice);
    const S = Q.S, cause = 'chapter_two:coup_trial:' + choice, fate = S.chapter_two.pils_fate;
    react(Q, COUP_TRIAL_EFFECTS[choice], cause);
    if ((choice === 'open' && fate === 'amnesty') || (choice === 'pardon' && fate === 'trial')) react(Q, {credibility: -2}, cause + ':turn');
    stageEvents(S).coup_trial = {choice: choice, t: Q.time};
    S.history.reasons.push({t: Q.time, kind: 'coup_trial', choice: choice});
    Q.pl_c2_ct_result = ({
      open: L('PPS demands an open trial: the officers answer in public, and the press reports every hearing.',
        'PPS żąda jawnego procesu: oficerowie odpowiadają publicznie, a prasa relacjonuje każdą rozprawę.'),
      pardon: L('PPS backs the President, who uses his right of pardon and softens the sentences of the officers.',
        'PPS popiera prezydenta, który korzysta z prawa łaski i łagodzi wyroki oficerów.'),
      silent: L('PPS says nothing about the trial of the officers.', 'PPS milczy o procesie oficerów.'),
    })[choice];
    party.writeMirrors(Q);
    return stageEvents(S).coup_trial;
  }

  // ---- The reckoning of the coup (decision 5A): in the first month, for a PPS that backed Piłsudski, the cabinet confiscates "Robotnik" and wants
  // the Milicja disbanded; it gives way when it needs our votes (P; an alternative course).
  const RECKONING_EFFECTS = Object.freeze({
    disband: Object.freeze({factions: {pilsudczycy: 6, centrum: -2}, legal: 2}),
    defend: Object.freeze({factions: {pilsudczycy: -2, centrum: -1}, authority: 1}),
    protest: Object.freeze({factions: {lewica: -2, centrum: 2}, legal: -3}),
  });
  const RECKONING_COST = 1;
  function legalNeedsPPS(Q) {
    const S = Q.S, cabinet = S.cabinet;
    if (!cabinet || cabinet.status !== 'active') return false;
    const own = cabinet.partner_ids.concat(cabinet.supporter_ids).filter((id, i, all) => id !== 'pps' && all.indexOf(id) === i);
    return clubSeats(S, own) < SEJM_MAJORITY;
  }
  const reckoningDue = Q => playingL(Q) && !!Q.S.chapter_two.legal && Q.S.chapter_two.legal.pps_side === 'pils' && !stageEvents(Q.S).reckoning;
  function reckoningStatus(Q, choice) {
    if (!reckoningDue(Q) || !RECKONING_EFFECTS[choice]) return no('');
    const S = Q.S;
    if (choice === 'disband' && (!S.militia || S.militia.banned || !(S.militia.strength > 0))) return no(L('PPS has no Milicja to disband.', 'PPS nie ma Milicji, którą mogłaby rozwiązać.'));
    if (choice === 'protest' && S.party_orgs.cash + 1e-9 < RECKONING_COST) return no(L('PPS lacks the money for a protest.', 'PPS nie ma pieniędzy na protest.'));
    return OK;
  }
  function reckoningView(Q) {
    Q.pl_c2_rk_intro = L('The cabinet blames PPS for the coup: the prosecutors confiscate "Robotnik", and the Minister of the Interior demands that the Milicja be disbanded. ',
      'Rząd obwinia PPS o udział w zamachu: prokuratura konfiskuje „Robotnika”, a minister spraw wewnętrznych żąda rozwiązania Milicji. ') +
      (legalNeedsPPS(Q) ? L('But the cabinet needs our votes in the Sejm and may give way.', 'Rząd potrzebuje jednak naszych głosów w Sejmie i może ustąpić.') :
        L('The cabinet has its majority without us.', 'Rząd ma większość bez nas.'));
    Q.pl_c2_rk_disband_why = reckoningStatus(Q, 'disband').reason;
    Q.pl_c2_rk_protest_why = reckoningStatus(Q, 'protest').reason;
  }
  function reckoningPunish(Q, cause) {
    const S = Q.S;
    if (S.militia && !S.militia.banned) {
      politics.addRestriction(Q, {id: 'militia_ban:' + cause, kind: 'militia_ban', target: 'Milicja PPS', lawful: true, imposed_by: 'cabinet'});
      S.militia.banned = true;
    }
    party.addPressRestriction(Q, {id: 'reckoning:t' + Q.time, event_id: cause, reach_penalty: 10, expires_at: Q.time + 3});
  }
  function reckoningChoose(Q, choice) {
    const status = reckoningStatus(Q, choice);
    if (!status.available) throw new Error('reckoningChoose: ' + choice + ': ' + status.reason);
    const S = Q.S, cause = 'chapter_two:reckoning:' + choice, mild = legalNeedsPPS(Q), spec = RECKONING_EFFECTS[choice];
    react(Q, {factions: spec.factions, authority: spec.authority}, cause);
    if (spec.legal) relateClubs(Q, legalClubs(S), spec.legal, cause);
    let lost = false, text;
    if (choice === 'disband') {
      S.militia.strength = Math.round(S.militia.strength * 0.3);
      text = L('PPS disbands the units of the Milicja itself; only its core stays. The cabinet stops the confiscations of "Robotnik".',
        'PPS sama rozwiązuje oddziały Milicji; zostaje tylko jej trzon. Rząd odstępuje od konfiskat „Robotnika”.');
    } else if (choice === 'defend') {
      lost = !mild;
      text = mild ? L('The cabinet needs our votes and gives way: the Milicja stays, and "Robotnik" appears without confiscations.',
        'Rząd potrzebuje naszych głosów i ustępuje: Milicja zostaje, a „Robotnik” wychodzi bez konfiskat.') :
        L('The club of PPS defends the Milicja in the Sejm, but the cabinet has its majority without us: the Milicja is banned and the next issues of "Robotnik" are confiscated.',
          'Klub PPS broni Milicji w Sejmie, ale rząd ma większość bez nas: Milicja zostaje zakazana, a kolejne numery „Robotnika” są konfiskowane.');
    } else {
      S.party_orgs.cash = Math.max(0, S.party_orgs.cash - RECKONING_COST);
      const chance = clip((mild ? 0.8 : 0.35) + (rules.profileActive(S, 'unionism') ? 0.2 : 0), 0, 0.9);
      const won = rules.roll(S, 'chapter_two:reckoning') < chance;
      lost = !won;
      if (!won) for (const id of Object.keys(S.unions || {})) S.unions[id].reach = clip(S.unions[id].reach - 3, 0, 100);
      text = won ? L('The unions stand up for the party, and the cabinet gives way: the Milicja stays, and "Robotnik" appears without confiscations.',
        'Związki stają w obronie partii, a rząd ustępuje: Milicja zostaje, a „Robotnik” wychodzi bez konfiskat.') :
        L('The protest of the unions fades after a few days: the Milicja is banned, "Robotnik" is confiscated, and the unions lose some of their reach.',
          'Protest związków gaśnie po kilku dniach: Milicja zostaje zakazana, „Robotnik” jest konfiskowany, a związki tracą część wpływów.');
    }
    if (lost) reckoningPunish(Q, cause);
    stageEvents(S).reckoning = {choice: choice, t: Q.time, mild: mild, lost: lost};
    S.history.reasons.push({t: Q.time, kind: 'chapter_two_reckoning', choice: choice, lost: lost});
    Q.pl_c2_rk_result = text;
    party.writeMirrors(Q);
    return stageEvents(S).reckoning;
  }

  // ---- The amendment of the cabinet (decision 6B): about two months after the start the cabinet brings an amendment modelled on the August
  // amendment of 1926 — the President dissolves the chambers on a motion of the cabinet and issues decrees with the force of law, the budget of
  // the cabinet comes into force when the chambers do not pass it in time, and a motion of no confidence is not voted at the sitting where it
  // is made (PL-AUGUST-AMENDMENT-1926) [A]. It needs two thirds of the votes (art. 125 of the Constitution of 1921, PL-CONSTITUTION-1921-ARTICLES):
  // the right and the centre vote for it, the minorities and the communists against, PSL Wyzwolenie as PPS does (P), so it usually passes only
  // with PPS. Voting for it carries the postulates of PPS from the debate of 1925 that still wait, decided by the rule of 1.44 among the parties
  // of the right and the centre (or of the cabinet, when PPS sits in it).
  const LEGAL_AMENDMENT_FOR = Object.freeze(['zln', 'pschd', 'psl_piast', 'npr', 'other', 'pps_dfr']);
  const LEGAL_AMENDMENT_PARTIES = Object.freeze(['zln', 'pschd', 'psl_piast', 'npr']);
  const LEGAL_AMENDMENT_RELATION = 55; // the threshold of the rule of 1.44 (PolishProjects AMENDMENT_RELATION)
  const LEGAL_AMENDMENT_EFFECTS = Object.freeze({
    for: Object.freeze({relations: {zln: 2, pschd: 2, psl_piast: 2}, factions: {centrum: 2, lewica: 3, pilsudczycy: -1}, democracy: -1}),
    against: Object.freeze({relations: {zln: -3, pschd: -2, psl_piast: -2}, factions: {lewica: -2, centrum: -1, pilsudczycy: 1}, authority: 1}),
  });
  // Z — 1.56 (8A): on the path C after a compromise the cabinet brings the same amendment; after the path C turned into L at the election of
  // 1928 it no longer comes.
  const legalAmendmentDue = Q => ((playingL(Q) && !!Q.S.chapter_two.government_choice && Q.S.chapter_two.variant !== 'shadow_election') ||
    (playingC(Q) && Q.S.chapter_two.variant === 'compromise')) && !stageEvents(Q.S).amendment && sinceStart(Q, 2) &&
    !!Q.S.cabinet && Q.S.cabinet.status === 'active';
  function legalAmendmentTally(Q, ppsFor) {
    const S = Q.S, yes = LEGAL_AMENDMENT_FOR.concat(ppsFor ? ['pps', 'psl_wyzwolenie'] : []);
    const votes = {yes: clubSeats(S, yes), no: (S.parliament.clubs || []).filter(c => yes.indexOf(c.id) < 0).reduce((n, c) => n + c.seats, 0)};
    votes.passes = 3 * votes.yes >= 2 * (votes.yes + votes.no);
    return votes;
  }
  function legalAmendmentWaiting(S) {
    const debate = S.politics && S.politics.constitution_debate;
    return !!debate && debate.declared_at !== null && !debate.amendment && Object.keys(debate.motions || {}).some(id => debate.motions[id].status === 'waiting');
  }
  function legalAmendmentView(Q) {
    const S = Q.S, alone = legalAmendmentTally(Q, false).passes;
    Q.pl_c2_la_intro = L('The cabinet has brought an amendment of the constitution: the President could dissolve the Sejm and the Senate on a motion of the cabinet and issue decrees with the force of law, and the budget of the cabinet would come into force if the chambers did not pass it in time. A change of the constitution needs two thirds of the votes, ',
      'Rząd wniósł nowelę konstytucji: prezydent mógłby rozwiązać Sejm i Senat na wniosek rządu i wydawać rozporządzenia z mocą ustawy, a budżet rządu wchodziłby w życie, gdyby izby nie uchwaliły go w terminie. Zmiana konstytucji wymaga dwóch trzecich głosów, ') +
      (alone ? L('and the cabinet has them even without PPS.', 'a rząd ma je nawet bez PPS.') : L('so without the votes of PPS the amendment will not pass.', 'więc bez głosów PPS nowela nie przejdzie.'));
    Q.pl_c2_la_postulates = legalAmendmentWaiting(S) ? 1 : 0;
  }
  function legalAmendmentDecide(Q, id) {
    const S = Q.S;
    if (S.cabinet && S.cabinet.pps_mode === 'member') return projects.amendmentDecide(Q, id);
    const parties = LEGAL_AMENDMENT_PARTIES.filter(p => clubSeats(S, [p]) > 0);
    const stances = parties.map(p => ({party: p, stance: projects.amendmentStance(Q, p, id)}));
    const against = stances.filter(s => s.stance === 'against').map(s => s.party);
    if (against.length) return {id: id, taken: false, why: 'against', parties: against};
    if (stances.every(s => s.stance === 'own')) return {id: id, taken: true, why: 'own', parties: []};
    const cold = parties.filter(p => !((S.actors.relations[p] || 0) >= LEGAL_AMENDMENT_RELATION));
    if (cold.length) return {id: id, taken: false, why: 'relations', parties: cold};
    return {id: id, taken: true, why: 'relations', parties: []};
  }
  function legalAmendmentChoose(Q, choice) {
    if (!legalAmendmentDue(Q) || !LEGAL_AMENDMENT_EFFECTS[choice]) throw new Error('legalAmendmentChoose: ' + choice);
    const S = Q.S, record = S.chapter_two, t = Q.time, cause = 'chapter_two:legal_amendment:' + choice;
    const spec = LEGAL_AMENDMENT_EFFECTS[choice];
    react(Q, {factions: spec.factions, democracy: spec.democracy, authority: spec.authority}, cause);
    for (const actor of Object.keys(spec.relations)) relateClubs(Q, [actor], spec.relations[actor], cause);
    const votes = legalAmendmentTally(Q, choice === 'for');
    stageEvents(S).amendment = {choice: choice, t: t, yes: votes.yes, no: votes.no, passes: votes.passes};
    record.amendment = votes.passes ? {decrees: true, dissolution: true, t: t} : null;
    let lines = [];
    if (votes.passes && choice === 'for' && legalAmendmentWaiting(S)) {
      const result = projects.amendmentResolve(Q, {force: true, decide: legalAmendmentDecide});
      lines = result && result.t === t ? result.decisions.map(d => projects.motionName(d.id) + ' — ' + (d.taken ? L('taken', 'przyjęty') : L('rejected', 'odrzucony'))) : [];
    }
    const count = L(votes.yes + ' for, ' + votes.no + ' against', votes.yes + ' za, ' + votes.no + ' przeciw');
    Q.pl_c2_la_result = (votes.passes ?
      L('The amendment passes (' + count + '): from now on the President may dissolve the Sejm and the Senate on a motion of the cabinet and issue decrees with the force of law.',
        'Nowela przechodzi (' + count + '): prezydent może odtąd rozwiązać Sejm i Senat na wniosek rządu i wydawać rozporządzenia z mocą ustawy.') :
      L('The amendment falls short of two thirds of the votes (' + count + '); the constitution stays as it was.',
        'Nowela nie zdobywa dwóch trzecich głosów (' + count + '); konstytucja zostaje bez zmian.')) +
      (lines.length ? ' ' + L('Our postulates: ', 'Nasze postulaty: ') + lines.join('; ') + '.' : '');
    S.history.reasons.push({t: t, kind: 'legal_amendment', choice: choice, passes: votes.passes, yes: votes.yes, no: votes.no});
    government.writeGovernmentMirrors(Q);
    return stageEvents(S).amendment;
  }

  // ---- Z — 1.55 (decisions 1A–10A of 3 XII 2026; docs/POLISH_CHAPTER2_OUTLINE.md 7): the path L, stages 2 and 3 -----------------------------
  // After the election of 1928 the path L goes on month by month to the end of chapter II: the amnesty of June 1928 (3A), the course of the
  // right (1A, 2A), the inquiry (5A), the election of the President (6A), the crisis of 1930 (7A), the pacification (8A) and the end of the
  // chapter (9A). Piłsudski does not try a second coup in chapter II (4A). The dates are game values close to the documented ones; what is
  // fact and what is the alternative course is recorded in PL-PATH-L-1928-30. All reactions and chances are game values (P).
  const legalStage2 = Q => playingL(Q) && !!latestChapterTwoElection(Q) && !!Q.S.parliament.speaker && !Q.sejm_election_in_progress;
  const legalRecord = S => S.chapter_two.legal || (S.chapter_two.legal = {});
  const tension = S => legalRecord(S).tension || 0;
  function addTension(S, n, why, t) {
    const record = legalRecord(S);
    record.tension = (record.tension || 0) + n;
    S.history.reasons.push({t: t, kind: 'legal_tension', why: why, tension: record.tension});
  }
  const cabinetClubs = S => (S.cabinet && S.cabinet.status === 'active' ?
    S.cabinet.partner_ids.concat(S.cabinet.supporter_ids).filter((id, i, all) => id !== 'pps' && all.indexOf(id) === i) : []);
  const otherClubs = (S, ids) => (S.parliament.clubs || []).filter(c => ids.indexOf(c.id) < 0).reduce((n, c) => n + c.seats, 0);
  function raiseGrievance(S, identity, amount) {
    if (!S.society || !Array.isArray(S.society.cells) || !amount) return;
    for (const cell of S.society.cells) if (cell.identity_id === identity) cell.grievance = clip((cell.grievance || 0) + amount, 0, 100);
  }
  function shiftVoters(Q, label, national) {
    const electorate = globalThis.PolishElectorate, S = Q.S;
    if (!electorate || !electorate.hasCells || !electorate.hasCells(S)) return;
    electorate.shiftPps(S, electorate.filterOfList([label]), national, 2);
    electorate.writeClassMirrors(Q);
  }

  // ---- The amnesty (3A; PL-AMNESTY-1928): the act of 22 VI 1928 gave an amnesty for the tenth anniversary of independence, without the offences
  // of soldiers [F]. On the path L the left wants it to cover the political prisoners together with the soldiers and the leaders of the coup of May, Piłsudski too [A]. The
  // choice is simple, as the user asked: yes or no. Without PPS it covers neither; with PPS the clubs vote — the left and the minorities for,
  // the National Democrats and the Christian Democrats against, PSL Piast, NPR and the others with PPS when they are close to it or sit with
  // it in the cabinet (P). After an amnesty Piłsudski leaves Sulejówek and speaks against the Sejm (4A).
  const AMNESTY_AT = rules.timeOf(1928, 6);
  const AMNESTY_FOR = Object.freeze(['psl_wyzwolenie', 'jewish_rep', 'other_minorities_rep', 'minorities_bloc', 'kpp', 'pps_dfr']);
  const AMNESTY_SWING = Object.freeze(['psl_piast', 'npr', 'other']);
  const AMNESTY_SWING_RELATION = 50;
  const AMNESTY_VOICE = 4;
  const AMNESTY_EFFECTS = Object.freeze({
    yes: Object.freeze({relation: 4, relations: {zln: -3, pschd: -2, kpp: 2}, factions: {pilsudczycy: -4, lewica: -1}}),
    no: Object.freeze({relation: -3, relations: {zln: 2, pschd: 1}, factions: {pilsudczycy: 6, lewica: 2}}),
  });
  // Z — 1.56 (the user's answer to 5): after the path C turned into L at the election Piłsudski was never arrested, and the amnesty concerns
  // the political prisoners only.
  const AMNESTY_SHADOW_EFFECTS = Object.freeze({
    yes: Object.freeze({relations: {zln: -3, pschd: -2, kpp: 2}, factions: {lewica: -2}}),
    no: Object.freeze({relations: {zln: 2, pschd: 1}, factions: {lewica: 3}}),
  });
  const amnestyShadow = S => !!S.chapter_two && S.chapter_two.pilsudski === 'shadow';
  const amnestyDue = Q => legalStage2(Q) && !dissolved(Q.S) && Q.time >= AMNESTY_AT && (pilsudskiArrested(Q.S) || amnestyShadow(Q.S)) && !stageEvents(Q.S).amnesty;
  function amnestySwing(S, id) {
    const cabinet = S.cabinet;
    const together = !!cabinet && cabinet.status === 'active' && cabinet.pps_mode === 'member' && cabinet.partner_ids.indexOf(id) >= 0;
    return together || (S.actors.relations[id] || 0) >= AMNESTY_SWING_RELATION;
  }
  function amnestyTally(Q) {
    const S = Q.S, yes = ['pps'].concat(AMNESTY_FOR, AMNESTY_SWING.filter(id => amnestySwing(S, id)));
    const votes = {yes: clubSeats(S, yes), no: otherClubs(S, yes)};
    votes.passes = votes.yes > votes.no;
    return votes;
  }
  function amnestyStatus(Q, choice) {
    return amnestyDue(Q) && AMNESTY_EFFECTS[choice] ? OK : no('');
  }
  function amnestyView(Q) {
    const S = Q.S, member = ppsMode(S) === 'member';
    Q.pl_c2_am_shadow = amnestyShadow(S) ? 1 : 0;
    if (Q.pl_c2_am_shadow) {
      Q.pl_c2_am_intro = L('For the tenth anniversary of independence the Sejm prepares an amnesty, and the left wants it to cover the political prisoners too. ',
        'Na dziesięciolecie niepodległości Sejm przygotowuje amnestię, a lewica chce, żeby objęła także więźniów politycznych. ') +
        (member ? L('PPS sits in the cabinet, so the cabinet brings such an amnesty only if we want it.', 'PPS zasiada w rządzie, więc rząd wniesie taką amnestię tylko wtedy, gdy jej chcemy.') :
          L('Without PPS such an amnesty has no chance; with PPS it needs the votes of PSL Piast or NPR.', 'Bez PPS taka amnestia nie ma szans; z PPS potrzebuje głosów PSL „Piast” albo NPR.'));
      return;
    }
    // Z — 1.60 (audit of chapter II): who wants what, in one sentence; the coup may be that of 1927 or 1928 on the path C, so not „majowy”.
    Q.pl_c2_am_intro = L('For the tenth anniversary of independence the Sejm prepares an amnesty: the Left of PPS wants it to cover the political prisoners, and the Piłsudczycy also the soldiers and the leaders of the coup, Piłsudski among them. ',
      'Na dziesięciolecie niepodległości Sejm przygotowuje amnestię: Lewica PPS chce, żeby objęła więźniów politycznych, a piłsudczycy także żołnierzy i przywódców zamachu z Piłsudskim na czele. ') +
      (member ? L('PPS sits in the cabinet, so the cabinet brings such an amnesty only if we want it.', 'PPS zasiada w rządzie, więc rząd wniesie taką amnestię tylko wtedy, gdy jej chcemy.') :
        L('Without PPS such an amnesty has no chance; with PPS it needs the votes of PSL Piast or NPR.', 'Bez PPS taka amnestia nie ma szans; z PPS potrzebuje głosów PSL „Piast” albo NPR.'));
  }
  function amnestyChoose(Q, choice) {
    if (!amnestyStatus(Q, choice).available) throw new Error('amnestyChoose: ' + choice);
    const S = Q.S, t = Q.time, cause = 'chapter_two:amnesty:' + choice, fate = S.chapter_two.pils_fate, shadow = amnestyShadow(S);
    react(Q, (shadow ? AMNESTY_SHADOW_EFFECTS : AMNESTY_EFFECTS)[choice], cause);
    // Our word on the card „Piłsudski w Sulejówku” binds us: turning against it costs credibility.
    if ((choice === 'yes' && fate === 'trial') || (choice === 'no' && fate === 'amnesty')) react(Q, {credibility: -2}, cause + ':turn');
    const votes = choice === 'yes' ? amnestyTally(Q) : null, passes = !!votes && votes.passes;
    stageEvents(S).amnesty = {choice: choice, t: t, yes: votes ? votes.yes : null, no: votes ? votes.no : null, passes: passes};
    const count = votes ? L(votes.yes + ' for, ' + votes.no + ' against', votes.yes + ' za, ' + votes.no + ' przeciw') : '';
    if (passes && shadow) {
      relateClubs(Q, ['other_minorities_rep', 'jewish_rep', 'minorities_bloc'], 2, cause + ':prisoners');
      S.history.reasons.push({t: t, kind: 'legal_amnesty', passes: true, yes: votes.yes, no: votes.no, shadow: true});
      Q.pl_c2_am_result = L('The amnesty passes (' + count + '), and the political prisoners leave the prisons.', 'Amnestia przechodzi (' + count + '), a więźniowie polityczni wychodzą z więzień.');
    } else if (shadow) {
      S.history.reasons.push({t: t, kind: 'legal_amnesty', passes: false, yes: votes ? votes.yes : null, no: votes ? votes.no : null, shadow: true});
      Q.pl_c2_am_result = votes ?
        L('The amnesty for the political prisoners does not win a majority (' + count + '), and they stay in the prisons.', 'Amnestia dla więźniów politycznych nie zdobywa większości (' + count + '), więc zostają oni w więzieniach.') :
        L('Without PPS the amnesty of the anniversary covers only common offences, and the political prisoners stay in the prisons.', 'Bez PPS amnestia na dziesięciolecie obejmuje tylko zwykłe przestępstwa, a więźniowie polityczni zostają w więzieniach.');
    } else if (passes) {
      S.chapter_two.pilsudski = 'free';
      legalRecord(S).pils_voice_at = t + AMNESTY_VOICE;
      relateClubs(Q, ['other_minorities_rep', 'jewish_rep', 'minorities_bloc'], 2, cause + ':prisoners');
      S.history.reasons.push({t: t, kind: 'legal_amnesty', passes: true, yes: votes.yes, no: votes.no});
      Q.pl_c2_am_result = L('The amnesty passes (' + count + '). The political prisoners leave the prisons, the officers of the coup go home, and Piłsudski leaves the house arrest in Sulejówek.',
        'Amnestia przechodzi (' + count + '). Więźniowie polityczni wychodzą z więzień, oficerowie zamachu wracają do domów, a Piłsudski opuszcza areszt domowy w Sulejówku.');
    } else {
      S.history.reasons.push({t: t, kind: 'legal_amnesty', passes: false, yes: votes ? votes.yes : null, no: votes ? votes.no : null});
      Q.pl_c2_am_result = votes ?
        L('The broad amnesty does not win a majority (' + count + '): the political prisoners stay in the prisons, and Piłsudski in Sulejówek.',
          'Szeroka amnestia nie zdobywa większości (' + count + '): więźniowie polityczni zostają w więzieniach, a Piłsudski w Sulejówku.') :
        L('Without PPS the amnesty of the anniversary covers only common offences: the political prisoners stay in the prisons, and Piłsudski in Sulejówek.',
          'Bez PPS amnestia na dziesięciolecie obejmuje tylko zwykłe przestępstwa: więźniowie polityczni zostają w więzieniach, a Piłsudski w Sulejówku.');
    }
    party.writeMirrors(Q);
    return stageEvents(S).amnesty;
  }

  // ---- The course of the right (1A, 2A): the „Polish majority” of the Lanckorona pact — the National Democrats, the Christian Democrats, PSL Piast
  // and NPR with the small clubs (PL-MINORITY-AUTONOMY-1922-1926: a Polish majority, numerus clausus, settlement in the east) — brings three bills of the
  // right of the 1920s, about every eight months, whatever the cabinet, but only when it has a majority without PPS. With PPS in a cabinet
  // with PSL Piast or the Christian Democrats the bill comes as a demand of our partners: we block it at the cost of a crisis of the coalition
  // or accept it softened. The bills: numerus clausus at the universities (a bill of 1923 that never became law, PL-NUMERUS-CLAUSUS-1923), a
  // sharper school act for the Kresy (the act of 31 VII 1924) and new settlers in the east (the acts of 17 XII 1920, PL-SETTLERS-1920) — their return after 1928
  // is the alternative course. Each answer of PPS builds federalism; the settlers also the worker-peasant alliance (the user's note).
  const RIGHT_BLOC = Object.freeze(['zln', 'pschd', 'psl_piast', 'npr', 'other']);
  const RIGHT_PARTNERS = Object.freeze(['psl_piast', 'pschd']);
  // The names of the partners: English, Polish nominative, Polish instrumental („stosunki z …”).
  const RIGHT_PARTNER_NAMES = Object.freeze({psl_piast: ['PSL Piast', 'PSL „Piast”', 'PSL „Piast”'], pschd: ['the Christian Democrats', 'chadecja', 'chadecją']});
  const RIGHT_COURSE = Object.freeze({
    numerus_clausus: Object.freeze({at: rules.timeOf(1928, 10), grievance: {jewish: 5, other_minorities: 2}, ally: 'minorities', seeds: {federalism: 2}}),
    kresy_schools: Object.freeze({at: rules.timeOf(1929, 6), grievance: {other_minorities: 6}, ally: 'minorities', seeds: {federalism: 2}}),
    eastern_settlers: Object.freeze({at: rules.timeOf(1930, 3), grievance: {other_minorities: 5}, ally: 'peasants', seeds: {federalism: 2, worker_peasant: 2}}),
  });
  const RIGHT_IDS = Object.freeze(Object.keys(RIGHT_COURSE));
  const RIGHT_COST = 1;
  // A club of the bloc votes with PPS against a bill when it is close to PPS; parliamentarism helps by 5 (P). Either club is enough to sink it.
  const RIGHT_DEFECT = Object.freeze({npr: 75, psl_piast: 75});
  const RIGHT_REACTIONS = Object.freeze({
    sejm: Object.freeze({relations: {zln: -2}, factions: {centrum: -1}}),
    street: Object.freeze({relations: {zln: -3, pschd: -1}, factions: {lewica: -2, centrum: 1}}),
    alliance: Object.freeze({relations: {zln: -2}, factions: {lewica: -1, centrum: 1}}),
    block: Object.freeze({factions: {lewica: -2, centrum: -1}}),
    soften: Object.freeze({factions: {lewica: 4, centrum: 1}}),
    // Z — 1.68 (decision 11A of 5 XII 2026): „Nie rób nic” instead of the common front with the minorities or PSL Wyzwolenie — the bill
    // passes and nothing else changes. The common front stays for a game saved on the card.
    stand_aside: Object.freeze({}),
  });
  // The characteristics an answer builds besides those of the bill: the Sejm parliamentarism, the street strike action, the alliance federalism
  // or the worker-peasant alliance; a softened bill builds reformism and not the characteristics of the bill.
  // Z — 1.57 (2A): a softened bill of the right accepted builds nationalism too.
  const RIGHT_ANSWER_SEEDS = Object.freeze({sejm: {parliamentarism: 1}, street: {strike_action: 1.5}, block: {}, soften: {reformism: 1, nationalism: 1}, stand_aside: {}});
  const RIGHT_STREET = Object.freeze({base: 0.3, strike_action: 0.15, unionism: 0.1, clash: 0.3, violence: 3});
  const rightDone = S => legalRecord(S).right || (legalRecord(S).right = {});
  const rightNext = S => RIGHT_IDS.filter(id => !rightDone(S)[id])[0] || null;
  function rightCourseMode(Q) {
    const S = Q.S, cabinet = S.cabinet;
    if (cabinet && cabinet.status === 'active' && cabinet.pps_mode === 'member' && cabinet.partner_ids.some(id => RIGHT_PARTNERS.indexOf(id) >= 0)) return 'partner';
    return clubSeats(S, RIGHT_BLOC) >= SEJM_MAJORITY ? 'sejm' : null;
  }
  function rightCourseDue(Q, id) {
    const S = Q.S;
    if (!RIGHT_COURSE[id] || !legalStage2(Q) || dissolved(S) || government.formationPending(Q) || rightNext(S) !== id || Q.time < RIGHT_COURSE[id].at) return false;
    return !!rightCourseMode(Q);
  }
  function rightCourseStatus(Q, id, choice) {
    if (!rightCourseDue(Q, id) || !RIGHT_REACTIONS[choice]) return no('');
    const partner = rightCourseMode(Q) === 'partner';
    if (partner !== (choice === 'block' || choice === 'soften')) return no('');
    if (choice === 'street' && Q.S.party_orgs.cash + 1e-9 < RIGHT_COST) return no(L('PPS lacks the money for demonstrations.', 'PPS nie ma pieniędzy na demonstracje.'));
    return OK;
  }
  const RIGHT_INTRO = Object.freeze({
    numerus_clausus: ['The deputies of the National Democrats and the Christian Democrats bring a bill that would limit the number of students from the national minorities to their share of the population; a similar bill of 1923 never became law.',
      'Posłowie endecji i chadecji wnoszą projekt ustawy, który ograniczyłby liczbę studentów z mniejszości narodowych do ich udziału w ludności; podobny projekt z 1923 roku nie został ustawą.'],
    kresy_schools: ['The deputies of the Polish majority want to sharpen the school act of 1924: in the Kresy fewer schools would teach in Ukrainian and Belarusian, and more in Polish.',
      'Posłowie większości polskiej chcą zaostrzyć ustawę szkolną z 1924 roku: na Kresach mniej szkół uczyłoby po ukraińsku i białorusku, a więcej po polsku.'],
    eastern_settlers: ['The deputies of the Polish majority bring a bill on new settlement in the Kresy: the parcelled land would go to Polish settlers, as it went to soldiers after the acts of 1920, and not to the local peasants.',
      'Posłowie większości polskiej wnoszą projekt nowego osadnictwa na Kresach: rozparcelowana ziemia trafiłaby do polskich osadników, jak po ustawach z 1920 roku do żołnierzy, a nie do miejscowych chłopów.'],
  });
  function rightCourseView(Q, id) {
    const partner = rightCourseMode(Q) === 'partner';
    Q.pl_c2_rc_partner = partner ? 1 : 0;
    // Z — 1.60 (audit of chapter II): the card names the partners who are really in the cabinet, not always both.
    const partners = partner ? Q.S.cabinet.partner_ids.filter(p => RIGHT_PARTNERS.indexOf(p) >= 0) : [];
    const nom = partners.map(p => RIGHT_PARTNER_NAMES[p]), cap = x => x.charAt(0).toUpperCase() + x.slice(1);
    Q.pl_c2_rc_partners = L(nom.map(n => n[0]).join(' and '), nom.map(n => n[2]).join(' i '));
    const demand = partners.length > 1 ?
      L(nom[0][0] + ' and ' + nom[1][0] + ', our partners in the cabinet, demand that the cabinet back the bill.',
        nom[0][1] + ' i ' + nom[1][1] + ', nasi partnerzy w rządzie, żądają, żeby rząd poparł ten projekt.') :
      partners.length ? L(cap(nom[0][0]) + ', our partner in the cabinet, demands that the cabinet back the bill.',
        cap(nom[0][1]) + ', nasz partner w rządzie, żąda, żeby rząd poparł ten projekt.') : '';
    Q.pl_c2_rc_intro = L(RIGHT_INTRO[id][0], RIGHT_INTRO[id][1]) + ' ' + (partner ? demand :
      L('With PSL Piast, NPR and the small clubs the right has a majority in the Sejm without us.', 'Z PSL „Piast”, NPR i mniejszymi klubami prawica ma w Sejmie większość bez nas.'));
    Q.pl_c2_rc_street_why = rightCourseStatus(Q, id, 'street').reason;
  }
  function rightCourseTally(Q, persuade) {
    const S = Q.S, bonus = persuade && parliamentarismOn(S) ? 5 : 0;
    const defectors = persuade ? Object.keys(RIGHT_DEFECT).filter(id => clubSeats(S, [id]) > 0 && (S.actors.relations[id] || 0) >= RIGHT_DEFECT[id] - bonus) : [];
    const yes = RIGHT_BLOC.filter(id => defectors.indexOf(id) < 0);
    const votes = {yes: clubSeats(S, yes), no: otherClubs(S, yes), defectors: defectors};
    votes.passes = votes.yes > votes.no;
    return votes;
  }
  function rightCoursePass(Q, id, half) {
    const S = Q.S, spec = RIGHT_COURSE[id], k = half ? 0.5 : 1;
    for (const identity of Object.keys(spec.grievance)) raiseGrievance(S, identity, spec.grievance[identity] * k);
    if (!half) S.politics.democracy = clip(S.politics.democracy - 1, 0, 100);
  }
  const ALLY_NAMES = Object.freeze({minorities: ['the clubs of the minorities', 'klubami mniejszości'], peasants: ['PSL Wyzwolenie', 'PSL „Wyzwolenie”']});
  function rightCourseChoose(Q, id, choice) {
    const status = rightCourseStatus(Q, id, choice);
    if (!status.available) throw new Error('rightCourseChoose: ' + id + ':' + choice + ': ' + status.reason);
    const S = Q.S, t = Q.time, spec = RIGHT_COURSE[id], cause = 'chapter_two:right:' + id + ':' + choice;
    react(Q, RIGHT_REACTIONS[choice], cause);
    // The characteristics (the user's note of 3 XII 2026): every answer that opposes the bill builds those of the bill, and the answer its own.
    const seeds = Object.assign({}, choice === 'soften' || choice === 'stand_aside' ? {} : spec.seeds);
    const own = choice === 'alliance' ? (spec.ally === 'peasants' ? {worker_peasant: 2} : {federalism: 2}) : RIGHT_ANSWER_SEEDS[choice];
    for (const p of Object.keys(own)) seeds[p] = (seeds[p] || 0) + own[p];
    for (const p of Object.keys(seeds)) rules.seedProfile(Q, p, seeds[p], cause);
    let passed = true, votes = null, clash = false, withdrawn = false, text;
    if (choice === 'block') {
      passed = false;
      relateClubs(Q, S.cabinet.partner_ids.filter(p => RIGHT_PARTNERS.indexOf(p) >= 0), -5, cause);
      addTension(S, 1, cause, t);
      text = L('The ministers of PPS block the bill in the cabinet. Our partners give way, but the coalition creaks.', 'Ministrowie PPS blokują ustawę w rządzie. Partnerzy ustępują, ale koalicja trzeszczy.');
    } else if (choice === 'soften') {
      passed = 'softened';
      rightCoursePass(Q, id, true);
      text = L('The cabinet backs the bill in a softer form, and the Sejm passes it. The minorities feel wronged, and the Left of PPS is angry.',
        'Rząd popiera ustawę w łagodniejszej formie, a Sejm ją uchwala. Mniejszości czują się skrzywdzone, a Lewica PPS jest zła.');
    } else if (choice === 'stand_aside') {
      text = L('PPS does nothing, and the majority passes the bill.', 'PPS nie robi nic, a większość uchwala ustawę.');
    } else if (choice === 'street') {
      S.party_orgs.cash = Math.max(0, S.party_orgs.cash - RIGHT_COST);
      const chance = clip(RIGHT_STREET.base + (rules.profileActive(S, 'strike_action') ? RIGHT_STREET.strike_action : 0) +
        (rules.profileActive(S, 'unionism') ? RIGHT_STREET.unionism : 0), 0, 0.6);
      withdrawn = rules.roll(S, 'chapter_two:right:' + id + ':street') < chance;
      clash = rules.roll(S, 'chapter_two:right:' + id + ':clash') < RIGHT_STREET.clash;
      passed = !withdrawn;
      if (clash) {
        S.politics.violence = clip(S.politics.violence + RIGHT_STREET.violence, 0, 100);
        addTension(S, 1, cause + ':clash', t);
      }
      text = (withdrawn ? L('Workers and students march in the cities, and the majority withdraws the bill for now.', 'Robotnicy i studenci maszerują w miastach, a większość na razie wycofuje ustawę.') :
        L('Workers and students march in the cities, but the majority passes the bill.', 'Robotnicy i studenci maszerują w miastach, ale większość uchwala ustawę.')) +
        (clash ? ' ' + L('In some towns the marches end in fights with the police and the national youth.', 'W kilku miastach pochody kończą się bójkami z policją i młodzieżą narodową.') : '');
    } else {
      votes = rightCourseTally(Q, choice === 'sejm');
      passed = votes.passes;
      const count = L(votes.yes + ' for, ' + votes.no + ' against', votes.yes + ' za, ' + votes.no + ' przeciw');
      if (choice === 'alliance') {
        const allies = spec.ally === 'peasants' ? ['psl_wyzwolenie'] : ['jewish_rep', 'other_minorities_rep', 'minorities_bloc'];
        relateClubs(Q, allies, 5, cause);
        shiftVoters(Q, spec.ally === 'peasants' ? 'rural' : 'national_minorities', 0.15);
        text = L('PPS stands against the bill together with ' + ALLY_NAMES[spec.ally][0] + ', and our common front wins us voters; the majority passes the bill (' + count + ').',
          'PPS staje przeciw ustawie razem z ' + ALLY_NAMES[spec.ally][1] + ', a wspólny front zyskuje nam wyborców; większość uchwala ustawę (' + count + ').');
        if (!passed) text = L('PPS stands against the bill together with ' + ALLY_NAMES[spec.ally][0] + ', and the bill falls (' + count + ').',
          'PPS staje przeciw ustawie razem z ' + ALLY_NAMES[spec.ally][1] + ', a ustawa upada (' + count + ').');
      } else {
        const won = votes.defectors.map(p => government.actorName(p)).join(L(' and ', ' i '));
        text = passed ? L('The club of PPS fights the bill in the Sejm, but the majority passes it (' + count + ').', 'Klub PPS walczy z ustawą w Sejmie, ale większość ją uchwala (' + count + ').') :
          L('The club of PPS wins over ' + won + ', and the bill falls (' + count + ').', 'Klub PPS przekonuje ' + won + ' i ustawa upada (' + count + ').');
      }
    }
    if (passed === true) {
      rightCoursePass(Q, id, false);
      addTension(S, 1, cause + ':passed', t);
    } else if (passed === false && choice !== 'block') relateClubs(Q, ['zln', 'pschd'], -3, cause + ':fell');
    rightDone(S)[id] = {choice: choice, t: t, passed: passed, yes: votes ? votes.yes : null, no: votes ? votes.no : null, clash: clash, withdrawn: withdrawn};
    S.history.reasons.push({t: t, kind: 'right_course', id: id, choice: choice, passed: passed});
    Q.pl_c2_rc_result = text + (passed === true ? ' ' + L('The act comes into force.', 'Ustawa wchodzi w życie.') : '');
    party.writeMirrors(Q);
    return rightDone(S)[id];
  }
  // At the settlement: a bill whose time has come while the right has no majority without PPS is dropped, so that the next may come.
  function rightCourseSkip(Q, now) {
    const S = Q.S, id = rightNext(S);
    if (!id || now < RIGHT_COURSE[id].at || dissolved(S) || government.formationPending(Q) || rightCourseMode(Q)) return;
    rightDone(S)[id] = {choice: null, t: now, passed: false, skipped: 'no_majority'};
    S.history.reasons.push({t: now, kind: 'right_course', id: id, choice: null, passed: false, skipped: 'no_majority'});
  }

  // ---- The inquiry (5A): once in 1929, for a PPS outside the cabinet — abuses in the contracts of a ministry of the cabinet come to light [A].
  // The Tribunal of State, a committee of the Sejm (stronger with parliamentarism) or silence, as in the affair of the abuses on the path S.
  // The clubs of the cabinet vote against the Tribunal, the others for it (P).
  const INQUIRY_FROM = rules.timeOf(1929, 3), INQUIRY_LAST = rules.timeOf(1929, 12);
  const INQUIRY_EFFECTS = Object.freeze({
    tribunal: Object.freeze({factions: {lewica: -2, centrum: -1}}),
    committee: Object.freeze({factions: {lewica: -1}}),
    silent: Object.freeze({factions: {lewica: 2, centrum: 1}}),
  });
  const inquiryDue = Q => legalStage2(Q) && !dissolved(Q.S) && !stageEvents(Q.S).inquiry && Q.time >= INQUIRY_FROM && Q.time <= INQUIRY_LAST &&
    ppsMode(Q.S) !== 'member' && !!Q.S.cabinet && Q.S.cabinet.status === 'active' && !government.formationPending(Q);
  const inquiryStatus = (Q, choice) => (inquiryDue(Q) && INQUIRY_EFFECTS[choice] ? OK : no(''));
  function inquiryChoose(Q, choice) {
    if (!inquiryStatus(Q, choice).available) throw new Error('inquiryChoose: ' + choice);
    const S = Q.S, cause = 'chapter_two:inquiry:' + choice, clubs = cabinetClubs(S);
    react(Q, INQUIRY_EFFECTS[choice], cause);
    let text;
    if (choice === 'tribunal') {
      const yes = (S.parliament.clubs || []).filter(c => clubs.indexOf(c.id) < 0).reduce((n, c) => n + c.seats, 0), no = clubSeats(S, clubs);
      const passed = yes > no;
      stageEvents(S).inquiry = {choice: choice, t: Q.time, yes: yes, no: no, passed: passed};
      if (passed) {
        react(Q, {authority: 1, credibility: 2}, cause + ':passed');
        relateClubs(Q, clubs, -3, cause + ':passed');
        addTension(S, 1, cause + ':passed', Q.time);
      }
      text = passed ? L('The Sejm puts the minister before the Tribunal of State (' + yes + ' to ' + no + '), and he resigns. The parties of the cabinet take it badly.',
        'Sejm stawia ministra przed Trybunałem Stanu (' + yes + ' do ' + no + '), a minister ustępuje. Partie rządu przyjmują to źle.') :
        L('The motion to put the minister before the Tribunal of State fails (' + yes + ' to ' + no + ').', 'Wniosek o postawienie ministra przed Trybunałem Stanu upada (' + yes + ' do ' + no + ').');
    } else if (choice === 'committee') {
      const strong = parliamentarismOn(S);
      if (strong) react(Q, {authority: 1, credibility: 2}, cause + ':parliamentarism');
      rules.seedProfile(Q, 'parliamentarism', 1, cause);
      stageEvents(S).inquiry = {choice: choice, t: Q.time, strong: strong};
      text = strong ? L('A committee of the Sejm examines the contracts in detail, and its report forces the minister to resign.', 'Komisja sejmowa szczegółowo bada zamówienia, a jej sprawozdanie zmusza ministra do dymisji.') :
        L('A committee of the Sejm examines the contracts of the ministry.', 'Komisja sejmowa bada zamówienia ministerstwa.');
    } else {
      stageEvents(S).inquiry = {choice: choice, t: Q.time};
      text = L('PPS says nothing about the contracts of the ministry.', 'PPS milczy o zamówieniach ministerstwa.');
    }
    Q.pl_c2_iq_result = text;
    party.writeMirrors(Q);
    return stageEvents(S).inquiry;
  }

  // ---- The election of the President (6A): the March Constitution gives the President seven years, and the National Assembly is convened in the
  // last quarter of them (art. 39; it does not forbid a second term, PL-CONSTITUTION-1921-ARTICLES). The President elected in December 1922
  // ends his term in December 1929 [F]; the vote is the game's, by the clubs of the Assembly (P): the candidate of the right (Adolf Bniński,
  // the candidate of the right in 1926, PL-POST-COUP-1926-PPS), the President in office for the centre, and Ignacy Daszyński when PPS puts
  // him forward. A President of the right in office stands for the right, and Wojciechowski for the centre.
  const PRESIDENT_TERM = 7;
  const PERSON_PARTY = Object.freeze({gabriel_narutowicz: 'psl_wyzwolenie', stanislaw_wojciechowski: 'psl_piast', maurycy_zamoyski: 'zln',
    kazimierz_morawski: 'zln', ignacy_daszynski: 'pps', jan_baudouin_de_courtenay: 'minorities_bloc', maciej_rataj: 'psl_piast'});
  const LEGAL_PRESIDENT_EFFECTS = Object.freeze({
    nominate: Object.freeze({relations: {psl_piast: -2}, factions: {centrum: -1, lewica: -1}}),
    centre: Object.freeze({relations: {psl_piast: 3}, factions: {lewica: 2}}),
    // Z — 1.56: to back the candidate of Piłsudski, when his club sits in the Assembly (P).
    camp: Object.freeze({relation: 4, relations: {bbwr: 3}, factions: {pilsudczycy: -4, centrum: 1, lewica: 3}}),
  });
  function presidentTermEnd(Q) {
    const head = Q.polish_presidency && Q.polish_presidency.current;
    // Z — 2.11 (D1A): after the death of a President in chapter IV the Marshal acts, and the election comes at once.
    const r4 = c4Record(Q.S);
    if (r4 && typeof r4.president_vacant === 'number' && head && head.status === 'acting') return r4.president_vacant;
    const since = head && typeof head.since === 'string' && ['incumbent', 'elected'].indexOf(head.status) >= 0 ? head.since : '1922-12';
    return rules.timeOf(Number(since.slice(0, 4)) + PRESIDENT_TERM, Number(since.slice(5, 7)) || 12);
  }
  function legalPresidentCandidates(Q) {
    const head = Q.polish_presidency && Q.polish_presidency.current;
    const id = head && head.status !== 'acting' ? head.holder_id : null, party = id ? PERSON_PARTY[id] : null;
    const right = party === 'zln' ? {id: id, name: head.holder_name, party: 'zln'} : {id: 'adolf_bninski', name: 'Adolf Bniński', party: 'zln'};
    const ours = {id: 'ignacy_daszynski', name: 'Ignacy Daszyński', party: 'pps'};
    const centre = party && ['zln', 'pps', 'minorities_bloc'].indexOf(party) < 0 ? {id: id, name: head.holder_name, party: party} :
      {id: 'stanislaw_wojciechowski', name: 'Stanisław Wojciechowski', party: 'psl_piast'};
    const incumbent = !id ? null : id === right.id ? 'right' : id === ours.id ? 'ours' : id === centre.id ? 'centre' : null;
    // Z — 1.56 (the user's answer to 5): when the club of Piłsudski (the ZNR, or BBWR after he took power without a coup) sits in the
    // Assembly, it puts forward his candidate — Ignacy Mościcki, whom he named in 1926 (PL-POST-COUP-1926-PPS; the candidacy of 1929 is the
    // alternative course).
    const camp = clubSeats(Q.S, ['bbwr']) > 0 && id !== PRESIDENT_CANDIDATES.sanacja.id ?
      {id: PRESIDENT_CANDIDATES.sanacja.id, name: PRESIDENT_CANDIDATES.sanacja.name, party: 'bbwr'} : null;
    return {right: right, centre: centre, ours: ours, camp: camp, incumbent: incumbent};
  }
  // Z — 1.56: also on the path S after Piłsudski took power without a coup, as the President in office stayed.
  const legalPresidentDue = Q => (legalStage2(Q) || (stage2(Q) && !!Q.S.chapter_two.peaceful)) && !legalRecord(Q.S).president_1929 &&
    Q.time >= presidentTermEnd(Q) && !government.formationPending(Q);
  const legalPresidentStatus = (Q, choice) => (legalPresidentDue(Q) && LEGAL_PRESIDENT_EFFECTS[choice] && (choice !== 'camp' || !!legalPresidentCandidates(Q).camp) ? OK : no(''));
  function legalPresidentView(Q) {
    const c = legalPresidentCandidates(Q), S = Q.S;
    Q.pl_c2_lp_centre = c.centre.name;
    Q.pl_c2_lp_ours = c.incumbent === 'ours' ? 1 : 0;
    Q.pl_c2_lp_camp = c.camp ? c.camp.name : '';
    Q.pl_c2_lp_has_camp = c.camp ? 1 : 0;
    const head = Q.polish_presidency && Q.polish_presidency.current ? Q.polish_presidency.current.holder_name : '';
    Q.pl_c2_lp_intro = L('The seven years of President ' + head + ' end, and the National Assembly, the Sejm and the Senate together, elects the President for the next seven years. ',
      'Prezydent ' + head + ' kończy siedmioletnią kadencję, a Zgromadzenie Narodowe, czyli Sejm i Senat razem, wybiera prezydenta na kolejne siedem lat. ') +
      (c.incumbent === 'ours' ? L('The left backs the re-election of Ignacy Daszyński; the right puts forward ' + c.right.name + ', and the centre ' + c.centre.name + '.',
        'Lewica popiera ponowny wybór Ignacego Daszyńskiego; kandydatem prawicy jest ' + c.right.name + ', a kandydatem centrum ' + c.centre.name + '.') :
        L('The right puts forward ' + c.right.name + ', and the centre ' + c.centre.name + (c.incumbent === 'centre' ? ', who stands again' : '') + '.',
          'Kandydatem prawicy jest ' + c.right.name + ', a kandydatem centrum ' + c.centre.name + (c.incumbent === 'centre' ? ', który ubiega się o ponowny wybór' : '') + '.')) +
      (c.camp ? L(' The followers of Piłsudski put forward ' + c.camp.name + '.', ' Zwolennicy Piłsudskiego wysuwają ' + c.camp.name.replace('Ignacy Mościcki', 'Ignacego Mościckiego') + '.') : '');
    return legalRecord(S).president_1929 || null;
  }
  const CENTRE_TO_DASZYNSKI = 70;
  function legalPresidentProfile(Q, nominate) {
    const S = Q.S, c = legalPresidentCandidates(Q), R = c.right.id, C = c.centre.id, O = c.ours.id;
    const ourOn = nominate === true, K = c.camp ? c.camp.id : null;
    const rel = id => S.actors.relations[id] || 0;
    const minorities = rules.profileActive(S, 'federalism') ? [O, C] : [C, O];
    const left = rel('psl_wyzwolenie') >= 60 || rules.profileActive(S, 'worker_peasant') ? [O, C] : [C, O];
    const institutions = globalThis.PolishInstitutions;
    const candidates = [c.right, c.centre].concat(ourOn ? [c.ours] : [], c.camp ? [c.camp] : []).map(p => ({id: p.id, name: p.name, party: p.party}));
    const standing = list => list.filter(id => candidates.some(p => p.id === id)); // a club prefers only those who stand
    // Z — 1.58 (the user's answer to 3: between leaving the arithmetic and a real chance for Daszyński, who keeps a smaller chance than the
    // President in office): PSL Piast and NPR give him their second votes only when PPS has good relations with both (70; P).
    const centreToUs = rel('psl_piast') >= CENTRE_TO_DASZYNSKI && rel('npr') >= CENTRE_TO_DASZYNSKI;
    const preferences = {zln: [R, C], pschd: [R, C], psl_piast: [C, centreToUs ? O : R], npr: [C, centreToUs ? O : R], other: [C, R],
      psl_wyzwolenie: left, jewish_rep: minorities, other_minorities_rep: minorities, minorities_bloc: minorities, kpp: [], pps_dfr: K ? [K, C] : [C],
      pps: ourOn ? [O, C] : nominate === 'camp' && K ? [K, C] : [C], bbwr: K ? [K, C] : [C]};
    for (const club of Object.keys(preferences)) preferences[club] = standing(preferences[club]);
    return {id: 'chapter_two:president_1929_legal', office: 'president', chamber: 'national_assembly', procedure: 'elimination',
      quorum: institutions.assemblyQuorum(S), candidates: candidates, preferences: preferences,
      acting_holder: S.parliament.speaker ? {id: S.parliament.speaker.person_id, name: S.parliament.speaker.name} : {id: 'marszalek_senior', name: 'Marszałek Senior'}};
  }
  // Z — 1.67 (decision 3 of 5 XII 2026): the first page stays; when two candidates remain PPS chooses in the last vote between them or casts
  // blank ballots (legalPresidentLast), with the effects of PolishInstitutions.applyLastVote.
  function legalPresidentChoose(Q, choice) {
    if (!legalPresidentStatus(Q, choice).available) throw new Error('legalPresidentChoose: ' + choice);
    const S = Q.S, institutions = globalThis.PolishInstitutions;
    const profile = legalPresidentProfile(Q, choice === 'nominate' ? true : choice === 'camp' ? 'camp' : false);
    react(Q, LEGAL_PRESIDENT_EFFECTS[choice], 'chapter_two:president_1929:' + choice);
    const preview = institutions.lastVotePreview(S, 'president_1929_legal', profile, institutions.electorate(S, 'national_assembly'));
    if (preview) {
      legalRecord(S).president_1929_last = {choice: choice, t: Q.time, profile: profile, preview: preview};
      const view = institutions.lastVoteView(Q, preview);
      Object.assign(Q, {pl_c2_lp_last: 1, pl_c2_lp_last_intro: view.intro, pl_c2_lp_last_a: view.a_title, pl_c2_lp_last_b: view.b_title,
        pl_c2_lp_last_a_effect: view.a_effect, pl_c2_lp_last_b_effect: view.b_effect});
      return null;
    }
    Q.pl_c2_lp_last = 0;
    return legalPresidentFinish(Q, choice, profile);
  }

  function legalPresidentLast(Q, slot) {
    const S = Q.S, pending = legalRecord(S).president_1929_last;
    if (!pending || legalRecord(S).president_1929 || ['a', 'b', 'blank'].indexOf(slot) < 0) throw new Error('legalPresidentLast: ' + slot);
    const finalists = pending.preview.finalists, pick = slot === 'a' ? finalists[0].id : slot === 'b' ? finalists[1].id : '';
    globalThis.PolishInstitutions.applyLastVote(Q, 'president_1929_legal', finalists, pick);
    Q.pl_c2_lp_last = 0;
    return legalPresidentFinish(Q, pending.choice, pending.profile, pick);
  }

  function legalPresidentFinish(Q, choice, profile, pick) {
    const S = Q.S, t = Q.time, institutions = globalThis.PolishInstitutions, c = legalPresidentCandidates(Q);
    const options = pick === undefined ? undefined : {final_pick: {club: 'pps', pick: pick}};
    const run = institutions.resolveOfficeElection(S, 'president_1929_legal', profile, institutions.electorate(S, 'national_assembly'), options);
    institutions.recordOfficeBallot(S, run, isoDay(t));
    const record = {choice: choice, t: t, winner_id: run.winner_id, winner_name: run.winner_name, status: run.status,
      last_vote: pick === undefined ? null : (pick || 'blank'), rounds: run.rounds.length, final: run.final_ballot ? run.final_ballot.candidates.map(r => ({id: r.candidate_id, votes: r.votes})) : []};
    legalRecord(S).president_1929 = record;
    const lines = run.final_ballot ? run.final_ballot.candidates.map(r => r.candidate_name + ' — ' + r.votes + L(' votes', ' ' + rules.plural(r.votes, 'głos', 'głosy', 'głosów'))).join('; ') : '';
    if (run.status !== 'elected') {
      Q.pl_c2_lp_result = L('The Assembly does not elect a President; the President in office stays until the next vote.', 'Zgromadzenie nie wybiera prezydenta; urzędujący prezydent zostaje do następnego głosowania.');
      return record;
    }
    const head = Q.polish_presidency.current;
    const again = head && head.holder_id === run.winner_id;
    Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: run.winner_id, holder_name: run.winner_name, status: 'incumbent', since: isoDay(t)};
    Q.head_of_state_name = run.winner_name;
    Q.polish_presidency.elections.push({id: 'president_1929_legal', date: isoDay(t), body: 'national_assembly', method: 'chapter_two_legal_v1',
      rounds: run.rounds, final_ballot: run.final_ballot ? run.final_ballot.candidates : [], winner_id: run.winner_id, winner_name: run.winner_name,
      status: run.status, pps_candidate: choice === 'nominate' ? 'ignacy_daszynski' : '', effects_applied: []});
    S.history.reasons.push({t: t, kind: 'president_1929', winner: run.winner_id, pps: choice});
    let after = '';
    if (run.winner_id === c.ours.id) {
      react(Q, {credibility: 5}, 'chapter_two:president_1929:ours');
      // A Marshal elected President leaves the Marshal's office (7.3); the Sejm gives it to Maciej Rataj without a contest (P).
      if (institutions.vacateSpeakerForPresidency(Q, run.winner_id, isoDay(t))) {
        S.parliament.speaker = {person_id: 'maciej_rataj', name: 'Maciej Rataj', club_id: 'psl_piast', since_t: t, run_id: 'president_1929_legal', acting: false};
        after = ' ' + L('The Sejm elects Maciej Rataj as its Marshal in his place.', 'Na jego miejsce Sejm wybiera marszałkiem Macieja Rataja.');
      }
    } else if (run.winner_id === c.right.id && !again) {
      react(Q, {democracy: -1}, 'chapter_two:president_1929:right');
    }
    // Z — 1.56: on the path S the new President stands with the camp, with the right or above both (sanacjaStrength).
    if (S.chapter_two.path === 'S' && S.chapter_two.president) {
      S.chapter_two.president.side = c.camp && run.winner_id === c.camp.id ? 'sanacja' : run.winner_id === c.right.id ? 'right' : 'kept';
      S.chapter_two.president.winner = run.winner_id;
    }
    Q.pl_c2_lp_result = (again ? L(run.winner_name + ' is elected President again.', run.winner_name + ' zostaje ponownie wybrany prezydentem.') :
      L(run.winner_name + ' is elected President.', run.winner_name + ' zostaje wybrany prezydentem.')) +
      ' ' + L('Last vote: ', 'Ostatnie głosowanie: ') + lines + '.' + after;
    government.writeGovernmentMirrors(Q);
    return record;
  }

  // ---- The cut of the unemployment benefit (7A): in the crisis of 1930 a cabinet without PPS cuts the benefit; a PPS in the cabinet meets the
  // card of the Government deck „Cięcia w budżecie” instead (PolishProjects). PPS fights the cut in the Sejm or with the unions (P).
  const BENEFIT_CUT_AT = rules.timeOf(1930, 4), BENEFIT_CUT_COST = 1;
  const BENEFIT_CUT_EFFECTS = Object.freeze({
    sejm: Object.freeze({factions: {centrum: -1}}),
    unions: Object.freeze({factions: {lewica: -2, centrum: 1}}),
    silent: Object.freeze({factions: {lewica: 4, centrum: 1}}),
  });
  const benefitCutDue = Q => legalStage2(Q) && !dissolved(Q.S) && Q.time >= BENEFIT_CUT_AT && !stageEvents(Q.S).benefit_cut && ppsMode(Q.S) !== 'member' &&
    !!Q.S.cabinet && Q.S.cabinet.status === 'active' && !government.formationPending(Q);
  function benefitCutStatus(Q, choice) {
    if (!benefitCutDue(Q) || !BENEFIT_CUT_EFFECTS[choice]) return no('');
    if (choice === 'unions' && Q.S.party_orgs.cash + 1e-9 < BENEFIT_CUT_COST) return no(L('PPS lacks the money for a protest.', 'PPS nie ma pieniędzy na protest.'));
    return OK;
  }
  function benefitCutView(Q) {
    Q.pl_c2_bc_unions_why = benefitCutStatus(Q, 'unions').reason;
  }
  function benefitCutChoose(Q, choice) {
    const status = benefitCutStatus(Q, choice);
    if (!status.available) throw new Error('benefitCutChoose: ' + choice + ': ' + status.reason);
    const S = Q.S, t = Q.time, cause = 'chapter_two:benefit_cut:' + choice, economy = globalThis.PolishEconomy;
    react(Q, BENEFIT_CUT_EFFECTS[choice], cause);
    let cut = true, text, votes = null;
    if (choice === 'sejm') {
      const yes = cabinetClubs(S).concat(RIGHT_BLOC).filter((id, i, all) => all.indexOf(id) === i && ['psl_wyzwolenie', 'kpp'].indexOf(id) < 0);
      votes = {yes: clubSeats(S, yes), no: otherClubs(S, yes)};
      cut = votes.yes > votes.no;
      text = cut ? L('The club of PPS votes against, but the Sejm passes the cut (' + votes.yes + ' to ' + votes.no + ').', 'Klub PPS głosuje przeciw, ale Sejm uchwala cięcie (' + votes.yes + ' do ' + votes.no + ').') :
        L('The Sejm rejects the cut (' + votes.yes + ' to ' + votes.no + '), and the benefit stays.', 'Sejm odrzuca cięcie (' + votes.yes + ' do ' + votes.no + '), a zasiłek zostaje.');
    } else if (choice === 'unions') {
      S.party_orgs.cash = Math.max(0, S.party_orgs.cash - BENEFIT_CUT_COST);
      const chance = clip(0.35 + (rules.profileActive(S, 'unionism') ? 0.2 : 0) + (rules.profileActive(S, 'strike_action') ? 0.1 : 0), 0, 0.7);
      cut = rules.roll(S, 'chapter_two:benefit_cut') >= chance;
      rules.seedProfile(Q, 'unionism', 1, cause);
      if (cut) for (const uid of Object.keys(S.unions || {})) S.unions[uid].reach = clip(S.unions[uid].reach - 2, 0, 100);
      text = cut ? L('The unions protest for a week, but the cabinet does not give way: the benefit is cut, and the unions lose some of their reach.',
        'Związki protestują przez tydzień, ale rząd nie ustępuje: zasiłek zostaje obcięty, a związki tracą część wpływów.') :
        L('The unions stop work in the factories, and the cabinet withdraws the cut.', 'Związki przerywają pracę w fabrykach, a rząd wycofuje cięcie.');
    } else {
      text = L('PPS does not fight the cut, and the benefit is cut.', 'PPS nie walczy z cięciem, a zasiłek zostaje obcięty.');
    }
    if (cut) {
      if (economy && economy.changePool) economy.changePool(S, 1, t, 'benefit_cut_1930', 'Cut of the unemployment benefit', 'Cięcie zasiłku dla bezrobotnych');
      if (S.society && Array.isArray(S.society.cells)) for (const cell of S.society.cells) if (cell.employment === 'unemployed') cell.grievance = clip((cell.grievance || 0) + 4, 0, 100);
    }
    if (choice !== 'silent') shiftVoters(Q, 'workers', 0.1);
    stageEvents(S).benefit_cut = {choice: choice, t: t, cut: cut, yes: votes ? votes.yes : null, no: votes ? votes.no : null};
    S.history.reasons.push({t: t, kind: 'benefit_cut_1930', choice: choice, cut: cut});
    Q.pl_c2_bc_result = text;
    party.writeMirrors(Q);
    return stageEvents(S).benefit_cut;
  }

  // ---- The pacification on the path L (8A): after the sabotage of the Ukrainian nationalists in the summer of 1930 [F: PL-PACIFICATION-1930]
  // the cabinet sends the police and the army to the villages of Eastern Galicia [A on this path]. A left or centre-left cabinet without our
  // Minister of the Interior does not do it at all (the user's note); with our minister PPS decides; otherwise PPS answers as on the path S.
  const LEFT_CONFIGURATIONS = Object.freeze(['left_minority', 'left_labour', 'centre_left', 'pps_majority', 'united_left', 'workers_front']);
  const LEGAL_PACIFICATION_EFFECTS = Object.freeze({
    condemn: Object.freeze({relations: {other_minorities_rep: 6, zln: -2}, factions: {lewica: -2}, credibility: 1}),
    commission: Object.freeze({relations: {other_minorities_rep: 3, zln: -1}, factions: {lewica: -1}, authority: 1}),
    silent: Object.freeze({relations: {other_minorities_rep: -5}, factions: {lewica: 3}}),
    m_stop: Object.freeze({relations: {other_minorities_rep: 8, zln: -5, pschd: -2}, factions: {lewica: -3, pilsudczycy: 2}}),
    m_limit: Object.freeze({relations: {other_minorities_rep: 2, zln: -2}, factions: {lewica: 1}}),
    m_allow: Object.freeze({relations: {other_minorities_rep: -8, zln: 3}, factions: {lewica: 6, centrum: 2}}),
  });
  const LEGAL_PACIFICATION_GRIEVANCE = Object.freeze({condemn: 6, commission: 6, silent: 6, m_stop: 0, m_limit: 3, m_allow: 6});
  function legalPacificationMode(S) {
    const cabinet = S.cabinet;
    const minister = !!cabinet && cabinet.status === 'active' && cabinet.pps_mode === 'member' && !!cabinet.portfolios && cabinet.portfolios.interior === 'pps';
    if (minister) return 'minister';
    if (cabinet && cabinet.status === 'active' && LEFT_CONFIGURATIONS.indexOf(cabinet.configuration_id) >= 0) return null;
    return 'outside';
  }
  // Z — 1.59: after an early dissolution on the path L the pacification may come from IX 1930, when the action began (16 IX 1930;
  // PL-PACIFICATION-1930), so that an election in October, which ends the chapter, does not pass it over.
  const LEGAL_PACIFICATION_EARLY = rules.timeOf(1930, 9);
  const legalPacificationDue = Q => legalRule(Q) && Q.S.chapter.status === 'active' && !stageEvents(Q.S).pacification &&
    Q.time >= (dissolved(Q.S) ? LEGAL_PACIFICATION_EARLY : PACIFICATION_AT) && !Q.sejm_election_in_progress && !!latestChapterTwoElection(Q) &&
    !government.formationPending(Q) && !!legalPacificationMode(Q.S);
  function legalPacificationStatus(Q, choice) {
    if (!legalPacificationDue(Q) || !LEGAL_PACIFICATION_EFFECTS[choice]) return no('');
    return (legalPacificationMode(Q.S) === 'minister') === (choice.slice(0, 2) === 'm_') ? OK : no('');
  }
  function legalPacificationView(Q) {
    const minister = legalPacificationMode(Q.S) === 'minister', member = ppsMode(Q.S) === 'member';
    Q.pl_c2_lpc_minister = minister ? 1 : 0;
    // Z — 1.60 (audit of chapter II): in a dissolved Sejm the committee can only be promised for the next Sejm.
    Q.pl_c2_lpc_dissolved = dissolved(Q.S) ? 1 : 0;
    Q.pl_c2_lpc_intro = L('After a wave of arson and sabotage by Ukrainian nationalists in Eastern Galicia, the police and the army want to punish whole villages: beat the peasants and close the Ukrainian reading rooms and cooperatives. ',
      'Po fali podpaleń i sabotaży ukraińskich nacjonalistów w Małopolsce Wschodniej policja i wojsko chcą karać całe wsie: bić chłopów i zamykać ukraińskie czytelnie i spółdzielnie. ') +
      (minister ? L('The Minister of the Interior is ours, so the decision is his.', 'Minister spraw wewnętrznych jest nasz, więc decyzja należy do niego.') :
        member ? L('The Minister of the Interior is not ours and lets them do it; the ministers of PPS must decide how they answer.',
          'Minister spraw wewnętrznych nie jest z naszej partii i im na to pozwala; ministrowie PPS muszą zdecydować, jak odpowiedzą.') :
        L('The cabinet lets them do it, and PPS must decide how it answers.', 'Rząd im na to pozwala, a PPS musi zdecydować, jak odpowie.')) +
      partnersSentence(Q);
    // Z — 1.81 (follow-up 14): the numbers of the options with our Ukrainian partners.
    const partners = ukrainianPartners(Q.S), n = v => (v > 0 ? '+' : '−') + Math.abs(v);
    Q.pl_c2_lpc_partners = partners ? 1 : 0;
    Q.pl_c2_lpc_condemn_n = n(LEGAL_PACIFICATION_EFFECTS.condemn.relations.other_minorities_rep + (partners ? projects.FOLLOW.partners_more : 0));
    Q.pl_c2_lpc_silent_n = n(LEGAL_PACIFICATION_EFFECTS.silent.relations.other_minorities_rep + (partners ? projects.FOLLOW.partners_less : 0));
    Q.pl_c2_lpc_stop_n = n(LEGAL_PACIFICATION_EFFECTS.m_stop.relations.other_minorities_rep + (partners ? projects.FOLLOW.partners_more : 0));
    Q.pl_c2_lpc_allow_n = n(LEGAL_PACIFICATION_EFFECTS.m_allow.relations.other_minorities_rep + (partners ? projects.FOLLOW.partners_less : 0));
  }
  function legalPacificationChoose(Q, choice) {
    if (!legalPacificationStatus(Q, choice).available) throw new Error('legalPacificationChoose: ' + choice);
    const S = Q.S, cause = 'chapter_two:pacification:' + choice, member = ppsMode(S) === 'member';
    react(Q, withPartners(Q, LEGAL_PACIFICATION_EFFECTS[choice], choice), cause);
    raiseGrievance(S, 'other_minorities', LEGAL_PACIFICATION_GRIEVANCE[choice]);
    if (choice === 'condemn' || choice === 'm_stop') rules.seedProfile(Q, 'federalism', 2, cause);
    // Z — 1.57 (2A): silence builds nationalism, the pacification allowed by our minister more so.
    if (choice === 'silent' || choice === 'm_allow') rules.seedProfile(Q, 'nationalism', choice === 'm_allow' ? 2 : 1, cause);
    stageEvents(S).pacification = {choice: choice, t: Q.time, path: 'L'};
    S.history.reasons.push({t: Q.time, kind: 'pacification_1930', choice: choice});
    Q.pl_c2_lpc_result = ({
      condemn: member ? L('The ministers of PPS protest in the cabinet against the beating of the peasants, and "Robotnik" writes about it.', 'Ministrowie PPS protestują w rządzie przeciw biciu chłopów, a „Robotnik” o tym pisze.') :
        L('"Robotnik" condemns the collective punishment of the Ukrainian villages, and the Ukrainian press notes it.', '„Robotnik” potępia zbiorowe karanie ukraińskich wsi, a prasa ukraińska to odnotowuje.'),
      commission: dissolved(S) ? L('PPS promises that in the next Sejm its club will demand a committee to examine the pacification.', 'PPS zapowiada, że w nowym Sejmie jej klub zażąda komisji, która zbada pacyfikację.') :
        L('The club of PPS demands a committee of the Sejm to examine the pacification.', 'Klub PPS żąda komisji sejmowej, która zbada pacyfikację.'),
      silent: L('PPS says nothing about the pacification.', 'PPS milczy o pacyfikacji.'),
      m_stop: L('Our minister forbids collective punishment: the police seek the saboteurs, and the villages are left alone. The National Democrats call it weakness.',
        'Nasz minister zakazuje zbiorowego karania: policja szuka sabotażystów, a wsie zostają w spokoju. Endecja nazywa to słabością.'),
      m_limit: L('Our minister sends the police only to the villages where the saboteurs hid; there are fewer beatings, but they do happen.',
        'Nasz minister wysyła policję tylko do wsi, w których ukrywali się sabotażyści; bicia jest mniej, ale się zdarza.'),
      m_allow: L('Our minister lets the police and the army pacify the villages; the minorities will not forget it, and the Left of PPS is outraged.',
        'Nasz minister pozwala policji i wojsku pacyfikować wsie; mniejszości tego nie zapomną, a Lewica PPS jest oburzona.'),
    })[choice] + partnersAfter(Q, choice);
    party.writeMirrors(Q);
    return stageEvents(S).pacification;
  }

  // ---- Z — 2.01 (decision 1A of 14 XII 2026; the user's notes on chapter II: „rok 1930 kończy się prześladowaniami opozycji, w zależności kto
  // ją jest i kto jest w rządzie”): on the path L, in the autumn of 1930, a cabinet of the right with PPS in opposition answers the tension of
  // the past years — a bill of the right forced through, fights in the streets, a minister before the Tribunal — with arrests. The police take
  // several leaders and dozens of party workers of PPS, of the communists and of the Ukrainian parties; the losses of PPS are half of those of
  // the arrests of the camp (ARRESTS_LIGHT). PPS answers as on the path S: a protest, a general strike or armed resistance. An alternative
  // course; all values are game values (P; PL-CARDS-2.01).
  const LEGAL_ARRESTS_FROM = rules.timeOf(1930, 9), LEGAL_ARRESTS_LAST = rules.timeOf(1930, 12), LEGAL_ARRESTS_TENSION = 1;
  const LEGAL_ARRESTS_EFFECTS = Object.freeze({
    protest: Object.freeze({factions: {lewica: 2}, credibility: 2}),
    strike_won: Object.freeze({relations: {zln: -6, pschd: -4, psl_piast: -3}, factions: {centrum: 2, lewica: -4}}),
    strike_lost: Object.freeze({relations: {zln: -4, pschd: -2}, factions: {centrum: 4}}),
    armed_won: Object.freeze({relations: {zln: -12, pschd: -8, psl_piast: -6}, factions: {centrum: 4, lewica: -6}}),
    armed_lost: Object.freeze({relations: {zln: -10, pschd: -6, psl_piast: -4}, factions: {centrum: 8, lewica: -2}}),
  });
  // A cabinet of the right: the National Democrats sit in it and PPS does not (in chapter II, the cabinet of Chjeno-Piast).
  const rightCabinet = S => !!S.cabinet && S.cabinet.status === 'active' && S.cabinet.partner_ids.indexOf('zln') >= 0 &&
    S.cabinet.partner_ids.indexOf('pps') < 0;
  function legalArrestsRoll(Q, now) {
    const S = Q.S, ev = stageEvents(S), next = S.parliament.next_election;
    if (!legalRule(Q) || S.chapter.status !== 'active' || ev.legal_arrests || !latestChapterTwoElection(Q) || Q.sejm_election_in_progress) return null;
    if (now < LEGAL_ARRESTS_FROM || now > LEGAL_ARRESTS_LAST || (dissolved(S) && (!next || now >= next.time))) return null;
    if (ppsMode(S) !== 'opposition' || !rightCabinet(S) || government.formationPending(Q) || tension(S) < LEGAL_ARRESTS_TENSION) return null;
    const share = ARRESTS_LIGHT;
    ev.legal_arrests = {t: now, happened: true, premier: S.cabinet.pm_name, tension: tension(S)};
    party.addPressRestriction(Q, {id: 'legal_arrests:t' + now, event_id: 'chapter_two:legal_arrests', reach_penalty: Math.round(10 * share), expires_at: now + 3});
    S.party_orgs.cash = round(Math.max(0, S.party_orgs.cash - Math.min(2, S.party_orgs.cash * 0.25) * share), 2);
    S.party_orgs.apparatus.member_index = round(S.party_orgs.apparatus.member_index * (1 - 0.05 * share), 4);
    if (S.militia) S.militia.strength = Math.round(S.militia.strength * (1 - 0.15 * share));
    S.politics.democracy = clip(S.politics.democracy - 2, 0, 100);
    S.politics.due.polish_event_legal_arrests = 'arrests';
    S.history.reasons.push({t: now, kind: 'legal_arrests', premier: S.cabinet.pm_name});
    return ev.legal_arrests;
  }
  function legalArrestsDue(Q) {
    const S = Q.S;
    return legalRule(Q) && S.chapter.status === 'active' && !!S.politics.due && S.politics.due.polish_event_legal_arrests === 'arrests' &&
      !!stageEvents(S).legal_arrests && !stageEvents(S).legal_arrests.choice;
  }
  // The general strike against a cabinet of the Sejm: the readiness and the reach of the unions decide (P).
  function legalStrikeChance(Q) {
    const S = Q.S;
    return round(clip(unionMean(S, 'readiness') / 200 + unionMean(S, 'reach') / 200, 0.1, 0.6), 4);
  }
  function legalArrestsStatus(Q, choice) {
    if (!legalArrestsDue(Q) || ['protest', 'strike', 'armed'].indexOf(choice) < 0) return no('');
    return OK;
  }
  function legalArrestsView(Q) {
    const S = Q.S, arrests = stageEvents(S).legal_arrests;
    const head = arrests && arrests.premier ? arrests.premier : L('the premier', 'premier');
    Q.pl_c2_la_intro = L('The cabinet of ' + head + ' wants to show a firm hand after the unrest of recent years: in one night the police arrest several leaders and dozens of party workers of PPS, of the communists and of the Ukrainian parties, and accuse them of stirring up riots. Some issues of "Robotnik" are seized, and the party funds run low.',
      'Rząd, na którego czele stoi ' + head + ', chce pokazać twardą rękę po niepokojach ostatnich lat: w jednej nocy policja aresztuje kilku przywódców i kilkudziesięciu działaczy PPS, komunistów i partii ukraińskich i oskarża ich o podburzanie do zamieszek. Część nakładu „Robotnika” zostaje skonfiskowana, a partii brakuje pieniędzy.');
    Q.pl_c2_la_armed_chance = armedChanceWords(Q);
  }
  function legalArrestsChoose(Q, choice) {
    const status = legalArrestsStatus(Q, choice);
    if (!status.available) throw new Error('legalArrestsChoose: ' + choice + ': ' + status.reason);
    const S = Q.S, arrests = stageEvents(S).legal_arrests, cause = 'chapter_two:legal_arrests:' + choice;
    let text, won = null;
    if (choice === 'protest') {
      react(Q, LEGAL_ARRESTS_EFFECTS.protest, cause);
      text = L('PPS protests in the Sejm, at rallies and in the press, but keeps to the legal path; our lawyers defend the arrested in the courts.',
        'PPS protestuje w Sejmie, na wiecach i w prasie, ale trzyma się drogi legalnej; nasi adwokaci bronią aresztowanych przed sądami.');
    } else if (choice === 'strike') {
      won = rules.roll(S, 'chapter_two:legal_arrests_strike') < legalStrikeChance(Q);
      react(Q, won ? LEGAL_ARRESTS_EFFECTS.strike_won : LEGAL_ARRESTS_EFFECTS.strike_lost, cause + (won ? ':won' : ':lost'));
      if (won) {
        arrests.freed = Q.time;
        party.liftPressRestriction(Q, 'legal_arrests:t' + arrests.t);
        text = L('The factories and the railways stop. After a few days the cabinet gives way: the prisoners are released.',
          'Stają fabryki i koleje. Po kilku dniach rząd ustępuje: aresztowani wychodzą na wolność.');
      } else {
        for (const id of Object.keys(S.unions || {})) {
          S.unions[id].reach = clip(S.unions[id].reach - 4, 0, 100);
          S.unions[id].trust = clip(S.unions[id].trust - 5, 0, 100);
        }
        text = L('Only some factories stop, and the strike fades after a day; the unions lose members and the trust of the workers.',
          'Staje tylko część fabryk, a strajk gaśnie po jednym dniu; związki tracą członków i zaufanie robotników.');
      }
    } else {
      won = rules.roll(S, 'chapter_two:legal_arrests_armed') < armedChance(Q);
      react(Q, won ? LEGAL_ARRESTS_EFFECTS.armed_won : LEGAL_ARRESTS_EFFECTS.armed_lost, cause + (won ? ':won' : ':lost'));
      if (won) {
        arrests.freed = Q.time;
        party.liftPressRestriction(Q, 'legal_arrests:t' + arrests.t);
        S.politics.violence = clip(S.politics.violence + 10, 0, 100);
        text = L('The Milicja stands up in several cities, and the police and the army hesitate to fire. The cabinet gives way: the prisoners are released, but blood has been shed.',
          'Milicja wychodzi do walki w kilku miastach, a policja i wojsko wahają się strzelać. Rząd ustępuje: aresztowani wychodzą na wolność, ale polała się krew.');
      } else {
        if (S.militia) S.militia.strength = Math.round(S.militia.strength * 0.3);
        party.addPressRestriction(Q, {id: 'suspension:t' + Q.time, event_id: cause, reach_penalty: 20, expires_at: Q.time + 4});
        S.party_orgs.apparatus.member_index = round(S.party_orgs.apparatus.member_index * 0.9, 4);
        S.politics.violence = clip(S.politics.violence + 8, 0, 100);
        text = L('The police and the army crush the resistance in a few days. The Milicja is broken, more leaders go to prison and "Robotnik" is suspended, but PPS remains a legal party.',
          'Policja i wojsko w kilka dni łamią opór. Milicja jest rozbita, kolejni przywódcy trafiają do więzienia, a „Robotnik” zostaje zawieszony, ale PPS pozostaje legalną partią.');
      }
    }
    arrests.choice = choice;
    arrests.won = won;
    arrests.answered_at = Q.time;
    S.history.actions.push({t: Q.time, action_id: 'event.legal_arrests.' + choice, cost_t: 0});
    Q.pl_c2_la_result = text;
    party.writeMirrors(Q);
    return arrests;
  }

  // ---- The end of chapter II on the path L (9A): the Sejm of 1928 has its term until 1933, so chapter II ends on 1 I 1931 without an election —
  // unless a long crisis of the cabinets brings an early election in the autumn of 1930: two cabinets overthrown since the election of 1928
  // (one is enough after two steps of tension: a bill of the right forced through, a fight in the streets, a minister before the Tribunal),
  // or three months without a cabinet. The President dissolves the Sejm on a motion of the cabinet when the amendment has passed, otherwise
  // with the consent of the Senate (art. 26; P). The election ends the chapter (PolishInstitutions.chapterTwoEndReason).
  const LEGAL_DISSOLUTION_FROM = rules.timeOf(1930, 8), LEGAL_DISSOLUTION_LAST = rules.timeOf(1930, 10);
  const LEGAL_CRISIS_MONTHS = 3, LEGAL_FALLS = 2, LEGAL_TENSION = 2;
  function legalFalls(Q) {
    const r = latestChapterTwoElection(Q);
    if (!r) return 0;
    const since = rules.timeOf(Number(r.year), Number(r.month));
    return Q.S.history.cabinets.filter(c => c.end_reason === 'fall' && c.ended_at >= since).length;
  }
  function legalDissolutionDue(Q, now) {
    const S = Q.S;
    if (dissolved(S) || now < LEGAL_DISSOLUTION_FROM || now > LEGAL_DISSOLUTION_LAST || !latestChapterTwoElection(Q) || Q.sejm_election_in_progress) return false;
    const crisis = S.cabinet_crisis && S.cabinet_crisis.status === 'open' && now - S.cabinet_crisis.opened_at >= LEGAL_CRISIS_MONTHS;
    const falls = legalFalls(Q);
    return !!crisis || falls >= LEGAL_FALLS || (falls >= 1 && tension(S) >= LEGAL_TENSION);
  }
  function legalDissolve(Q, now) {
    const S = Q.S, institutions = globalThis.PolishInstitutions, day = isoDay(now);
    const motion = !!S.chapter_two.amendment;
    const record = institutions.scheduleElection({kind: 'dissolution', dissolved_at: day, announced_at: day, basis: motion ? 'cabinet_motion_amendment' : 'senate_consent_art26'});
    S.parliament.next_election = record;
    S.chapter_two.dissolution = {t: now, dissolved_at: day, vote_date: record.vote_date, early: true, basis: record.basis, falls: legalFalls(Q)};
    S.history.reasons.push({t: now, kind: 'legal_dissolution', vote_date: record.vote_date, basis: record.basis});
    notice(S, now, (motion ? 'On a motion of the cabinet' : 'With the consent of the Senate') + ' the President has dissolved the Sejm after a long crisis of the cabinets; the election is held on ' + record.vote_date + '.',
      (motion ? 'Na wniosek rządu' : 'Za zgodą Senatu') + ' prezydent rozwiązał Sejm po długim kryzysie rządów; wybory odbędą się ' + rules.dateText(record.vote_date) + '.');
    return S.chapter_two.dissolution;
  }

  // At each settlement on the path L in the second and third stage.
  // The balance of chapter II on the path L (9A): the President elected in 1929 and the bills of the right that became law.
  function legalComparison(Q) {
    const S = Q.S, record = legalRecord(S), parts = [], done = record.right || {};
    const president = record.president_1929;
    if (president && president.status === 'elected') parts.push(L('In 1929 the National Assembly elected ' + president.winner_name + ' President.',
      'W 1929 roku Zgromadzenie Narodowe wybrało prezydenta: ' + president.winner_name + '.'));
    const came = RIGHT_IDS.filter(id => done[id] && !done[id].skipped);
    if (came.length) {
      const full = came.filter(id => done[id].passed === true).length, soft = came.filter(id => done[id].passed === 'softened').length, n = full + soft;
      parts.push(!n ? L('None of the bills of the right became law.', 'Żadna z ustaw prawicy nie weszła w życie.') :
        L('The right passed ' + n + (n === 1 ? ' bill' : ' bills') + (soft ? ', ' + soft + ' of them in a softer form' : '') + '.',
          'Prawica przeprowadziła ' + n + ' ' + rules.plural(n, 'ustawę', 'ustawy', 'ustaw') + (soft ? ', w tym ' + soft + ' w łagodniejszej formie' : '') + '.'));
    }
    return parts.join(' ');
  }
  function legalSettle(Q, t) {
    const S = Q.S, now = t + 1, record = legalRecord(S);
    if (S.chapter.status !== 'active' || typeof S.chapter_two.started_at !== 'number') return;
    if (now >= rules.timeOf(1929, 12)) depressionShocks(Q);
    if (!latestChapterTwoElection(Q)) return;
    rightCourseSkip(Q, now);
    // Piłsudski after the amnesty (4A): an interview against the Sejm and the parties, repeated by the whole press [A].
    if (record.pils_voice_at === now && S.chapter_two.pilsudski === 'free') {
      react(Q, {authority: -1}, 'chapter_two:pils_voice');
      notice(S, now, 'In an interview Piłsudski attacks the Sejm and the parties; the whole press repeats his words.',
        'Piłsudski w wywiadzie atakuje Sejm i partie; jego słowa powtarza cała prasa.');
    }
    if (legalDissolutionDue(Q, now)) legalDissolve(Q, now);
    legalArrestsRoll(Q, now);
    const P = S.politics;
    P.parliament_authority = rules.authorityFromLog(P.institutional_log, P.authority_at);
  }

  // ---- Z — 1.56 (decisions 1A–9A of 3 XII 2026 and the user's answers to 4 and 5): the path C „Piłsudski w cieniu” ---------------------------
  // After a compromise in the coup, or without a coup, chapter II is played month by month until it is decided who governs — by the ultimatum
  // of Piłsudski, by a second coup or by the election of 1928; then the game goes on on the path S or L with their content (1A).
  function shadowPath(S) {
    return rules.chapterNumber(S) === 2 && !!S.chapter_two && S.chapter_two.path === 'C';
  }
  const shadowRule = Q => !!(Q && Q.S && shadowPath(Q.S));
  // A path S or L that came from the path C.
  const shadowVariant = S => !!S.chapter_two && /^shadow_/.test(S.chapter_two.variant || '');
  const playingC = Q => shadowRule(Q) && Q.S.chapter.status === 'active' && !government.formationPending(Q);
  // Z — 2.01 (decision 2A of 14 XII 2026; the user's notes on chapter II: after an election that decides nothing „dosyć chaotyczne rządy przez
  // rok–dwa… potem może przejść do drugiej próby przejęcia władzy przez Piłsudskiego”, and the rare course without it, with non-party cabinets,
  // early elections and the extremes gaining): when the election of 1928 decides nothing — the ZNR has not the largest club and the right has
  // no majority without PPS — the game goes on with the content of the path L, but Piłsudski stays in the shadow (`shadow.threat`). The
  // pressure starts again from half, every fall of a cabinet raises it, and the ultimatum and a second coup in the Sejm may come until the
  // autumn of 1930. Every fall also wins the National Democrats, the communists and the minorities voters, and a crisis of two months ends
  // with a non-party cabinet appointed by the President. An alternative course; the values are P (PL-CARDS-2.01).
  const shadowThreat = S => rules.chapterNumber(S) === 2 && !!S.chapter_two && S.chapter_two.path === 'L' && S.chapter_two.pilsudski === 'shadow' &&
    !!S.chapter_two.shadow && S.chapter_two.shadow.threat === true;
  const shadowLive = S => shadowPath(S) || shadowThreat(S);
  const shadowLiveRule = Q => !!(Q && Q.S && shadowLive(Q.S));
  const SHADOW_LATE_TRIGGER_LAST = rules.timeOf(1930, 9), SHADOW_LATE_COUP_LAST = rules.timeOf(1930, 12);
  const SHADOW_NONPARTY_MONTHS = 2, SHADOW_EXTREMES = 0.03;
  const SHADOW_EXTREME_PARTIES = Object.freeze(['zln', 'kpp', 'minorities_bloc', 'jewish_rep', 'other_minorities_rep']);
  const SHADOW_NONPARTY = Object.freeze({pm: 'skrzynski', name: 'Aleksander Skrzyński'});
  // 2A: the rules of 1.40 pass to the path C — the preparations start when a coalition of the right governs, when the army is ready for a coup
  // (the pressure of the political crisis, 55), or at the latest in October 1927, with the coup about three months later, in January 1928,
  // before the election of February 1928. An agreement with Piłsudski or a very strong democracy with the government's hold on the army calls
  // them off, as in chapter I.
  const SHADOW_WARNING_LAST = rules.timeOf(1927, 10), SHADOW_COUP_LAST = rules.timeOf(1928, 1);
  const SHADOW_PRESSURE = 55;
  // 2A: chaotic governments — every fall of a cabinet on the path C strengthens Piłsudski (+5 to the pressure, P). 7A: after a settlement that
  // changed the cabinet no cabinet of the right is formed for six months (PolishGovernment.rightBarred).
  const SHADOW_FALL = 5, SHADOW_RIGHT_BAR = 6, SHADOW_DRIFT = 1;
  function shadowTrigger(S, now) {
    // Z — 2.01 (2A): after an election that decided nothing the preparations start only from the right in power or from the pressure, until
    // IX 1930, with no deadline: without them the chapter ends with Piłsudski still in the shadow.
    if (shadowThreat(S)) {
      if (S.chapter.status !== 'active' || now > SHADOW_LATE_TRIGGER_LAST) return null;
      if (rightCoalition(S)) return 'right_coalition';
      return S.coup.pressure >= SHADOW_PRESSURE ? 'pressure' : null;
    }
    if (!shadowPath(S) || S.chapter.status !== 'active' || typeof S.chapter_two.started_at !== 'number' || now >= SHADOW_COUP_LAST) return null;
    if (rightCoalition(S)) return 'right_coalition';
    if (S.coup.pressure >= SHADOW_PRESSURE) return 'pressure';
    if (now >= SHADOW_WARNING_LAST) return 'deadline';
    return null;
  }

  // An agreement with Piłsudski that takes effect at once: the inspectorate of the settlement (7A) or the military function of a mediation (3A).
  // It protects against a coup for six months and is reviewed as the agreements of chapter I.
  function shadowAgreement(Q, variant, via) {
    const S = Q.S, t = Q.time, id = 'agr-pilsudski-' + via + '-' + variant + '-t' + t;
    const before = pilsAgreement(S);
    if (before && before.status === 'active') {
      before.status = 'expired';
      before.ended_at = t;
      before.history.push({t: t, kind: 'superseded', by: id});
    }
    S.agreements[id] = {id: id, kind: 'pilsudski', parties: ['pps', 'pilsudski'], cabinet_id: S.cabinet ? S.cabinet.id : null, signed_at: t,
      status: 'active', variant: variant, force_ids: [OVERSIGHT_FORCE], obligations: [], execution_started_at: t, review_at: t + REVIEW_MONTHS,
      open_breach: false, loyalty_moved: 0, tension: 0, warning_issued: false, ultimatum: null, extensions_used: 0, responsibility: {pps: 0},
      response: null, relief_applied: true, via: via, history: [{t: t, kind: via}]};
    const agreement = S.agreements[id];
    agreement.loyalty_moved = shiftLoyalty(forceOf(S, OVERSIGHT_FORCE), 'loyalty_pils', CONCESSIONS[variant].loyalty_limit);
    S.actors.pilsudski.agreement_id = id;
    return agreement;
  }

  // Z — 1.80 (follow-up 4, decision D1 A of 12 XII 2026): the Sejm elects Piłsudski general inspector for seven years. It works as the agreement
  // with Piłsudski: the inspectorate, in force at once; the Sejm, not a minister, carries it out, so its reviews always extend it, and the
  // preparations of a coup stop. The relation, the currents and the unrest of the army are the effects of the card (polish_projects.js).
  function sejmInspector(Q) {
    const agreement = shadowAgreement(Q, 'inspectorate', 'sejm_inspector');
    agreement.executor = 'sejm';
    Q.S.actors.pilsudski.history.push({t: Q.time, kind: 'agreed', variant: agreement.variant, agreement_id: agreement.id, by: 'sejm'});
    return agreement;
  }

  // The start of the path C, after the page of the balance or of the opening: the first coup is kept in the record and the coup returns to its
  // dormant state; after a compromise the pressure starts again from half (K8) and the clauses of the settlement take effect (7A).
  function shadowStart(Q, record) {
    const S = Q.S, C = S.coup, now = Q.time;
    const compromise = record.variant === 'compromise';
    record.shadow = {first: compromise ? {attempt_id: C.attempt_id, outcome: C.outcome, settlement: C.settlement, stance: C.stance,
      contribution: C.pps_contribution, declared_at: C.attempt ? C.attempt.declared_at : null} : null, falls: [], ultimatum: null,
    no_right_until: null, end: null};
    if (!compromise) return record.shadow;
    C.pressure = round(C.pressure / 2, 4);
    C.log.push({t: now, kind: 'shadow_start', attempt_id: C.attempt_id, pressure: C.pressure});
    Object.assign(C, {phase: 'dormant', attempt_id: null, stance: null, commitments: [], round: 0, outcome: null, f9: null, settlement: null,
      pps_contribution: null, concessions_to_pps: [], effects_complete: false, countdown: null, attempt: null, next_attempt_available_at: now + 1});
    const settlement = record.shadow.first.settlement;
    if (settlement === 'coup.offer.inspectorate_law') shadowAgreement(Q, 'inspectorate', 'shadow_settlement');
    if (settlement === 'coup.offer.cabinet_change') record.shadow.no_right_until = now + SHADOW_RIGHT_BAR;
    return record.shadow;
  }

  // At each settlement on the path C, before the gates of the coup: the falls of the cabinets since the start push the pressure up.
  // The user's answer to 5: when the lists open, two months before the election of 1928, the followers of Piłsudski found the ZNR (P: its
  // share of the voters of the other parties is three quarters of that of BBWR, as it stands without the power of a cabinet).
  const SHADOW_CAMP = 0.75;
  function shadowSettle(Q, t) {
    const S = Q.S, record = S.chapter_two, sh = record.shadow, next = S.parliament.next_election;
    if (!sh || S.chapter.status !== 'active') return;
    for (const r of S.history.reasons) {
      if (r.kind !== 'cabinet_fell' || r.reason === 'coup_settlement' || r.reason === 'pils_premier' || r.t < record.started_at || sh.falls.indexOf(r.cabinet_id) >= 0) continue;
      sh.falls.push(r.cabinet_id);
      politics.applyImpulse(Q, 'shadow_fall:' + r.cabinet_id, SHADOW_FALL, 'cabinet_fall');
      if (sh.threat) shadowExtremes(Q, r.cabinet_id);
    }
    if (sh.threat) shadowNonparty(Q, t + 1);
    // Z — 1.58 (answer A to part 4): without a cabinet of the right the pressure still grows slowly, one point a month (P).
    if (!rightCoalition(S) && !(S.cabinet && S.cabinet.pm === 'pilsudski')) politics.applyImpulse(Q, 'shadow_drift:t' + t, SHADOW_DRIFT, 'shadow_drift');
    // Z — 1.65 (decision 6A): the founding of the ZNR has its own page (bbwrNoticeView) instead of a line of the news.
    if (!bbwrFounded(Q) && next && t + 1 >= next.time - 2) foundBBWR(Q, {name: 'ZNR', scale: SHADOW_CAMP});
  }

  // Z — 2.01 (2A): a fall of a cabinet while Piłsudski stays in the shadow wins the National Democrats, the communists and the parties of the
  // minorities voters: each gains 3% of its share in every cell, from the other parties (PolishElectorate.shiftResponsible with a gain; P).
  function shadowExtremes(Q, cabinetId) {
    const S = Q.S, electorate = globalThis.PolishElectorate;
    if (!electorate || !electorate.hasCells || !electorate.hasCells(S)) return null;
    const weights = {};
    for (const id of SHADOW_EXTREME_PARTIES) if (S.society.parties.indexOf(id) >= 0) weights[id] = 1;
    const out = electorate.shiftResponsible(S, weights, -SHADOW_EXTREMES);
    S.chapter_two.shadow.extremes = (S.chapter_two.shadow.extremes || []).concat([{t: Q.time, cabinet_id: cabinetId, gains: out}]);
    electorate.writeClassMirrors(Q);
    return out;
  }
  // Z — 2.01 (2A): a crisis of the cabinets that has lasted two months, with no formation waiting for PPS, ends with a non-party cabinet
  // appointed by the President, which PPS does not back.
  function shadowNonparty(Q, now) {
    const S = Q.S, crisis = S.cabinet_crisis, sh = S.chapter_two.shadow;
    if (!crisis || ['open', 'impasse'].indexOf(crisis.status) < 0 || now - crisis.opened_at < SHADOW_NONPARTY_MONTHS) return null;
    if (government.formationPending(Q) || dissolved(S) || Q.sejm_election_in_progress) return null;
    government.historicalCabinet(Q, {id: 'nonparty', pm: SHADOW_NONPARTY.pm, pm_name: SHADOW_NONPARTY.name, pps_mode: 'opposition', supporters: [],
      basis: 'president', end_reason: 'nonparty'});
    S.cabinet.nonparty = true;
    S.history.reasons.push({t: now, kind: 'cabinet_crisis_resolved', crisis_id: crisis.id, cabinet_id: S.cabinet.id, by: 'president_nonparty'});
    S.cabinet_crisis = null;
    sh.nonparty = (sh.nonparty || []).concat([{t: now, cabinet_id: S.cabinet.id}]);
    notice(S, now, 'After two months of crisis the President appoints a non-party cabinet headed by ' + SHADOW_NONPARTY.name + '; it governs without a majority in the Sejm.',
      'Po dwóch miesiącach kryzysu prezydent powołuje bezpartyjny rząd, na którego czele staje ' + SHADOW_NONPARTY.name + '; rządzi bez większości w Sejmie.');
    government.writeGovernmentMirrors(Q);
    return S.cabinet;
  }

  // The user's answer to 5: after the election of 1928 without a coup the path C ends. When the ZNR has the largest club, the President
  // entrusts the cabinet to Piłsudski and the game goes on on the path S, with a weaker camp and a stronger PPS; otherwise on the path L,
  // with Piłsudski free and out of power. Called by the scene of the result before the formation.
  function shadowAfterElection(Q) {
    const S = Q.S, record = S.chapter_two;
    if (!shadowPath(S) || S.chapter.status !== 'active' || !latestChapterTwoElection(Q)) return null;
    const camp = clubSeats(S, ['bbwr']);
    const largest = camp > 0 && (S.parliament.clubs || []).every(c => c.id === 'bbwr' || c.seats < camp);
    if (largest) return shadowPeaceful(Q, 'election');
    // Z — 2.01 (2A): an election that decided nothing — the right has no majority without PPS either.
    const threat = clubSeats(S, RIGHT_BLOC) < SEJM_MAJORITY;
    const C = S.coup;
    C.phase = 'dormant';
    C.countdown = null;
    shadowSwitch(Q, 'L', 'election');
    record.pilsudski = 'shadow';
    if (threat) {
      record.shadow.threat = true;
      record.shadow.threat_from = Q.time;
      C.pressure = round(C.pressure / 2, 4);
      C.log.push({t: Q.time, kind: 'shadow_threat', pressure: C.pressure});
    }
    const cabinet = S.cabinet;
    record.legal = {member: !!cabinet && cabinet.status !== 'ended' && cabinet.pps_mode === 'member', attacked_pm: null, attacked_cabinet_id: null,
      decisive: false, pps_side: null, crisis: false, election: true,
      president: Q.polish_presidency && Q.polish_presidency.current ? Q.polish_presidency.current.holder_name : null};
    // The parliamentary course goes on: no page of a crisis cabinet, and the formation after the election comes as usual.
    record.government_choice = 'election';
    record.switch.done = true;
    record.switch.done_at = Q.time;
    if (!threat) standDownArmy(Q, 'chapter_two:shadow_election');
    S.history.reasons.push({t: Q.time, kind: 'chapter_two', path: 'L', variant: record.variant, seeds: copy(record.seeds || {}), threat: threat});
    return record;
  }

  // ---- 1A: the path C turns into S or L. The record keeps its chapter; the cards of S and L count their moments from the switch, and the
  // pages of the entry follow (the balance of a coup, then the cabinet of the camp and the President on S, the crisis cabinet on L).
  // The user's answer to 5: when Piłsudski takes power without a coup his camp is weaker (−10 to its strength) and PPS has a better position
  // towards it (+15 to its leverage; P).
  const SHADOW_SETBACK = 10, SHADOW_LEVERAGE = 15;
  const ppsHoldsCabinet = S => !!S.cabinet && S.cabinet.status === 'active' && (S.cabinet.pps_mode === 'member' || S.cabinet.pps_mode === 'external_support');
  function shadowSwitch(Q, path, via) {
    const S = Q.S, record = S.chapter_two, now = Q.time;
    record.shadow.end = {path: path, via: via, t: now};
    record.path = path;
    record.variant = 'shadow_' + via;
    record.switch = {via: via, t: now, done: false, done_at: null};
    record.path_started_at = now;
    record.government_choice = null;
    record.bilans_seen = via !== 'coup';
    // An agreement with Piłsudski out of power has no object any more.
    const agreement = pilsAgreement(S);
    if (agreement && agreement.status === 'active') {
      agreement.status = 'expired';
      agreement.ended_at = now;
      agreement.history.push({t: now, kind: 'shadow_switch'});
    }
    S.history.reasons.push({t: now, kind: 'shadow_switch', path: path, via: via});
    return record;
  }
  // Piłsudski in power without a coup: the cabinet steps down and the President entrusts it to Kazimierz Bartel, with Piłsudski as Minister
  // of Military Affairs (as on the path S); the President stays.
  function shadowPeaceful(Q, via) {
    const S = Q.S, C = S.coup, record = S.chapter_two;
    C.phase = 'dormant';
    C.countdown = null;
    C.log.push({t: Q.time, kind: 'preparations_called_off', reason: 'shadow_' + via, next_attempt_available_at: null});
    record.outgoing_premier = Q.chancellor || null;
    record.outgoing_president = null;
    shadowSwitch(Q, 'S', via);
    standDownArmy(Q, 'chapter_two:shadow_' + via);
    record.peaceful = true;
    record.setback = (record.setback || 0) + SHADOW_SETBACK;
    const head = Q.polish_presidency && Q.polish_presidency.current;
    record.president = {nominee: null, final: null, winner: head ? head.holder_id : null, side: 'kept', roll: null, t: Q.time, kept: true};
    // After the election the President entrusts the cabinet to Piłsudski himself, as the leader of the largest club (the user's answer to 5).
    const premier = via === 'election' ? {id: 'pilsudski', pm: 'pilsudski', pm_name: 'Józef Piłsudski'} : {id: 'bartel', pm: 'bartel', pm_name: 'Kazimierz Bartel'};
    government.historicalCabinet(Q, {id: premier.id, pm: premier.pm, pm_name: premier.pm_name, pps_mode: 'opposition', supporters: bbwrFounded(Q) ? ['bbwr'] : [],
      basis: 'president', end_reason: 'shadow_' + via});
    S.cabinet.sanacja = true;
    government.writeGovernmentMirrors(Q);
    return record;
  }
  // The second coup decided (4A): a victory of Piłsudski leads to S, a defeat to L with Piłsudski under arrest; the points of the
  // characteristics for the part PPS took (K9A) are counted again for this coup.
  function shadowAfterCoup(Q) {
    const S = Q.S, C = S.coup, record = S.chapter_two;
    const path = C.outcome === 'pils_victory' ? 'S' : 'L';
    shadowSwitch(Q, path, 'coup');
    record.coup_id = C.attempt_id;
    // Z — 1.58: the cabinet of Bartel after a second coup is the camp's cabinet, as after the first (chapterTwoStart); without the mark
    // the formation after the election of 1928 replaced it with a cabinet of the Sejm and the events of the camp did not come.
    if (path === 'S') {
      afterPilsVictory(Q, record);
      if (S.cabinet) S.cabinet.sanacja = true;
    } else {
      record.pilsudski = 'house_arrest';
      // Z — 2.01 (2A): a second coup defeated after the election of 1928 leaves the cabinet of the Sejm in office, without a crisis cabinet.
      const after = !!latestChapterTwoElection(Q);
      afterLegalVictory(Q, record, after);
      if (after) record.government_choice = 'election';
    }
    standDownArmy(Q, 'chapter_two:' + path);
    record.first_seeds = record.seeds;
    record.seeds = coupSeeds(Q);
    S.history.reasons.push({t: Q.time, kind: 'chapter_two', path: path, variant: record.variant, seeds: copy(record.seeds)});
    return record;
  }
  // One sentence of the balance of chapter II on how the path C ended (empty for a game that started on S or L).
  function shadowSummary(S) {
    const end = S.chapter_two && S.chapter_two.shadow && S.chapter_two.shadow.end;
    if (!end) return '';
    const year = rules.yearOf(end.t);
    if (end.via === 'ultimatum') return L('In ' + year + ' Piłsudski took power without fighting, after his ultimatum.', 'W ' + year + ' roku Piłsudski przejął władzę bez walki, po swoim ultimatum.');
    if (end.via === 'coup') return end.path === 'S' ? L('In ' + year + ' Piłsudski tried a second coup and won.', 'W ' + year + ' roku Piłsudski spróbował drugiego zamachu i zwyciężył.') :
      L('In ' + year + ' Piłsudski tried a second coup and was defeated.', 'W ' + year + ' roku Piłsudski spróbował drugiego zamachu i przegrał.');
    // Z — 2.01 (2A): Piłsudski stayed in the shadow after an election that decided nothing and did not try a second coup.
    if (end.path === 'L' && S.chapter_two.shadow.threat) return L('After the election of ' + year + ' Piłsudski stayed in the shadow, but did not try a second coup. The cabinets changed often, and the National Democrats, the communists and the parties of the minorities grew stronger.',
      'Po wyborach ' + year + ' roku Piłsudski pozostał w cieniu, ale nie spróbował drugiego zamachu. Rządy zmieniały się często, a endecja, komuniści i partie mniejszości rosły w siłę.');
    return end.path === 'S' ? L('After the election of ' + year + ' Piłsudski took over the cabinet as the leader of the largest club.', 'Po wyborach ' + year + ' roku Piłsudski objął rząd jako przywódca największego klubu.') :
      L('The election of ' + year + ' ended the years of Piłsudski in the shadow: his list did not win the largest club.', 'Wybory ' + year + ' roku zakończyły lata Piłsudskiego w cieniu: jego lista nie zdobyła największego klubu.');
  }

  // The next page of the entry after a switch, or null (read-only: chapterTwoNext marks the switch done).
  function shadowEntryPage(Q) {
    const S = Q.S, record = S.chapter_two, sw = record && record.switch;
    if (!sw || sw.done || rules.chapterNumber(S) !== 2 || S.chapter.status !== 'active') return null;
    if (sw.via === 'coup' && !record.bilans_seen) return 'bilans';
    if (record.path === 'S') {
      if (!record.government_choice) return 'government';
      if (!record.president || !record.president.winner) return 'president';
    }
    if (record.path === 'L' && !record.government_choice) return 'legal';
    return null;
  }

  // ---- The event „Ultimatum Piłsudskiego” (3A): at the start of the preparations, in the place of the warning of chapter I. To give way
  // hands power to Piłsudski without fighting when PPS sits in the cabinet or backs it; without that the cabinet refuses and only the relation
  // improves. To reject brings the parties of the Sejm closer. To mediate (1 resource) may bring a new settlement — the military function,
  // the preparations called off for half a year — more easily for a parliamentary and credible party (P).
  const ULTIMATUM_EFFECTS = Object.freeze({
    yield: Object.freeze({relation: 6, factions: {pilsudczycy: -5, centrum: 4, lewica: 4}, legal: -2}),
    reject: Object.freeze({relation: -6, factions: {pilsudczycy: 6, centrum: -2, lewica: -2}, legal: 3}),
    mediate: Object.freeze({relation: 2, factions: {centrum: -2}}),
  });
  const ULTIMATUM_COST = 1;
  const MEDIATION = Object.freeze({base: 0.30, parliamentarism: 0.20, credibility: 0.15, credible: 60});
  function ultimatumDue(Q) {
    const S = Q.S;
    if (!ready(Q) || !shadowLiveRule(Q) || S.chapter.status !== 'active' || !S.chapter_two.shadow) return false;
    const key = S.politics.due && S.politics.due.polish_event_shadow_ultimatum;
    return !!key && S.coup.phase === 'political_crisis' && S.chapter_two.shadow.ultimatum_seen !== key;
  }
  function mediationChance(Q) {
    const S = Q.S;
    return round(MEDIATION.base + (rules.profileActive(S, 'parliamentarism') ? MEDIATION.parliamentarism : 0) +
      (S.actors.pps.credibility >= MEDIATION.credible ? MEDIATION.credibility : 0), 4);
  }
  function ultimatumStatus(Q, choice) {
    if (!ULTIMATUM_EFFECTS[choice]) return no(L('Unknown choice.', 'Nieznany wybór.'));
    if (!ultimatumDue(Q)) return no('');
    if (choice === 'mediate' && Q.S.party_orgs.cash + 1e-9 < ULTIMATUM_COST) return no(L('PPS lacks the money for the talks.', 'PPS nie ma pieniędzy na rozmowy.'));
    return OK;
  }
  function ultimatumView(Q) {
    const S = Q.S, holds = ppsHoldsCabinet(S), premier = S.cabinet && S.cabinet.status === 'active' ? Q.chancellor : null;
    // Z — 1.60 (audit of chapter II): the demand and the threat in one sentence, so that the card keeps two sentences on top.
    Q.pl_c2_u_intro = (premier ? L('Piłsudski demands that the cabinet of ' + premier + ' step down and that the President entrust power to a premier he names',
      'Piłsudski żąda, żeby rząd, na którego czele stoi ' + premier + ', ustąpił, a prezydent powierzył władzę premierowi, którego on wskaże') :
      L('Piłsudski demands that the President entrust power to a premier he names', 'Piłsudski żąda, żeby prezydent powierzył władzę premierowi, którego on wskaże')) +
      // Z — 1.95 (the user's note „Dziwne zdanie” of 14 XII 2026): what follows a refusal, in a sentence of its own.
      L('. If the President refuses, the officers loyal to the Marshal may try to seize power by force within a few months.',
        '. Jeśli prezydent odmówi, wierni Marszałkowi oficerowie mogą w ciągu kilku miesięcy spróbować przejąć władzę siłą.');
    Q.pl_c2_u_hold = holds ? L('The cabinet depends on our votes, so our answer can decide the matter.', 'Rząd zależy od naszych głosów, więc nasza odpowiedź może przesądzić sprawę.') :
      L('The cabinet does not depend on our votes and will refuse whatever we say.', 'Rząd nie zależy od naszych głosów i odrzuci żądanie bez względu na nasze zdanie.');
    Q.pl_c2_u_yield = holds ? L('The cabinet will step down, and Piłsudski will take power without fighting.', 'Rząd ustąpi, a Piłsudski obejmie władzę bez walk.') :
      L('The cabinet will refuse anyway, but Piłsudski will remember our support (+6).', 'Rząd i tak odmówi, ale Piłsudski zapamięta nasze poparcie (+6).');
    Q.pl_c2_u_mediate_why = ultimatumStatus(Q, 'mediate').reason;
    return S.chapter_two.shadow;
  }
  function ultimatumChoose(Q, choice) {
    const status = ultimatumStatus(Q, choice);
    if (!status.available) throw new Error('ultimatumChoose: ' + choice + ': ' + status.reason);
    const S = Q.S, C = S.coup, record = S.chapter_two, sh = record.shadow, spec = ULTIMATUM_EFFECTS[choice], cause = 'chapter_two:ultimatum:' + choice;
    const key = S.politics.due.polish_event_shadow_ultimatum;
    sh.ultimatum_seen = key;
    const entry = {t: Q.time, key: key, choice: choice, held: ppsHoldsCabinet(S), outcome: null, chance: null, roll: null};
    sh.ultimatums = (sh.ultimatums || []).concat([entry]);
    react(Q, {relation: spec.relation, factions: spec.factions}, cause);
    if (spec.legal) relateClubs(Q, legalClubs(S), spec.legal, cause);
    if (choice === 'yield' && entry.held) {
      entry.outcome = 'power';
      shadowPeaceful(Q, 'ultimatum');
    } else if (choice === 'mediate') {
      S.party_orgs.cash = Math.max(0, S.party_orgs.cash - ULTIMATUM_COST);
      entry.chance = mediationChance(Q);
      entry.roll = rules.roll(S, 'shadow_mediation:' + key);
      if (entry.roll < entry.chance) {
        entry.outcome = 'settlement';
        shadowAgreement(Q, 'military_function', 'shadow_mediation');
        C.phase = 'dormant';
        C.countdown = null;
        C.next_attempt_available_at = Q.time + 1 + COUP_GATES.cooldown;
        C.log.push({t: Q.time, kind: 'preparations_called_off', reason: 'mediation', next_attempt_available_at: C.next_attempt_available_at});
        government.changeCredibility(Q, cause, 2, 'chapter_two');
      } else entry.outcome = 'failed';
    } else entry.outcome = choice === 'yield' ? 'refused' : 'rejected';
    S.history.reasons.push({t: Q.time, kind: 'shadow_ultimatum', choice: choice, outcome: entry.outcome});
    Q.pl_c2_u_result = ({
      power: L('The cabinet has stepped down before the ultimatum, and Piłsudski takes power without fighting.', 'Rząd ustąpił przed ultimatum, a Piłsudski obejmuje władzę bez walk.'),
      refused: L('We backed the demands of Piłsudski, but the cabinet rejected them. The preparations for a coup go on.', 'Poparliśmy żądania Piłsudskiego, ale rząd je odrzucił. Przygotowania do zamachu trwają.'),
      rejected: L('We rejected the ultimatum together with the defenders of the Sejm. The preparations for a coup go on.', 'Odrzuciliśmy ultimatum razem z obrońcami Sejmu. Przygotowania do zamachu trwają.'),
      settlement: L('After talks with both sides Piłsudski accepted a military function under civilian control, and his officers have put off their preparations.',
        'Po rozmowach z obiema stronami Piłsudski przyjął funkcję wojskową pod kontrolą cywilną, a jego oficerowie odłożyli przygotowania.'),
      failed: L('Our mediation brought no settlement. The preparations for a coup go on.', 'Nasze pośrednictwo nie przyniosło ugody. Przygotowania do zamachu trwają.'),
    })[entry.outcome];
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    return entry;
  }

  // The sequence F3–F11 is due from the declaration until the chapter ends with its report (19.1). Z — 1.47: the coup closes chapter I
  // again; only a game of 1.40–1.46 whose chapter ended at the outbreak still plays it after the balance.
  function coupDue(Q) {
    const S = Q.S;
    if (!ready(Q)) return false;
    const C = S.coup;
    if (C.attempt_id === null || C.phase === 'dormant' || C.phase === 'political_crisis') return false;
    // Z — 1.50: in chapter II the coup of chapter I is over; only a new attempt (the path C, 1.55) would be due.
    if (rules.chapterNumber(S) !== 1) return C.phase !== 'resolved';
    if (S.chapter.status !== 'ended') return true;
    const point = S.chapter.report && S.chapter.report.state ? S.chapter.report.state.turning_point : null;
    return S.chapter.reason === 'coup' && S.chapter.trigger_id === C.attempt_id && !!point && point.type === 'coup' && !point.outcome && !C.effects_complete;
  }

  // F3 → F4: the attempt is announced; the stance of PPS comes next.
  function coupBegin(Q) {
    const C = Q.S.coup;
    if (C.phase === 'attempt_declared') C.phase = 'pps_stance';
    return C.phase;
  }

  // 16.8.7 (P): the reactions of the factions to the stance of F4, once at its confirmation.
  function stanceReactions(S, stance) {
    const line = S.actors.pps.strategy.pils_influence;
    if (stance === 'support_pils') {
      const centrum = line === 'oppose_military_interference' ? 12 : (line === 'support' || line === 'conditional' ? 3 : 8);
      return [{faction: 'centrum', dissent: centrum}, {faction: 'lewica', dissent: 8}, {faction: 'pilsudczycy', dissent: -5}];
    }
    if (stance === 'defend_legal') return [{faction: 'pilsudczycy', dissent: line === 'support' ? 12 : 8}, {faction: 'centrum', dissent: -3}];
    return [{faction: 'pilsudczycy', dissent: 3}];
  }

  // The preview of F4: the reactions and the factions whose dissent would reach 60 (a split without E3 in F10+F11).
  function stancePreview(S, stance) {
    const reactions = stanceReactions(S, stance);
    const risk = reactions.filter(r => r.dissent > 0 && S.actors.pps.factions[r.faction].dissent + r.dissent >= 60).map(r => r.faction);
    return {reactions: reactions, split_risk: risk};
  }

  function coupStanceStatus(Q, stance) {
    const S = Q.S;
    if (!STANCE_SIDE[stance]) return no(L('Unknown stance.', 'Nieznane stanowisko.'));
    if (!coupDue(Q) || S.coup.phase !== 'pps_stance') return no('');
    return OK;
  }

  function coupStance(Q, stance) {
    const status = coupStanceStatus(Q, stance);
    if (!status.available) throw new Error('coupStance: ' + stance + ': ' + status.reason);
    const S = Q.S, C = S.coup, A = C.attempt;
    party.syncMirrors(Q);
    const reactions = stanceReactions(S, stance);
    const before = {};
    for (const r of reactions) before[r.faction] = S.actors.pps.factions[r.faction].dissent;
    government.factionReactions(Q, reactions, {id: 'coup_f4:' + C.attempt_id, kind: 'coup_stance', reverse: null});
    const after = {};
    for (const r of reactions) after[r.faction] = S.actors.pps.factions[r.faction].dissent;
    C.stance = stance;
    A.stance = stance;
    A.factions = {reactions: reactions, before: before, after: after,
      split: reactions.filter(r => r.dissent > 0 && after[r.faction] >= 60 && after[r.faction] > before[r.faction]).map(r => r.faction)};
    S.history.actions.push({t: Q.time, action_id: 'coup.stance.' + stance, attempt_id: C.attempt_id, cost_t: 0});
    C.phase = 'organization_commitment';
    party.writeMirrors(Q);
    return A;
  }

  // 16.8.2: the people of the Milicja not committed to another matter (13.4: one matter before AS, three with AS).
  function militiaPeopleFree(S) {
    const m = S.militia;
    if (m.banned || !(m.strength > 0)) return 0;
    const committed = unions.records(S, ['active', 'settlement_pending']).filter(r => r.protection).reduce((n, r) => n + (r.protection.people || 0), 0);
    return Math.max(0, m.strength - committed);
  }

  // 16.8.2: the compliance of 10.3 for the line of F4 (P: support of Piłsudski reads the opposite of the alignment
  // with the legal institutions) — since Z — 0.89 for the railway workers only; AS adds 0.15 (13.4, M15) to a stage 2.
  function coupCompliance(S, alignment, stance, dissent, stage) {
    const toward = stance === 'support_pils' ? 100 - alignment : alignment;
    const c = party.compliance(toward, party.cohesion(S), dissent);
    return stage === 2 ? Math.min(1, c + 0.15) : c;
  }

  // Z — 0.89 (decision 2A of 24 X 2026): every free member answers the call; the force is that of 13.3 (×1.2 as AS).
  function militiaCall(S, stance) {
    const m = S.militia, available = militiaPeopleFree(S);
    const force = party.militiaForce(S, {committed: m.strength - available}).force;
    return {available: available, compliance: 1, executing: available, force: round(force, 6), stage: m.stage};
  }

  // 16.8.2: the railway call — the base share in every round; the plan is fixed at F5. Z — 0.86 (decision 9 of 24 X 2026): a
  // political strike of one month costs nothing; the reach, readiness and compliance of the railway workers decide it.
  function railCall(S, stance) {
    const rail = S.unions.rail;
    const compliance = coupCompliance(S, rail.alignment.legal_institutions, stance, rail.dissent, 1);
    const base = rail.reach * rail.readiness * (1 - (rail.fatigue || 0) / 100) / 100 * compliance;
    const byRound = [0, 1, 2, 3].map(() => round(base, 6));
    return {base: round(base, 6), compliance: round(compliance, 6), by_round: byRound, readiness: rail.readiness};
  }

  function coupCommitStatus(Q, commitment) {
    const S = Q.S, C = S.coup;
    if (COMMITMENTS.indexOf(commitment) < 0) return no(L('Unknown commitment.', 'Nieznane zaangażowanie.'));
    if (!coupDue(Q) || C.phase !== 'organization_commitment') return no('');
    // Z — 1.56 (the user's answer to 4): the second coup is a coup in the Sejm — PPS decides only its stance and the Milicja.
    if (rules.chapterNumber(S) === 2 && (commitment === 'rail' || commitment === 'both')) return no(L('In a coup in the Sejm the railway decides nothing.', 'W zamachu w Sejmie kolej niczego nie rozstrzyga.'));
    if (C.stance === 'mediate' && (commitment === 'rail' || commitment === 'both')) return no(L('A neutral PPS does not block transports for one side.', 'Neutralna PPS nie blokuje transportów jednej ze stron.'));
    if ((commitment === 'militia' || commitment === 'both') && militiaPeopleFree(S) <= 0) {
      return no(L('The Milicja has no free people: it is banned, empty or already assigned to another matter.', 'Milicja nie ma wolnych ludzi: jest objęta zakazem, pusta albo już przydzielona do innej sprawy.'));
    }
    return OK;
  }

  // 16.8.5: the offers the institutions can carry now.
  function feasibleOffers(Q) {
    const S = Q.S, head = Q.polish_presidency && Q.polish_presidency.current;
    const headOk = !!head && !!head.holder_id;
    const cabinetOk = !!S.cabinet && (S.cabinet.status === 'active' || S.cabinet.status === 'caretaker');
    return COUP_OFFERS.filter(o => headOk && (o.keeps_cabinet ? cabinetOk : true) && !(o.needs_sejm && S.parliament.dissolved_at)).map(o => o.id);
  }

  // F5: the commitment of the organisations; then the hidden draw and the one comparison, and the outcome at once (Z — 1.03).
  function coupCommit(Q, commitment) {
    const status = coupCommitStatus(Q, commitment);
    if (!status.available) throw new Error('coupCommit: ' + commitment + ': ' + status.reason);
    const S = Q.S, C = S.coup, A = C.attempt, t = Q.time;
    const stance = C.stance, side = STANCE_SIDE[stance];
    const useRail = commitment === 'rail' || commitment === 'both';
    const useMilitia = commitment === 'militia' || commitment === 'both';
    const militia = useMilitia ? militiaCall(S, stance) : null;
    if (useMilitia) rules.seedProfile(Q, 'militarism', 2, 'coup_militia');
    const rail = useRail ? railCall(S, stance) : null;
    C.commitments = COMMITMENTS.slice(1).filter(c => (c === 'rail' && useRail) || (c === 'militia' && useMilitia));
    A.commitment = commitment;
    A.organisations = {militia: militia, rail: rail, militia_task: useMilitia ? (side === 'neutral' ? 'protection' : 'confrontation') : null};
    if (militia && militia.executing > 0) {
      S.militia.assignments = (S.militia.assignments || []).filter(a => a.id !== 'coup:' + C.attempt_id)
        .concat([{id: 'coup:' + C.attempt_id, task: A.organisations.militia_task, people: militia.executing}]);
    }
    // The hidden draw: how many of the officers loyal to each side really move (recorded, never shown).
    const army = forceOf(S, ARMY), e = effectiveLoyalty(army, A.democracy), turnout = {};
    for (const s of ['pils', 'legal']) {
      const rollId = 'coup_' + C.attempt_id + ':' + s + ':turnout';
      const u = rules.roll(S, rollId);
      A.rolls[rollId] = u;
      turnout[s] = round(COUP_TURNOUT.low + COUP_TURNOUT.span * u, 6);
    }
    const head = Q.polish_presidency && Q.polish_presidency.current;
    const cabinetOk = !!S.cabinet && (S.cabinet.status === 'active' || S.cabinet.status === 'caretaker');
    const cfg = {strength: Math.max(0, army.base_strength_F - army.losses_F), readiness: readinessOf(army, t), command: army.command,
      loyalty: {pils: round(e.pils, 6), legal: round(e.legal, 6)}, turnout: turnout, stance: side,
      // Z — 1.07: militarism makes the Milicja count more in the coup (Z — 1.33: by its stage, +40% and then +60%). Z — 1.35: only
      // Akcja Socjalistyczna with 500 members counts in the fighting, and only a strong union of railway workers.
      // Z — 1.34 (the pair of militarism and strike action): when both the Milicja and the railwaymen are called, they act together as a
      // workers' guard and each counts a quarter more.
      militia_F: militia && side !== 'neutral' && militiaStrong(S) ? militia.force * rules.profileFactor(S, 'militarism') * workersGuard(S, militia, rail) : 0,
      rail_base: rail ? rail.base * workersGuard(S, militia, rail) : 0, rail_strong: !!rail && railStrong(S),
      // Z — 1.56 (4A): the second coup on the path C cannot end in a settlement — the stronger side wins.
      settlement: A.democracy >= COUP_SETTLEMENT_DEMOCRACY && rules.chapterNumber(S) === 1, offers: feasibleOffers(Q),
      sejm_defence: rules.chapterNumber(S) === 2 ? SEJM_DEFENCE : 1,
      objective: {pils: cabinetOk, legal: !!head && !!head.holder_id && cabinetOk}};
    A.cfg = cfg;
    A.resolution = resolveCoup(cfg);
    C.phase = 'execution_and_transport';
    S.history.actions.push({t: t, action_id: 'coup.commitment.' + commitment, attempt_id: C.attempt_id, cost_t: 0});
    finishCoup(Q);
    return A;
  }

  // 16.8.7: the conditions of PPS recorded before the attempt — the conditional line with its guarantees (10.7) or an
  // active agreement with the side it supports.
  function recordedConditions(S, stance) {
    if (stance === 'support_pils') {
      const a = pilsAgreement(S);
      if (a && a.status === 'active') return [{kind: 'agreement', agreement_id: a.id, terms: CONCESSIONS[a.variant] ? CONCESSIONS[a.variant].name : a.variant}];
      if (S.actors.pps.strategy.pils_influence === 'conditional') {
        return [{kind: 'line', line: 'conditional', terms: 'civilian control of the army and the responsibility of the government before the Sejm'}];
      }
      return [];
    }
    if (stance === 'defend_legal' && S.cabinet) {
      return (S.cabinet.agreement_ids || []).map(id => S.agreements[id]).filter(a => a && a.status === 'active' && a.parties.indexOf('pps') >= 0)
        .map(a => ({kind: 'agreement', agreement_id: a.id, terms: 'the obligations of the agreement ' + a.id}));
    }
    return [];
  }

  // F10+F11: the counterfactual contribution, the concessions, the reactions and splits, relations, institutions,
  // production, the costs and losses; once, recorded for the report (16.8.7). The chapter then ends (19.1).
  function finishCoup(Q) {
    const S = Q.S, C = S.coup, A = C.attempt, res = A.resolution, t = Q.time;
    if (C.effects_complete) return A;
    const side = res.stance;
    // The same rolls without the organisations of PPS: no Milicja, no delays, no F9 (the settlement is automatic).
    const without = resolveCoup(Object.assign({}, A.cfg, {no_pps: true}));
    A.counterfactual = {outcome: without.outcome, offer: without.offer};
    C.pps_contribution = contributionOf(res, without);
    const organisations = A.organisations || {};
    const executed = !!((organisations.militia && organisations.militia.executing > 0 && side !== 'neutral') ||
      (organisations.rail && organisations.rail.base > 0 && res.fighting));
    const conditions = side === 'pils' || side === 'legal' ? recordedConditions(S, C.stance) : [];
    const won = res.outcome === side + '_victory';
    if (won && executed && conditions.length && C.pps_contribution === 'decisive') {
      C.concessions_to_pps = conditions.map(c => Object.assign({}, c, {status: 'accepted'}));
      A.continuation_requirements.push('concessions_to_pps: the winner owes the recorded conditions of PPS');
    } else {
      C.concessions_to_pps = [];
      A.conditions_not_accepted = conditions;
    }
    const effects = {factions: A.factions, splits: [], relations: [], institutions: null, production: null, rail_fund_used: 0,
      militia_lost: 0, forces: []};
    // Splits without E3 (M16): 40% of a faction whose dissent after F4 reached 60, without advisers.
    // Z — 1.90: through the same split as the card of the faction, at most twice, the first founding the party of the faction.
    for (const faction of (A.factions && A.factions.split) || []) {
      const manifest = party.factionSplit(Q, faction, 'coup_split', C.attempt_id, null);
      if (!manifest) continue;
      effects.splits.push({faction: faction, manifest_id: manifest.id, removed_share: manifest.removed_share, mps: manifest.mps,
        party: party.splinterPartyName(faction), second: manifest.splinter_split >= 2});
    }
    // Relations: with Piłsudski +4 for support and +4 more for an executed share; defence −4 and −4; the parties of the
    // attacked cabinet the opposite; neutrality none. Z — 1.50 (the user's addition to Q5A of 29 XI 2026): standing by Piłsudski in the
    // coup wins him over much more — +12, and +8 more for an executed share; the rest stays.
    if (side === 'pils' || side === 'legal') {
      const sign = side === 'pils' ? 1 : -1, amount = side === 'pils' ? 12 + (executed ? 8 : 0) : 4 + (executed ? 4 : 0);
      government.changeRelation(Q, 'pilsudski', sign * amount, 'coup:' + C.attempt_id);
      effects.relations.push({actor: 'pilsudski', delta: sign * amount});
      const partners = 4 + (executed ? 4 : 0);
      for (const id of ((S.cabinet && S.cabinet.partner_ids) || []).filter(p => p !== 'pps' && S.actors.relations[p] !== undefined)) {
        government.changeRelation(Q, id, -sign * partners, 'coup:' + C.attempt_id);
        effects.relations.push({actor: id, delta: -sign * partners});
      }
    }
    // Institutions by the weights of 15.2, once: violence +10, democracy −2 for the attempt, −2 more for a victory of
    // Piłsudski or a prolonged conflict, +1 when the legal cabinet survived.
    const keeps = res.outcome === 'legal_victory' || (res.outcome === 'constitutional_compromise' && res.offer !== 'coup.offer.cabinet_change');
    const dDemocracy = -2 + (res.outcome === 'pils_victory' || res.outcome === 'prolonged_conflict' ? -2 : 0) + (keeps ? 1 : 0) + (res.long ? -1 : 0);
    const P = S.politics;
    P.democracy = clip(P.democracy + dDemocracy, 0, 100);
    P.violence = clip(P.violence + VIOLENCE_SERIOUS, 0, 100);
    effects.institutions = {violence: VIOLENCE_SERIOUS, democracy: dDemocracy, legal_cabinet_survived: keeps};
    // Z — 1.03: the days of fighting (2, or 4 when the conflict drags on), the losses of the army and of the Milicja.
    const fought = res.fought;
    const opp = side === 'pils' ? 'legal' : 'pils';
    if (organisations.militia && organisations.militia.executing > 0 && res.fighting && side !== 'neutral') {
      const share = res.F[opp] / Math.max(1, res.F.pils + res.F.legal);
      const lost = Math.min(organisations.militia.executing, Math.round(organisations.militia.executing * 0.08 * fought * share));
      S.militia.strength = Math.max(0, S.militia.strength - lost);
      effects.militia_lost = lost;
    }
    const army = forceOf(S, ARMY), loss = round(0.02 * fought * (res.F.pils + res.F.legal), 6);
    army.losses_F = round((army.losses_F || 0) + loss, 6);
    army.committed_side = res.outcome === 'pils_victory' ? 'pils' : res.outcome === 'legal_victory' ? 'legal' : 'neutral';
    effects.forces.push({id: ARMY, loss: loss, pils: res.F.pils, legal: res.F.legal});
    // Production (16.6): one change after the fighting, −min(8, 0.5 × days + 0.02 × disruption) %.
    const disruption = organisations.rail && res.fighting ? organisations.rail.base * unions.SECTOR_IMPORTANCE.rail / 100 : 0;
    const drop = Math.min(8, 0.5 * fought + 0.02 * disruption);
    if (S.economy) S.economy.output = round(S.economy.output * (1 - drop / 100), 6);
    effects.production = {percent: round(-drop, 6), fighting_rounds: fought, mean_disruption: round(disruption, 6)};
    // The executed settlement (16.8.5).
    if (res.outcome === 'constitutional_compromise') settlementExecuted(Q, res.offer, A);
    if (res.outcome === 'prolonged_conflict') A.continuation_requirements.push('prolonged_conflict');
    if (res.long) A.continuation_requirements.push('long_fighting: weeks of fighting, greater destruction and more victims');
    if (S.militia.assignments) S.militia.assignments = S.militia.assignments.filter(a => a.id !== 'coup:' + C.attempt_id);
    A.effects = effects;
    C.outcome = res.outcome;
    C.round = fought;
    C.settlement = res.offer;
    C.phase = 'resolved';
    C.effects_complete = true;
    C.log.push({t: t, kind: 'resolved', attempt_id: C.attempt_id, outcome: res.outcome, round: fought});
    // Z — 1.56 (4A): the second coup decides the path C — S after a victory of Piłsudski, L after his defeat.
    if (shadowLiveRule(Q)) shadowAfterCoup(Q);
    party.writeMirrors(Q);
    return A;
  }

  // 16.8.5: what a settlement does at once. The military function names the synthetic post under civilian control
  // (the one agreement of 16.7, executed at the settlement); the inspectorate is a statutory obligation of the
  // continuation; the change of cabinet dismisses the attacked cabinet, and the formation belongs to the continuation.
  function settlementExecuted(Q, offerId, A) {
    const S = Q.S, t = Q.time;
    if (offerId === 'coup.offer.military_function') {
      const id = 'agr-pilsudski-coup-' + S.coup.attempt_id;
      S.agreements[id] = {id: id, kind: 'pilsudski', parties: ['pps', 'pilsudski'], cabinet_id: S.cabinet ? S.cabinet.id : null, signed_at: t,
        status: 'active', variant: 'military_function', force_ids: [OVERSIGHT_FORCE], obligations: [], execution_started_at: t,
        review_at: t + REVIEW_MONTHS, open_breach: false, loyalty_moved: 0, tension: 0, warning_issued: false, ultimatum: null, extensions_used: 0,
        responsibility: {pps: 0}, response: null, relief_applied: true, via: 'coup_settlement', history: [{t: t, kind: 'coup_settlement'}]};
      const agreement = S.agreements[id];
      agreement.loyalty_moved = shiftLoyalty(forceOf(S, OVERSIGHT_FORCE), 'loyalty_pils', CONCESSIONS.military_function.loyalty_limit);
      S.actors.pilsudski.agreement_id = id;
      A.agreement_id = id;
    } else if (offerId === 'coup.offer.inspectorate_law') {
      A.continuation_requirements.push('inspectorate_law: the law on the competences of an independent inspectorate, due by ' +
        dateOf(t + REVIEW_MONTHS) + ' (P)');
    } else if (offerId === 'coup.offer.cabinet_change') {
      if (S.cabinet && S.cabinet.status === 'active') government.cabinetFalls(Q, 'coup_settlement');
      // Z — 1.93 (decision 2B of 13 XII 2026; alternate history): one of the generals of Piłsudski takes Military Affairs in the compromise
      // cabinet, under the oversight of the Sejm, and the Marshal himself holds no office; the army leans towards him as after the military
      // function (+0.03), and PPS no longer takes Military Affairs.
      S.actors.pilsudski.camp_post = {t: t, via: 'coup_settlement', portfolio: 'reichswehr'};
      A.camp_loyalty_moved = shiftLoyalty(forceOf(S, OVERSIGHT_FORCE), 'loyalty_pils', CONCESSIONS.military_function.loyalty_limit);
      A.continuation_requirements.push('cabinet_formation: a prime minister accepted by the camp of Piłsudski, appointed by the procedure of 8.8');
    }
    A.continuation_requirements.push('settlement_clauses: the troops return to their garrisons; amnesty and no repression of the participants; ' +
      'the Sejm and the calendar of elections are kept' + (A.resolution.f9 ? '; the mobilisation of PPS ends' : ''));
  }

  // The display of F3–F11: what PPS can know before the sides are drawn (16.8.1), then the recorded course.
  // Stage 8: the name opens the sentence of the F10 screen, so it starts with a capital letter.
  const OUTCOME_NAMES = Object.freeze({pils_victory: 'Piłsudski wins', legal_victory: 'The legal government prevails',
    constitutional_compromise: 'A constitutional compromise', prolonged_conflict: 'A prolonged conflict without a winner'});
  const OFFER_NAMES = Object.freeze({'coup.offer.military_function': 'a military function for Piłsudski under civilian control; the cabinet stays',
    'coup.offer.inspectorate_law': 'an independent inspectorate by a law; the cabinet stays',
    'coup.offer.cabinet_change': 'the dismissal of the attacked cabinet and a compromise cabinet with a general of Piłsudski at Military Affairs'});
  const FORCE_NAMES = Object.freeze({army: 'the army', capital_legal: 'the capital garrison loyal to the government', capital_pils: 'the capital units close to Piłsudski',
    near_reserve: 'the near reserve', remote_reserve: 'the remote reserve (by rail)'});
  const FORCE_NAMES_PL = Object.freeze({army: 'wojsko', capital_legal: 'stołeczny garnizon wierny rządowi', capital_pils: 'oddziały stołeczne bliskie Piłsudskiemu',
    near_reserve: 'bliski odwód', remote_reserve: 'daleki odwód (koleją)'});
  const forceName = id => L(FORCE_NAMES[id], FORCE_NAMES_PL[id]);
  const OUTCOME_NAMES_PL = Object.freeze({pils_victory: 'Piłsudski zwycięża', legal_victory: 'Legalny rząd utrzymuje się',
    constitutional_compromise: 'Kompromis konstytucyjny', prolonged_conflict: 'Przewlekły konflikt bez zwycięzcy'});
  const OFFER_NAMES_PL = Object.freeze({'coup.offer.military_function': 'funkcja wojskowa dla Piłsudskiego pod kontrolą cywilną; gabinet zostaje',
    'coup.offer.inspectorate_law': 'niezależny inspektorat na mocy ustawy; gabinet zostaje',
    'coup.offer.cabinet_change': 'dymisja zaatakowanego gabinetu i rząd kompromisowy z generałem Piłsudskiego w Ministerstwie Spraw Wojskowych'});
  const CONTRIBUTION_PL = Object.freeze({decisive: 'rozstrzygający', adverse: 'niekorzystny', accelerating: 'przyspieszający', none: 'żaden'});
  const FACTION_SHORT_PL = Object.freeze({centrum: 'Centrum', lewica: 'Lewica', pilsudczycy: 'Piłsudczycy'});
  // The faction reactions of a coup stance for its description: the change in words, its size in parentheses (Z — 0.53).
  const FACTION_SHORT_EN = Object.freeze({centrum: 'Centrum', lewica: 'Lewica', pilsudczycy: 'Piłsudczycy'});
  const FACTION_GENITIVE_PL = Object.freeze({centrum: 'Centrum', lewica: 'Lewicy', pilsudczycy: 'Piłsudczyków'});
  const reactionText = r => {
    const size = r.dissent > 0 ? ' (+' + r.dissent + ')' : r.dissent < 0 ? ' (−' + Math.abs(r.dissent) + ')' : '';
    return PL() ? 'niezadowolenie ' + (FACTION_GENITIVE_PL[r.faction] || r.faction) + (r.dissent > 0 ? ' wzrasta' : r.dissent < 0 ? ' spada' : ' się nie zmienia') + size
      : (FACTION_SHORT_EN[r.faction] || r.faction) + ' dissent ' + (r.dissent > 0 ? 'rises' : r.dissent < 0 ? 'falls' : 'stays') + size;
  };
  const SIDES_PL = Object.freeze({legal: 'po stronie rządu', pils: 'po stronie Piłsudskiego', neutral: 'neutralne'});
  const TASKS_PL = Object.freeze({protection: 'ochrona', confrontation: 'konfrontacja'});
  const people = n => n + ' ' + rules.plural(n, 'osoba', 'osoby', 'osób');
  const STORED_PL = Object.freeze({
    'The competences of an independent inspectorate of the army': 'Kompetencje niezależnego inspektoratu wojska',
    'only a military function under civilian control': 'tylko funkcja wojskowa pod kontrolą cywilną',
    'an agreement with Piłsudski already exists': 'porozumienie z Piłsudskim już istnieje',
    'civilian control of the army and the responsibility of the government before the Sejm': 'cywilna kontrola nad wojskiem i odpowiedzialność rządu przed Sejmem',
    'prolonged_conflict': 'konflikt się przeciąga',
    'concessions_to_pps: the winner owes the recorded conditions of PPS': 'zwycięzca jest winien PPS uzgodnione warunki',
    'cabinet_formation: a prime minister accepted by the camp of Piłsudski, appointed by the procedure of 8.8':
      'nowym premierem zostanie ktoś akceptowany przez sanację',
  });
  rules.registerStoredText(text => {
    if (STORED_PL[text]) return STORED_PL[text];
    const concession = Object.keys(CONCESSIONS).filter(id => CONCESSIONS[id].name === text)[0];
    if (concession) return CONCESSION_NAMES_PL[concession];
    let m = /^Piłsudski’s relation is below (\d+)$/.exec(text);
    if (m) return 'zbyt chłodne stosunki z Piłsudskim';
    m = /^Piłsudski does not accept the compromise \(score ([\d.]+)\)$/.exec(text);
    if (m) return 'Piłsudski nie przyjmuje kompromisu';
    m = /^the obligations of the agreement (.+)$/.exec(text);
    if (m) return 'zobowiązania porozumienia ' + m[1];
    m = /^inspectorate_law: the law on the competences of an independent inspectorate, due by (\d+)\/(\d+) \(P\)$/.exec(text);
    if (m) return 'ustawa o kompetencjach niezależnego inspektoratu wojska, w terminie do ' + rules.monthYear(rules.timeOf(+m[2], +m[1]), 'gen');
    m = /^settlement_clauses: the troops return to their garrisons; amnesty and no repression of the participants; the Sejm and the calendar of elections are kept(; the mobilisation of PPS ends)?$/.exec(text);
    if (m) return 'wojska wracają do garnizonów; amnestia i brak represji wobec uczestników; Sejm i kalendarz wyborczy zostają zachowane' +
      (m[1] ? '; mobilizacja PPS się kończy' : '');
    return undefined;
  });

  // Z — 1.03: the pages of the sequence — F3, the stance, the organisations and the outcome; no rounds and no offer to answer.
  function coupStep(S) {
    const C = S.coup, A = C.attempt;
    if (!A) return '';
    if (C.phase === 'attempt_declared') return 'f3';
    if (C.phase === 'pps_stance') return 'f4';
    if (C.phase === 'organization_commitment') return 'f5';
    // Z — 1.56 (4A): the second coup of the path C ends on its own page, which leads on in chapter II.
    return rules.chapterNumber(S) === 2 ? 'f10s' : 'f10';
  }

  // The army in words (Z — 1.03, decision 4A), never a number. Z — 1.08 (decision 7A of the user's notes): the assessment of the
  // forces left the agenda, so the words follow the real mood of the officers (their effective loyalty).
  function armyWords(S) {
    const army = forceOf(S, ARMY) || S.security.forces[0];
    const pils = army ? effectiveLoyalty(army, S.politics ? S.politics.democracy : 50).pils : 0.45;
    if (pils >= 0.50) return L('Most officers lean towards Piłsudski.', 'Większość oficerów sprzyja Piłsudskiemu.');
    if (pils >= 0.35) return L('The army is divided; many officers lean towards Piłsudski.', 'Wojsko jest podzielone; wielu oficerów sprzyja Piłsudskiemu.');
    if (pils >= 0.20) return L('Most of the army is loyal to the government.', 'Większość wojska jest wierna rządowi.');
    return L('The army is loyal to the government.', 'Wojsko jest wierne rządowi.');
  }

  // Z — 1.75 (the user's note and text of 10 XII 2026): after the sentence on the fighting and its victims, the outcome in one sentence,
  // then one sentence on our organisations; the fighting lasts days (12–14 V 1926 in history, PL-MAY-COUP-1926-COURSE), not two days.
  const OUTCOME_STORY = Object.freeze({
    pils_victory: ['The units loyal to the Marshal won, and the government and the President resigned.',
      'Oddziały wierne Marszałkowi okazały się zwycięskie, a rząd wraz z prezydentem podał się do dymisji.'],
    legal_victory: ['The units loyal to the government proved stronger, and the coup collapsed.', 'Oddziały wierne rządowi okazały się silniejsze, a zamach się załamał.'],
    // Z — 1.93 (decision 2B of 13 XII 2026, the user's note on the page „Kompromis konstytucyjny”): the President keeps his office, and after
    // a change of cabinet a compromise cabinet comes with a general of Piłsudski at Military Affairs (alternate history).
    'coup.offer.cabinet_change': ['In the end the two sides reached a settlement: the government steps down, and a compromise cabinet takes its place, with a prime minister both sides accept. ' +
      'One of the generals of Piłsudski takes Military Affairs in it, under the oversight of the Sejm, and the Marshal himself holds no office. The President keeps his office.',
      'Obie strony zawarły w końcu ugodę: rząd ustępuje, a jego miejsce zajmie rząd kompromisowy z premierem, którego akceptują obie strony. ' +
      'Ministerstwo Spraw Wojskowych obejmie w nim jeden z generałów Piłsudskiego, pod nadzorem Sejmu, a sam Marszałek pozostanie bez urzędu. Prezydent zachował stanowisko.'],
    'coup.offer.inspectorate_law': ['In the end the two sides reached a settlement: the government stays, and Piłsudski gets an independent inspectorate of the army. The President keeps his office.',
      'Obie strony zawarły w końcu ugodę: rząd zostaje, a Piłsudski dostaje niezależny inspektorat armii. Prezydent zachował stanowisko.'],
    'coup.offer.military_function': ['In the end the two sides reached a settlement: the government stays, and Piłsudski gets a military function under civilian control. The President keeps his office.',
      'Obie strony zawarły w końcu ugodę: rząd zostaje, a Piłsudski dostaje funkcję wojskową pod kontrolą cywilną. Prezydent zachował stanowisko.'],
    prolonged_conflict: ['The fighting goes on, and neither side can prevail.', 'Walki trwają, a żadna strona nie może przeważyć.'],
    // Z — 1.35 (decision D4A): no settlement could be made, and the stronger side won after weeks of fighting.
    'pils_victory:long': ['No settlement could be made: in the end the units loyal to the Marshal won, and the government and the President resigned.',
      'Ugody nie dało się zawrzeć: w końcu zwyciężyły oddziały wierne Marszałkowi, a rząd wraz z prezydentem podał się do dymisji.'],
    'legal_victory:long': ['No settlement could be made: in the end the units loyal to the government proved stronger, and the coup collapsed.',
      'Ugody nie dało się zawrzeć: w końcu oddziały wierne rządowi okazały się silniejsze, a zamach się załamał.'],
  });
  // Z — 1.95 (decision 8A of 14 XII 2026, the user's sentence „W wyniku lepszej organizacji siły rządowe dyktowały warunki ugody”): the side
  // with more force in the comparison chooses the settlement (the attacked cabinet goes when the camp is stronger, otherwise it stays), and the
  // pages say so; when the settlement could not follow the stronger side (no Sejm for the law), no side is named.
  function settlementEdge(C, res) {
    const F = res && res.F;
    if (!F || !C.settlement) return null;
    const pils = F.pils >= F.legal, change = C.settlement === 'coup.offer.cabinet_change';
    if (pils !== change) return null;
    return pils ? ['The forces of Piłsudski had the upper hand, so they dictated the terms of the settlement.',
      'Siły Piłsudskiego miały przewagę, więc to one dyktowały warunki ugody.'] :
      ['Thanks to their better organisation the government forces dictated the terms of the settlement.',
        'W wyniku lepszej organizacji siły rządowe dyktowały warunki ugody.'];
  }
  // The terms on the page of the outcome (after the sentence of the side that dictated them).
  const SETTLEMENT_TERMS = Object.freeze({
    'coup.offer.cabinet_change': ['The government steps down, and a compromise cabinet takes its place, with a prime minister both sides accept. One of the generals of Piłsudski takes Military Affairs in it, under the oversight of the Sejm, and the Marshal himself holds no office.',
      'Rząd ustępuje, a jego miejsce zajmie rząd kompromisowy z premierem, którego akceptują obie strony. Ministerstwo Spraw Wojskowych obejmie w nim jeden z generałów Piłsudskiego, pod nadzorem Sejmu, a sam Marszałek pozostanie bez urzędu.'],
    'coup.offer.inspectorate_law': ['The government stays, and Piłsudski gets an independent inspectorate of the army.', 'Rząd zostaje, a Piłsudski dostaje niezależny inspektorat armii.'],
    'coup.offer.military_function': ['The government stays, and Piłsudski gets a military function under civilian control.', 'Rząd zostaje, a Piłsudski dostaje funkcję wojskową pod kontrolą cywilną.']});
  // Z — 1.95 (the user's note „Fatalny opis”): the terms in the balance at the start of chapter II, in the past tense.
  const SETTLEMENT_BILANS = Object.freeze({
    'coup.offer.cabinet_change': ['The attacked government stepped down, and a compromise cabinet with a prime minister both sides accept took its place; one of the generals of Piłsudski took Military Affairs in it, under the oversight of the Sejm.',
      'Zaatakowany rząd ustąpił, a jego miejsce zajął rząd kompromisowy z premierem, którego akceptują obie strony; Ministerstwo Spraw Wojskowych objął w nim jeden z generałów Piłsudskiego, pod nadzorem Sejmu.'],
    'coup.offer.inspectorate_law': ['The government stayed, and within half a year the Sejm is to pass a law that gives Piłsudski an independent inspectorate of the army.',
      'Rząd pozostał, a Sejm ma w ciągu pół roku uchwalić ustawę, która da Piłsudskiemu niezależny inspektorat armii.'],
    'coup.offer.military_function': ['The government stayed, and Piłsudski took a military function under civilian control.',
      'Rząd pozostał, a Piłsudski objął funkcję wojskową pod kontrolą cywilną.']});
  // „z” or „ze” before a month in the genitive (ze stycznia, ze września).
  const fromMonth = when => (/^(stycznia|września)/.test(when) ? 'ze ' : 'z ') + when;
  // The second coup of the path C (chapter II) is a coup in the Sejm: its victory does not name the President.
  const SECOND_VICTORY = Object.freeze({
    pils_victory: ['The units loyal to the Marshal won, and the government stepped down.', 'Oddziały wierne Marszałkowi okazały się zwycięskie, a rząd ustąpił.'],
    'pils_victory:long': ['No settlement could be made: in the end the units loyal to the Marshal won, and the government stepped down.',
      'Ugody nie dało się zawrzeć: w końcu zwyciężyły oddziały wierne Marszałkowi, a rząd ustąpił.'],
  });

  // What happened, told without numbers: the fighting and its victims, the outcome and what our organisations did.
  function coupStory(Q) {
    const S = Q.S, C = S.coup, A = C.attempt, res = A.resolution, o = A.organisations || {};
    // Z — 1.10 (the user's note of 8 XI 2026): the page first says what happened.
    const second = rules.chapterNumber(S) === 2;
    const parts = [second ? L('Soldiers loyal to Piłsudski entered the Sejm and broke up its sitting, and their officers arrested deputies of the right.',
      'Żołnierze wierni Piłsudskiemu weszli do Sejmu i przerwali jego obrady, a ich oficerowie aresztowali posłów prawicy.') :
      res.long ? L('The demonstration of the followers of Piłsudski ended in weeks of fighting in and around Warsaw and over a thousand victims, soldiers and civilians alike.',
        'Demonstracja zwolenników Piłsudskiego zakończyła się kilkutygodniowymi walkami w Warszawie i okolicach oraz ponad tysiącem ofiar, zarówno wojskowych, jak i cywilnych.') :
      L('The demonstration of the followers of Piłsudski ended in several days of fighting in and around Warsaw and hundreds of victims, soldiers and civilians alike.',
        'Demonstracja zwolenników Piłsudskiego zakończyła się kilkudniowymi walkami w Warszawie i okolicach oraz setkami ofiar, zarówno wojskowych, jak i cywilnych.')];
    const key = C.outcome === 'constitutional_compromise' ? C.settlement : res.long ? C.outcome + ':long' : C.outcome;
    const story = (second && SECOND_VICTORY[key]) || OUTCOME_STORY[key];
    // Z — 1.95 (decision 8A of 14 XII 2026): a settlement says which side dictated its terms.
    const edge = C.outcome === 'constitutional_compromise' ? settlementEdge(C, res) : null;
    if (story && edge && SETTLEMENT_TERMS[key]) {
      parts.push(L('In the end the two sides reached a settlement. ' + edge[0] + ' ' + SETTLEMENT_TERMS[key][0] + ' The President keeps his office.',
        'Obie strony zawarły w końcu ugodę. ' + edge[1] + ' ' + SETTLEMENT_TERMS[key][1] + ' Prezydent zachował stanowisko.'));
    } else if (story) parts.push(L(story[0], story[1]));
    parts.push(organisationsSentence(S, res, o, second));
    return parts.join(' ');
  }

  // One sentence on our organisations: they tipped the balance, harmed our side, helped without deciding, were too weak (the user's
  // sentence), stayed at home, or PPS backed neither side.
  function organisationsSentence(S, res, o, second) {
    const C = S.coup, side = res.stance === 'pils' || res.stance === 'legal' ? res.stance : null;
    const whom = side === 'pils' ? L('the Marshal', 'Marszałka') : L('the government', 'rządu');
    if (!side) {
      return o.militia && o.militia.executing > 0 ? L('PPS backed neither side, and the Milicja protected our own people.', 'PPS nie poparła żadnej ze stron, a Milicja chroniła naszych ludzi.') :
        L('PPS backed neither side.', 'PPS nie poparła żadnej ze stron.');
    }
    // Z — 1.93 (the user's note „No to chyba nie przechyliły szali rządu, skoro jest remis?”): in a settlement nobody won.
    if (C.pps_contribution === 'decisive' && C.outcome === 'constitutional_compromise') {
      return L('It was our organisations that made sure neither side won, so the two had to settle.', 'To nasze organizacje sprawiły, że żadna strona nie zwyciężyła i doszło do ugody.');
    }
    if (C.pps_contribution === 'decisive') return L('It was our organisations that tipped the balance in favour of ' + whom + '.', 'To nasze organizacje przechyliły szalę na korzyść ' + whom + '.');
    if (C.pps_contribution === 'adverse') return L('Our engagement harmed the side we supported.', 'Nasze zaangażowanie zaszkodziło stronie, którą poparliśmy.');
    const rail = !second && !!o.rail && o.rail.base > 0, militia = !!o.militia && o.militia.executing > 0;
    if (!rail && !militia) {
      return L('PPS backed ' + (side === 'pils' ? 'Piłsudski' : 'the government') + ' only in words, without ' + (second ? 'the Milicja.' : 'the railway workers and the Milicja.'),
        'PPS poparła ' + (side === 'pils' ? 'Piłsudskiego' : 'rząd') + ' tylko słowami, bez ' + (second ? 'Milicji.' : 'kolejarzy i Milicji.'));
    }
    if ((rail && res.strike >= 0.10) || res.militia_F > 0) {
      return L('Our organisations helped ' + whom + ', but the army decided the outcome.', 'Nasze organizacje wsparły ' + (side === 'pils' ? 'Marszałka' : 'rząd') + ', ale o wyniku przesądziło wojsko.');
    }
    return L('Our organisations proved too weak to give real help to either side.', 'Nasze organizacje okazały się zbyt słabe, żeby skutecznie wesprzeć którąkolwiek ze stron.');
  }

  // Z — 1.10 (the user's note of 8 XI 2026): the effects of the coup in words; the numbers stay in brackets, hidden with the numbers.
  function coupEffectsText(C, e) {
    const sign = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
    const out = [];
    const d = e.institutions.democracy, v = e.institutions.violence, pr = e.production.percent;
    if (d < 0) out.push(L('democracy weakens (' + sign(d) + ')', 'demokracja słabnie (' + sign(d) + ')'));
    if (d > 0) out.push(L('democracy grows stronger (' + sign(d) + ')', 'demokracja się wzmacnia (' + sign(d) + ')'));
    if (v > 0) out.push(L('there is more violence in the country (+' + v + ')', 'w kraju jest więcej przemocy (+' + v + ')'));
    if (pr < 0) out.push(L('production falls (−' + fmt(Math.abs(pr)) + '%)', 'produkcja spada (−' + fmt(Math.abs(pr)) + '%)'));
    // Z — 1.90: the first split founds the party of the faction, the second joins it.
    const faction = x => L(FACTION_SHORT_EN[x.faction] || x.faction, FACTION_SHORT_PL[x.faction] || x.faction);
    const founds = x => x.faction === 'pilsudczycy' ? L(' found ', ' zakładają partię ') : L(' founds ', ' zakłada partię ');
    const split = x => !x.party ? faction(x) : x.second ? L('more of ' + faction(x) + ' join ' + x.party, 'kolejni z frakcji ' + faction(x) + ' przechodzą do tej partii: ' + x.party) :
      faction(x) + founds(x) + x.party;
    if (e.splits.length) out.push(L('the party splits: ', 'rozłam w partii: ') + e.splits.map(split).join('; '));
    const rel = r => government.describeParty(r.actor) + ' (' + sign(r.delta) + ')';
    const worse = e.relations.filter(r => r.delta < 0), better = e.relations.filter(r => r.delta > 0);
    if (worse.length) out.push(L('relations worsen: ', 'stosunki się pogarszają: ') + worse.map(rel).join(', '));
    if (better.length) out.push(L('relations improve: ', 'stosunki się poprawiają: ') + better.map(rel).join(', '));
    if (e.militia_lost) out.push(L('the Milicja lost ' + e.militia_lost + ' people', 'Milicja straciła ' + people(e.militia_lost)));
    if (C.concessions_to_pps.length) out.push(L('the winner owes PPS its conditions', 'zwycięzca jest winien PPS jej warunki'));
    if (!out.length) return '';
    const text = out.join('; ');
    return L('What follows: ', 'Skutki: ') + text + '.';
  }

  function coupView(Q) {
    const S = Q.S, C = S.coup, A = C.attempt;
    if (!A) return;
    Q.pl_coup_phase = C.phase;
    Q.pl_coup_step = coupStep(S);
    Q.pl_coup_army = armyWords(S);
    // Z — 1.56 (4A): the second coup of the path C is a coup in the Sejm; the railway workers have no part in it.
    const second = rules.chapterNumber(S) === 2;
    Q.pl_coup_second = second ? 1 : 0;
    Q.pl_coup_intro = second ? L('Soldiers loyal to Józef Piłsudski enter the Sejm and break up its sitting, and their officers arrest deputies of the right; Piłsudski demands power, and the government refuses.',
      'Żołnierze wierni Józefowi Piłsudskiemu wchodzą do Sejmu i przerywają obrady, a ich oficerowie aresztują posłów prawicy; Piłsudski żąda władzy, a rząd odmawia.') :
      L('Units loyal to Józef Piłsudski march on the capital and demand that the government step down; the government refuses.',
        'Oddziały wierne Józefowi Piłsudskiemu maszerują na stolicę i żądają dymisji rządu; rząd odmawia.');
    // Z — 1.59: in the coup in the Sejm the defence of PPS itself brings the workers of Warsaw beside the defenders of the Sejm.
    Q.pl_coup_f5_note = second ? (C.stance === 'defend_legal' ?
      L('Our call brings the workers of Warsaw into the streets beside the defenders of the Sejm, which clearly strengthens the government. If we call it, the Milicja fights beside them.',
        'Nasze wezwanie wyprowadza robotników Warszawy na ulice obok obrońców Sejmu, co wyraźnie wzmacnia rząd. Jeśli ją wezwiemy, Milicja walczy razem z nimi.') :
      L('The Milicja fights on the side we support, or protects our own people if we stay neutral. A declaration alone, without the Milicja, does not change the course of the fighting.',
        'Milicja walczy po stronie, którą popieramy, a jeśli zostajemy neutralni, chroni naszych ludzi. Sama deklaracja, bez Milicji, nie zmienia przebiegu walk.')) :
      L('A strike of the railway workers holds back the trains with troops of the side we oppose; the Milicja fights on the side we support, or protects our own people if we stay neutral. A declaration alone, without calling the railway workers or the Milicja, does not change the course of the fighting.',
        'Strajk kolejarzy zatrzymuje pociągi z wojskiem strony, przeciw której występujemy; Milicja walczy po stronie, którą popieramy, a jeśli zostajemy neutralni, chroni naszych ludzi. Sama deklaracja, bez wezwania kolejarzy albo Milicji, nie zmienia przebiegu walk.');
    for (const stance of Object.keys(STANCE_SIDE)) {
      const pv = stancePreview(S, stance);
      Q['pl_coup_' + stance + '_preview'] = pv.reactions.map(reactionText).join(', ') +
        (pv.split_risk.length ? L('; split risk: ', '; ryzyko rozłamu: ') + pv.split_risk.map(f => L(FACTION_SHORT_EN[f] || f, FACTION_SHORT_PL[f] || f)).join(', ') : '');
    }
    for (const c of COMMITMENTS) Q['pl_coup_' + c + '_why'] = coupCommitStatus(Q, c).reason;
    const militia = militiaCall(S, C.stance || 'defend_legal');
    Q.pl_coup_militia_forecast = militia.available > 0 ? L('The Milicja has ' + militia.available + ' people at hand.', 'Milicja ma do dyspozycji ' + people(militia.available) + '.') :
      L('The Milicja has no free people.', 'Milicja nie ma wolnych ludzi.');
    const rail = railCall(S, C.stance || 'defend_legal');
    Q.pl_coup_rail_forecast = second ? '' : rail.base >= 30 ? L('The railway workers are well organised and ready to strike.', 'Kolejarze są dobrze zorganizowani i gotowi do strajku.') :
      rail.base >= 15 ? L('Part of the railway workers will follow the call.', 'Część kolejarzy pójdzie za wezwaniem.') :
        L('Few railway workers will answer the call.', 'Niewielu kolejarzy odpowie na wezwanie.');
    Q.pl_coup_outcome = C.outcome ? L(OUTCOME_NAMES[C.outcome], OUTCOME_NAMES_PL[C.outcome]) : '';
    Q.pl_coup_story = C.outcome && A.resolution ? coupStory(Q) : '';
    Q.pl_coup_effects = A.effects ? coupEffectsText(C, A.effects) : '';
  }

  // Z — 1.03: a game saved with the four groups of synthetic_test_v2 gets the one army: the strength-weighted loyalties, the
  // losses, the known estimate, the agreements and the projects that named a group; an attempt between F5 and its outcome goes
  // back to the choice of the organisations. Idempotent; main calls it when a game is shown.
  function migrateArmy(Q) {
    const S = Q && Q.S;
    if (!S || !S.security || !Array.isArray(S.security.forces) || S.security.forces.length <= 1) return false;
    const forces = S.security.forces, total = forces.reduce((n, f) => n + f.base_strength_F, 0) || 1;
    const sum = fn => forces.reduce((n, f) => n + fn(f) * f.base_strength_F / total, 0);
    const army = {id: ARMY, kind: 'army_group', base_strength_F: total, readiness: round(sum(f => f.readiness), 6), command: round(sum(f => f.command), 6),
      loyalty_legal: round(sum(f => f.loyalty_legal), 6), loyalty_pils: round(sum(f => f.loyalty_pils), 6), loyalty_neutral: 0,
      available_from_phase: 0, transport_route: 'road', rail_delay_cap: 0, committed_side: null,
      losses_F: round(forces.reduce((n, f) => n + (f.losses_F || 0), 0), 6), source_status: 'P', modifiers: []};
    army.loyalty_neutral = round(Math.max(0, 1 - army.loyalty_legal - army.loyalty_pils), 6);
    const known = forces.map(f => S.security.known[f.id]).filter(Boolean);
    const center = known.length ? round(sum(f => (S.security.known[f.id] || {pils_center: f.loyalty_pils}).pils_center), 6) : army.loyalty_pils;
    const radius = known.length ? Math.min.apply(null, known.map(k => k.radius)) : KNOWN_START;
    S.security.forces = [army];
    S.security.known = {army: {pils_center: center, radius: radius, at: S.turn.last_settled_time, roll_id: 'army:known:migrated'}};
    S.security.profile_id = FORCE_PROFILE_ID;
    for (const id of Object.keys(S.agreements || {})) {
      const a = S.agreements[id];
      if (!a || a.kind !== 'pilsudski') continue;
      const moved = a.loyalty_moved || 0;
      a.force_ids = a.force_ids && a.force_ids.length ? [ARMY] : [];
      a.loyalty_moved_by = a.force_ids.length ? {army: moved} : {};
    }
    for (const id of Object.keys(S.projects || {})) {
      const pr = S.projects[id];
      if (pr && pr.policy_choices && pr.policy_choices.force_id) pr.policy_choices.force_id = ARMY;
    }
    const C = S.coup;
    if (C && C.phase === 'execution_and_transport' && !C.effects_complete) {
      C.phase = 'organization_commitment';
      if (C.attempt) C.attempt.resolution = null;
    }
    S.history.reasons.push({t: Q.time, kind: 'army_migrated', loyalty_pils: army.loyalty_pils});
    return true;
  }

  // ---- One month (4.2 step 6, after politics) --------------------------------------------------------------

  function settleMonth(Q, settlement) {
    if (!ready(Q) || !settlement) return null;
    const S = Q.S, t = settlement.t;
    if (S.security.settled_t === t) return S.security;
    S.security.settled_t = t;
    const clock = {time: Q.time, year: Q.year, month: Q.month};
    Q.time = t; Q.year = rules.yearOf(t); Q.month = rules.monthOf(t);
    try {
      settlePeriod(Q, t);
    } finally {
      Q.time = clock.time; Q.year = clock.year; Q.month = clock.month;
    }
    return S.security;
  }

  function settlePeriod(Q, t) {
    const S = Q.S;
    for (const force of S.security.forces) force.modifiers = (force.modifiers || []).filter(m => t + 1 < m.until);
    const agreement = pilsAgreement(S);
    // The inspectorate starts its execution when its law takes effect; a law that fails in the Senate ends the offer.
    if (agreement && agreement.status === 'active' && agreement.variant === 'inspectorate' && agreement.execution_started_at === null && agreement.law_id) {
      const law = S.parliament.laws.filter(l => l.id === agreement.law_id)[0];
      if (law && law.status === 'enacted') executeAgreement(Q, agreement, t);
      else if (law && law.status !== 'in_procedure') lawFailed(agreement, law, t);
    }
    if (agreement && agreement.status === 'active' && agreement.variant === 'pils_premier' && agreement.execution_started_at === null &&
      S.cabinet && S.cabinet.pm === 'pilsudski' && S.cabinet.status === 'active') executeAgreement(Q, agreement, t);
    reviewAgreements(Q, t);
    // Z — 1.56: on the path C the falls of the cabinets push the pressure up before the gates of the coup.
    if (shadowLiveRule(Q)) shadowSettle(Q, t);
    // 4.2 step 8: the gates of the coup after the pressure of this month (16.8.1).
    checkCoupGates(Q, t);
    settleArmyMood(Q, t);
    if (sanacjaRule(Q)) chapterTwoSettle(Q, t);
    if (legalRule(Q)) legalSettle(Q, t);
    skrzynskiDeath(Q, t);
    witosSettle(Q, t);
    rightSettle(Q, t);
    // Z — 2.04: the violence of the right and the nationalist coup.
    nationalSettle(Q, t);
    moscowSettle(Q, t);
    revolutionSettle(Q, t);
    lsiSettle(Q, t);
    // Z — 2.09: the peasant parties and the peasants of PPS; the pact with the industrialists.
    peasantsSettle(Q, t);
    pactSettle(Q, t);
  }
  // Z — 2.03: the month in which the right takes power (the news of Dmowski, 1A) and the National Radical Camp after the young were cut off (2A).
  function rightSettle(Q, t) {
    const S = Q.S, r = c3Record(S);
    if (!r || !lateChapter(S)) return null;
    if (rightRuleThree(Q) && !r.right_since) {
      r.right_since = t;
      if (r.opening_seen && t > r.opening_seen) notice(S, t + 1, 'The right forms the cabinet. ' + DMOWSKI_TEXT[0], 'Rząd tworzy prawica. ' + DMOWSKI_TEXT[1]);
    }
    if (r.young && r.young.government === 'cut' && !r.young.onr_at && t + 1 >= Math.max(ONR_FOUNDED, r.young.t + 1)) {
      r.young.onr_at = t + 1;
      rightMove(Q, YOUNG_ONR_RIGHT, 'chapter_three:onr_founded');
      notice(S, t + 1, 'The young radicals, cut off by the cabinet of the right, found the National Radical Camp, and its squads go out into the streets.',
        'Młodzi radykałowie, od których odciął się rząd prawicy, zakładają Obóz Narodowo-Radykalny, a jego bojówki wychodzą na ulice.');
    }
    schedulePrecedent(Q, t);
    return r.right_since || null;
  }
  // Z — 2.03 (decision 9 of 20 XII 2026, the user's words: after a change of power Witos comes back and may stand again): when the verdict of the
  // Brest trial becomes final in X 1933 under the camp, Wincenty Witos leaves the country (HISTORICAL_SOURCES.md, Proces brzeski) and does not
  // stand for prime minister; once the camp no longer governs, he comes back (alternate history, P). Not when the prisoners were freed or amnestied.
  function witosSettle(Q, t) {
    const S = Q.S, record = c3Record(S);
    if (!record) return null;
    const ev = stageEvents(S), arrests = ev && ev.arrests;
    if (!record.witos && t >= BREST_TRIAL_AT && campRuleThree(Q) && !!arrests && !!arrests.happened && !arrests.freed && !record.amnesty) {
      record.witos = {abroad_at: t, back_at: null};
      notice(S, t + 1, 'The verdict of the Brest trial is final, and Wincenty Witos leaves the country so as not to go to prison.',
        'Wyrok w procesie brzeskim jest ostateczny i Wincenty Witos wyjeżdża z kraju, żeby nie iść do więzienia.');
    } else if (record.witos && !record.witos.back_at && t > record.witos.abroad_at && S.chapter.status === 'active' && !!S.cabinet && !S.cabinet.sanacja &&
      !government.formationPending(Q)) {
      record.witos.back_at = t;
      notice(S, t + 1, 'The camp no longer governs, and Wincenty Witos comes back to the country; he may again lead a cabinet.',
        'Sanacja już nie rządzi i Wincenty Witos wraca do kraju; znów może stanąć na czele rządu.');
    }
    return record.witos || null;
  }
  const witosAbroad = Q => {
    const record = Q && Q.S ? c3Record(Q.S) : null;
    return !!record && !!record.witos && !record.witos.back_at;
  };
  // Z — 2.02: Aleksander Skrzyński died in a car accident on 25 IX 1931 (PL-CARDS-2.02); a cabinet he still leads falls, and a new one is formed.
  const SKRZYNSKI_DEATH = rules.timeOf(1931, 9);
  function skrzynskiDeath(Q, t) {
    const S = Q.S, c = S.cabinet;
    if (t < SKRZYNSKI_DEATH || !c || c.pm !== 'skrzynski' || c.status !== 'active' || c.sanacja) return false;
    S.history.reasons.push({t: t, kind: 'premier_died', pm: 'skrzynski', cabinet_id: c.id});
    notice(S, t + 1, 'Prime Minister Aleksander Skrzyński has died in a car accident; his cabinet falls, and a new one is formed.',
      'Premier Aleksander Skrzyński zginął w wypadku samochodowym; jego rząd upada i trwa tworzenie nowego.');
    government.cabinetFalls(Q, 'premier_died');
    government.writeGovernmentMirrors(Q);
    return true;
  }

  // ---- Z — 1.10 (decision 4A of 8 XI 2026 and the user's note): the mood of the army in words ----------------------------------
  // From the pressure towards a coup: calm below 25, restless from 25, seething from 40, ready for a coup from 55 (the political
  // crisis of 16.8.1) and during an attempt. The Overview shows it in the column of the country; a change is a note on the main
  // screen, and the first rise to "seething" and to "ready for a coup" (again after the army has calmed down) is an event on the
  // screen. In the test campaigns: restless about VIII 1924, seething about VI 1925, ready about XII 1925, the coup about III 1926.
  const ARMY_MOOD_FROM = Object.freeze([25, 40, 55]);
  // Z — 1.24 (the user's note of 22 XI 2026): "agitated" (wzburzone) instead of "seething" (wrze).
  // Z — 1.61 (decision 4A of 5 XII 2026): the Overview says „Nastroje w wojsku”, so the last word agrees with the moods.
  const ARMY_MOOD_WORDS = Object.freeze([['calm', 'spokojne'], ['restless', 'niespokojne'], ['agitated', 'wzburzone'], ['rebellious', 'buntownicze']]);
  function armyMoodLevel(S) {
    const C = S.coup;
    if (!C) return 0;
    if (C.phase !== 'dormant' && C.phase !== 'resolved') return 3;
    return ARMY_MOOD_FROM.filter(v => C.pressure >= v).length;
  }
  const armyMoodWord = S => L(ARMY_MOOD_WORDS[armyMoodLevel(S)][0], ARMY_MOOD_WORDS[armyMoodLevel(S)][1]);
  // Z — 1.64 (decision 7aA of 5 XII 2026): in chapter I the card comes no earlier than XI 1925, the month of the gathering of the
  // officers in Sulejówek that its text recalls (HISTORICAL_SOURCES.md, PL-MILITARY-CASE-1923-1926); an army agitated earlier waits for it.
  const ARMY_CARD_FROM = rules.timeOf(1925, 11);
  function settleArmyMood(Q, t) {
    const S = Q.S, C = S.coup, level = armyMoodLevel(S), before = C.mood || 0;
    C.mood = level;
    if (level !== before) C.mood_change = {t: t, from: before, to: level};
    // Z — 1.24 (decision 8A of 22 XI 2026): one urgent card when the army first becomes agitated (or more) — no second card at
    // "ready for a coup"; it comes again only after the army has calmed down.
    const early = rules.chapterNumber(S) === 1 && t + 1 < ARMY_CARD_FROM;
    if (level >= 2 && (C.mood_announced || 0) < 2 && !early) {
      C.mood_announced = level;
      S.politics.due.polish_event_army_mood = 'army:' + level + ':t' + t;
    }
    if (level <= 1) C.mood_announced = level;
    settleCoupWarning(Q, t);
  }
  // ---- Z — 1.35 (decision D5 of 25 XI 2026): the warning of a coup — once, when the pressure towards a coup first reaches 50, between
  // the agitated army (40) and the political crisis (55). It says in plain words what pushes the officers, what can still stop a coup
  // and what would decide the fighting, with where PPS stands now; no numbers and no chances.
  // Z — 1.40 (decision Z1 of 28 XI 2026): the warning comes with the start of the preparations, about three months before the coup
  // (checkCoupGates schedules it); a game saved before 1.40 keeps a warning already due.
  function settleCoupWarning() {}
  // Z — 1.68 (decision 3 of 5 XII 2026, the user's note „możemy usunąć tę kartę”): the card „Groźba zamachu” no longer comes; the
  // preparations are still scheduled and recorded, and what decides the fighting stays on the card „Niepokój w wojsku”.
  function coupWarningDue(Q) {
    return false;
  }
  function coupWarningSeen(Q) {
    Q.S.coup.warning_seen = Q.S.politics.due.polish_event_coup_warning || null;
  }
  function coupWarningView(Q) {
    const S = Q.S, last = (S.coup.history || []).slice(-1)[0], parts = last ? last.parts || {} : {};
    const causes = Object.keys(MOOD_CAUSES).filter(k => parts[k] > 0).map(k => L(MOOD_CAUSES[k][0], MOOD_CAUSES[k][1]));
    // Z — 1.40: the coalition of the right in power is the first cause, when it started the preparations.
    if (S.coup.countdown && S.coup.countdown.trigger === 'right_coalition') causes.unshift(L('the right has returned to power', 'do władzy wróciła prawica'));
    const join = list => list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + L(' and ', ' i ') + list[list.length - 1];
    const democracy = S.politics.democracy, steps = controlSteps(S).length;
    // Z — 1.38 (decision D1A of 25 XI 2026): one sentence for each of the three things the card says; Z — 1.40: the coup may come within
    // a few months.
    Q.pl_cw_push = causes.length ? L('The officers loyal to Piłsudski are preparing to strike within a few months; they are pushed by this: ' + join(causes) + '.',
      'Oficerowie wierni Piłsudskiemu szykują się, by w ciągu kilku miesięcy uderzyć; popycha ich to, że ' + join(causes) + '.') :
      L('The officers loyal to Piłsudski are preparing to strike within a few months, and his circle openly speaks of a change of power.',
        'Oficerowie wierni Piłsudskiemu szykują się, by w ciągu kilku miesięcy uderzyć, a jego otoczenie otwarcie mówi o zmianie władzy.');
    Q.pl_cw_stop = L('A coup will be stopped by an agreement with Piłsudski, or by a very strong democracy together with the government’s hold on the army (the oversight law, the army subordinated to the minister, loyal officers promoted); ',
      'Zamach powstrzyma porozumienie z Piłsudskim albo bardzo silna demokracja razem z kontrolą rządu nad wojskiem (ustawa o nadzorze, podporządkowanie wojska ministrowi, awanse lojalnych oficerów); ') +
      (democracy >= DETERRENCE.democracy && steps >= DETERRENCE.steps ? L('we are close to it.', 'jesteśmy blisko tego.') :
        democracy >= DETERRENCE.democracy ? L('democracy is strong, but the government does not yet hold the army.', 'demokracja jest silna, ale rząd nie panuje jeszcze nad wojskiem.') :
        steps >= DETERRENCE.steps ? L('the government holds the army, but democracy is not yet strong enough.', 'rząd panuje nad wojskiem, ale demokracja nie jest jeszcze dość silna.') :
        L('today we are far from it.', 'dziś jesteśmy od tego daleko.'));
    const rail = railStrong(S), militia = militiaStrong(S);
    Q.pl_cw_fight = L('In the fighting Piłsudski will most probably win without us, and only a strong railway union and a large Akcja Socjalistyczna or an armed Milicja can tip the balance: ',
      'W walkach bez nas najpewniej wygra Piłsudski, a szalę przechylić mogą tylko silny związek kolejarzy i liczna Akcja Socjalistyczna albo uzbrojona Milicja: ') +
      (rail ? L('our railway union is strong enough', 'nasz związek kolejarzy jest dość silny') : L('our railway union is still too weak', 'nasz związek kolejarzy jest jeszcze za słaby')) +
      L(', and ', ', a ') +
      (militia ? (militiaArmed(S) ? L('our armed Milicja is large enough.', 'nasza uzbrojona Milicja jest dość liczna.') :
        L('Akcja Socjalistyczna is ready.', 'Akcja Socjalistyczna jest gotowa.')) : S.militia.stage === 2 ?
        L('Akcja Socjalistyczna is still too small.', 'Akcja Socjalistyczna jest jeszcze za mała.') :
        L('our Milicja is not yet Akcja Socjalistyczna.', 'nasza Milicja nie jest jeszcze Akcją Socjalistyczną.'));
  }

  // ---- Z — 1.35 (decision D6A of 25 XI 2026): the ending of the chapter — first the result, then the side PPS took, then what follows
  // for the next chapter; and a sentence when PPS ends the chapter in the government. A device of the game: the consequences are the
  // starting position of the next chapter, not historical facts.
  const ENDING_RESULT = Object.freeze({
    pils_victory: ['Piłsudski took power: the coup succeeded, and the government stepped down.', 'Piłsudski przejął władzę: zamach się powiódł, a rząd ustąpił.'],
    'pils_victory:long': ['After weeks of fighting Piłsudski took power; the destruction and the victims were great.', 'Po kilku tygodniach walk Piłsudski przejął władzę; zniszczenia były duże, a ofiar wiele.'],
    legal_victory: ['The coup failed: the legal government stayed in power.', 'Zamach się nie powiódł: legalny rząd utrzymał się u władzy.'],
    'legal_victory:long': ['After weeks of fighting the coup collapsed, and the legal government held on; the destruction and the victims were great.',
      'Po kilku tygodniach walk zamach się załamał, a legalny rząd się utrzymał; zniszczenia były duże, a ofiar wiele.'],
    'coup.offer.cabinet_change': ['The coup ended in a settlement: the government stepped down, a compromise cabinet took its place, and a general of Piłsudski took Military Affairs.',
      'Zamach zakończył się ugodą: rząd ustąpił, jego miejsce zajął rząd kompromisowy, a Ministerstwo Spraw Wojskowych objął generał Piłsudskiego.'],
    'coup.offer.inspectorate_law': ['The coup ended in a settlement: the government stayed, and Piłsudski got an independent inspectorate of the army.',
      'Zamach zakończył się ugodą: rząd został, a Piłsudski dostał niezależny inspektorat armii.'],
    'coup.offer.military_function': ['The coup ended in a settlement: the government stayed, and Piłsudski got a military function under civilian control.',
      'Zamach zakończył się ugodą: rząd został, a Piłsudski dostał funkcję wojskową pod kontrolą cywilną.'],
    agreement: ['There was no coup: the agreement with Piłsudski held the army back.', 'Do zamachu nie doszło: porozumienie z Piłsudskim powstrzymało wojsko.'],
    deterred: ['There was no coup: with a very strong democracy and a government that held the army, Piłsudski did not dare.',
      'Do zamachu nie doszło: przy bardzo silnej demokracji i rządzie, który panował nad wojskiem, Piłsudski się nie odważył.'],
    election: ['There was no coup before the election; the unrest in the army remains.', 'Do zamachu nie doszło przed wyborami; niepokój w wojsku zostaje.'],
  });
  const ENDING_NEXT = Object.freeze({
    'pils_victory:pils': ['The new power owes us part of its victory: we begin the next chapter with influence on it, but Piłsudski’s camp will want to bend the party and the unions to its will.',
      'Nowa władza zawdzięcza nam część zwycięstwa: następny rozdział zaczynamy z wpływem na nią, ale sanacja będzie chciała podporządkować sobie partię i związki.'],
    'pils_victory:legal': ['The victors see PPS as an enemy: in the next chapter we face repression and hard years in opposition.',
      'Zwycięzcy uważają PPS za przeciwnika: w następnym rozdziale grożą nam represje i trudne lata w opozycji.'],
    'pils_victory:neutral': ['We owe the new power nothing, and it owes us nothing: we begin the next chapter with free hands, but without influence on the government.',
      'Nie mamy długu wobec nowej władzy ani ona wobec nas: następny rozdział zaczynamy z wolnymi rękami, ale bez wpływu na rząd.'],
    'legal_victory:legal': ['The Republic survived with us on its side: we begin the next chapter with the trust of the democrats and the hostility of Piłsudski’s followers.',
      'Republika przetrwała, a my byliśmy po jej stronie: następny rozdział zaczynamy z zaufaniem demokratów i wrogością piłsudczyków.'],
    'legal_victory:pils': ['We backed the losers: the government and the Sejm will remind us of it, and part of the party will turn against its leaders.',
      'Poparliśmy przegranych: rząd i Sejm będą nam to wypominać, a część partii odwróci się od kierownictwa.'],
    'legal_victory:neutral': ['The Republic survived without us: nobody owes us the victory, but nobody holds a grudge against us either.',
      'Republika przetrwała bez nas: nikt nie zawdzięcza nam zwycięstwa, ale nikt nie ma do nas żalu.'],
    'compromise:pils': ['The settlement gave Piłsudski’s camp a strong position, and it remembers our support.', 'Ugoda dała sanacji mocną pozycję, a Piłsudski pamięta nasze poparcie.'],
    'compromise:legal': ['The settlement saved the Sejm, and our stand won us the democrats, but the army does not trust us.', 'Ugoda ocaliła Sejm, a nasza postawa zjednała nam demokratów, ale wojsko nam nie ufa.'],
    'compromise:neutral': ['The settlement was made without us: the next chapter begins in a fragile calm in which we have no special part.',
      'Ugodę zawarto bez nas: następny rozdział zaczyna się w kruchym spokoju, w którym nie mamy szczególnej roli.'],
    agreement: ['The calm has its price: the concessions to the army remain, and Piłsudski is still a force to be reckoned with.',
      'Spokój ma swoją cenę: ustępstwa wobec wojska zostają, a Piłsudski pozostaje siłą, z którą trzeba się liczyć.'],
    deterred: ['The Republic enters the next chapter strong, with the army under the government’s control.', 'Republika wchodzi w następny rozdział silna, a wojsko pod kontrolą rządu.'],
    election: ['The next chapter begins with a new Sejm, and the question of a coup remains open.', 'Następny rozdział zaczyna się od nowego Sejmu, a pytanie o zamach pozostaje otwarte.'],
  });
  // Z — 1.40: `opts.outbreak` — the balance of chapter I, written at the outbreak, also when it is read again after the outcome;
  // `opts.epilogue` — the page after the outcome in chapter II, without the line of the end of the chapter.
  function coupEnding(Q, opts) {
    const S = Q.S, C = S.coup, A = C.attempt, res = A && A.resolution, o = opts || {};
    const pair = key => L(ENDING_RESULT[key][0], ENDING_RESULT[key][1]);
    const next = key => (ENDING_NEXT[key] ? L(ENDING_NEXT[key][0], ENDING_NEXT[key][1]) : '');
    const parts = [];
    if (C.outcome && res && !o.outbreak) {
      const stance = C.stance === 'support_pils' ? 'pils' : C.stance === 'defend_legal' ? 'legal' : 'neutral';
      const resultKey = C.outcome === 'constitutional_compromise' ? C.settlement : res.long ? C.outcome + ':long' : C.outcome;
      parts.push(ENDING_RESULT[resultKey] ? pair(resultKey) : '');
      const called = (C.commitments || []).length > 0;
      const decisive = C.pps_contribution === 'decisive', adverse = C.pps_contribution === 'adverse';
      // Z — 1.93: in a settlement our organisations made sure that neither side won.
      const tipped = C.outcome === 'constitutional_compromise' ? L(', and it was our organisations that made sure neither side won.', ', a to nasze organizacje sprawiły, że żadna strona nie zwyciężyła.') : null;
      parts.push(stance === 'pils' ? (decisive ? (tipped ? L('We backed Piłsudski', 'Poparliśmy Piłsudskiego') + tipped :
        L('We backed Piłsudski, and it was our organisations that tipped the balance.', 'Poparliśmy Piłsudskiego, a to nasze organizacje przechyliły szalę.')) :
        called ? L('We backed Piłsudski and called out our organisations.', 'Poparliśmy Piłsudskiego i wezwaliśmy nasze organizacje.') :
          L('We backed Piłsudski, but only in words.', 'Poparliśmy Piłsudskiego, ale tylko słowem.')) :
        stance === 'legal' ? (decisive ? (tipped ? L('We stood up for the government', 'Stanęliśmy w obronie rządu') + tipped :
          L('We stood up for the government, and it was our organisations that tipped the balance.', 'Stanęliśmy w obronie rządu i to nasze organizacje przechyliły szalę.')) :
          called ? L('We stood up for the government and called out our organisations.', 'Stanęliśmy w obronie rządu i wezwaliśmy nasze organizacje.') :
            L('We stood up for the government, but only in words.', 'Stanęliśmy w obronie rządu, ale tylko słowem.')) :
          L('We stayed neutral.', 'Zachowaliśmy neutralność.'));
      if (adverse) parts.push(L('Our engagement harmed the side we backed.', 'Nasze zaangażowanie zaszkodziło stronie, którą poparliśmy.'));
      parts.push(next((C.outcome === 'constitutional_compromise' ? 'compromise' : C.outcome) + ':' + stance));
    } else if (C.attempt_id !== null && C.phase !== 'dormant' && C.phase !== 'political_crisis') {
      // Z — 1.40 (decision Z4A): the balance of chapter I comes at the outbreak, which its turning point already names; the result, our
      // side and what follows come in chapter II. Only the line on the ministers of PPS remains.
    } else {
      const agreed = (C.log || []).some(e => e.kind === 'preparations_called_off' && e.reason === 'protective_agreement') || credibleStandDown(S, Q.time);
      const key = C.deterred_at >= 0 ? 'deterred' : agreed ? 'agreement' : 'election';
      parts.push(pair(key), next(key));
    }
    const record = government.powerRecord && !o.epilogue ? government.powerRecord(Q) : null;
    if (record && record.now === 'premier') parts.push(L('We end the chapter with a premier of PPS.', 'Rozdział kończymy z premierem z PPS.'));
    else if (record && record.now === 'member') parts.push(L('We end the chapter with ministers of PPS in the government.', 'Rozdział kończymy z ministrami PPS w rządzie.'));
    return parts.filter(Boolean).join(' ');
  }

  // Z — 1.40 (decision Z4A): the page after the outcome — the ending of 1.35 (the result, our side, what follows) and the achievements
  // the coup brought.
  const COUP_ACHIEVEMENTS = Object.freeze(['republic_defended', 'trains_stopped', 'with_pilsudski']);
  function epilogueView(Q) {
    const S = Q.S, top = globalThis.PolishTopbar;
    Q.pl_ch2_ending = S.coup.outcome ? coupEnding(Q, {epilogue: true}) : '';
    Q.pl_ch2_achievements = '';
    if (!top || !top.checkAchievements) return;
    top.checkAchievements(Q);
    const earned = (S.achievements && S.achievements.earned) || {};
    const names = top.ACHIEVEMENTS.filter(a => COUP_ACHIEVEMENTS.indexOf(a.id) >= 0 && earned[a.id] !== undefined).map(a => L('“' + a.name[0] + '”', '„' + a.name[1] + '”'));
    if (names.length) Q.pl_ch2_achievements = '<strong>' + (names.length > 1 ? L('Achievements:', 'Osiągnięcia:') : L('Achievement:', 'Osiągnięcie:')) + '</strong> ' + names.join(', ') + '.';
  }

  // The note of the main screen in the month after a change.
  function armyNotice(Q) {
    const S = Q.S, ch = S && S.coup && S.coup.mood_change;
    if (!ch || ch.t !== Q.time - 1 || S.chapter.status === 'ended') return '';
    if (ch.to < ch.from) return [L('The mood in the army calms down: the officers are calm.', 'Nastroje w wojsku się uspokajają: oficerowie są spokojni.'),
      L('The mood in the army calms down, but the officers still criticise the government and the Sejm.', 'Nastroje w wojsku się uspokajają, ale oficerowie wciąż krytykują rząd i Sejm.'),
      L('The mood in the army calms down a little, but it is still agitated.', 'Nastroje w wojsku trochę się uspokajają, ale wojsko wciąż jest wzburzone.')][ch.to];
    return [L('The officers are calm.', 'Oficerowie są spokojni.'),
      L('The mood in the army is restless: officers criticise the government and the Sejm more and more loudly.',
        'Nastroje w wojsku są niespokojne: oficerowie coraz głośniej krytykują rząd i Sejm.'),
      // Z — 1.64 (decision 7b of 5 XII 2026): no "march on Warsaw", which the officers did not say in these words.
      L('The army is agitated: officers loyal to Piłsudski openly attack the government and the Sejm.', 'Wojsko jest wzburzone: oficerowie wierni Piłsudskiemu otwarcie atakują rząd i Sejm.'),
      L('The army is ready for a coup: reports of preparations come from the garrisons.', 'Wojsko jest gotowe do zamachu: z garnizonów napływają doniesienia o przygotowaniach.')][ch.to];
  }
  // The event of a rise to "seething" or "ready for a coup".
  function armyMoodDue(Q) {
    const S = Q.S;
    // Z — 1.50: in chapter II the army stands with the power that came out of the coup (paths S and L). Z — 1.56 (9A): on the path C the
    // mood of the army still comes as in chapter I.
    if (!ready(Q) || S.chapter.status === 'ended' || (rules.chapterNumber(S) !== 1 && !shadowLiveRule(Q))) return false;
    const key = S.politics && S.politics.due && S.politics.due.polish_event_army_mood;
    return !!key && S.coup.mood_seen !== key;
  }
  const MOOD_CAUSES = Object.freeze({no_cabinet: ['the country has no government', 'kraj nie ma rządu'],
    authority: ['the Sejm has lost its authority', 'Sejm stracił autorytet'], grievance: ['the bitterness in the country is great', 'rozgoryczenie w kraju jest wielkie'],
    military_case: ['the dispute over the army is still open', 'spór o wojsko wciąż jest otwarty']});
  function armyMoodView(Q) {
    const S = Q.S, key = S.politics.due.polish_event_army_mood || '', level = Number(key.split(':')[1]) || armyMoodLevel(S);
    const last = (S.coup.history || []).slice(-1)[0], parts = last ? last.parts || {} : {};
    const causes = Object.keys(MOOD_CAUSES).filter(k => parts[k] > 0).map(k => L(MOOD_CAUSES[k][0], MOOD_CAUSES[k][1]));
    const join = list => list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + L(' and ', ' i ') + list[list.length - 1];
    Q.pl_army_title = L('Unrest in the army', 'Niepokój w wojsku');
    // Z — 1.38 (decision D1A of 25 XI 2026): one sentence on the mood and what pushes the officers, one on what eases it.
    // Z — 1.68 (decision 2 of 5 XII 2026): without „popycha ich to, że …”; when the dispute over the army is open, the user's sentence on
    // the main trigger, and the weakness of the governments in the second paragraph.
    const push = parts.military_case > 0 ? L('. The main trigger of the dispute is that Piłsudski was removed from leading the army.',
      '. Głównym zapalnikiem sporu jest odsunięcie Piłsudskiego od przewodzenia wojsku.') : '.';
    // Z — 1.64 (decision 7b of 5 XII 2026): instead of the talk of a march on Warsaw, the words of the gathering of the officers in
    // Sulejówek of 15 XI 1925 (HISTORICAL_SOURCES.md, PL-MILITARY-CASE-1923-1926) — in chapter I, while Piłsudski is not the premier.
    const sabres = rules.chapterNumber(S) === 1 && !(S.cabinet && S.cabinet.pm === 'pilsudski');
    Q.pl_army_text = level >= 3 ?
      L('From the garrisons come reports that units loyal to Piłsudski practise their march and a coup may come within months', 'Z garnizonów napływają doniesienia, że oddziały wierne Piłsudskiemu ćwiczą wymarsz, a zamach może przyjść w ciągu kilku miesięcy') + push :
      // Z — 1.68 (decision 2): the quote without the name of the general who spoke it.
      sabres ? L('Officers loyal to Piłsudski openly attack the government and the Sejm, and at a gathering in Sulejówek the Marshal was offered in their name “sure sabres, tempered in victories”',
        'Oficerowie wierni Piłsudskiemu otwarcie atakują rząd i Sejm, a na spotkaniu w Sulejówku w ich imieniu ofiarowano Marszałkowi „pewne, w zwycięstwach zaprawione szable”') + push :
      L('Officers loyal to Piłsudski openly attack the government and the Sejm', 'Oficerowie wierni Piłsudskiemu otwarcie atakują rząd i Sejm') + push;
    // Z — 1.68 (decision 2 of 5 XII 2026, the user's sentence „słabe, niestabilne rządy zwiększają pewność siebie zwolenników Piłsudskiego”).
    // Z — 1.75 (the user's note of 10 XII 2026): without the sentence on who would count in the fighting of a coup, in both chapters.
    Q.pl_army_help = L('Weak, unstable governments make the followers of Piłsudski more sure of themselves.',
      'Słabe, niestabilne rządy zwiększają pewność siebie zwolenników Piłsudskiego.');
  }
  function armyMoodSeen(Q) {
    const S = Q.S;
    S.coup.mood_seen = S.politics.due.polish_event_army_mood || null;
  }

  // Z — 1.24 (decision 8A of 22 XI 2026): the card of the unrest in the army is a decision of PPS, without this month's action — to back
  // a high post in the army for Piłsudski (only with PPS in the cabinet; he refuses while our relations are not good), to call him to
  // order, or to wave it off. A device of the game: historically Piłsudski left the army in 1923, so the post is an alternative.
  // Z — 1.57 (decision 7A of 4 XII 2026): the pairs of militarism with strike action are pairs with unionism.
  const WORKERS_GUARD = 1.25;
  const workersGuard = (S, militia, rail) => (militia && rail && rules.pairActive(S, 'militarism', 'unionism') ? WORKERS_GUARD : 1);
  const UNREST = Object.freeze({
    appoint: {relation_needed: 55, relief: 10, relation: 5, loyalty: 0.03, pilsudczycy: -5, centrum: 3, lewica: 3},
    call_to_order: {relation: -10, pressure: 3, pilsudczycy: 5},
    // Z — 1.68 (decision 2A of 5 XII 2026): PPS stands with the Marshal in his dispute with the government and the Sejm; the pressure
    // towards a coup does not change (P: the numbers are game values).
    stand_with: {relation: 6, pilsudczycy: -5, centrum: 3, lewica: 5},
  });
  // Z — 1.34 (the pairs of the characteristics; the user's decisions of 25 XI 2026): two answers more. Parliamentarism and federalism —
  // a joint declaration of PPS and the clubs of the minorities in defence of the Sejm: the pressure towards a coup falls (−6), democracy
  // grows (+1) and the relations with both minority clubs (+2). Militarism and strike action — PPS declares its readiness for a general
  // strike in defence of the Republic: the pressure falls more (−8), but the right is stirred (+10) and Piłsudski is irritated (−3).
  // Each answer once in the chapter.
  const UNREST_PAIRS = Object.freeze({
    declaration: {pair: ['parliamentarism', 'federalism'], relief: 6, democracy: 1, minorities: 2},
    general_strike: {pair: ['militarism', 'unionism'], relief: 8, right: 10, pilsudski: -3}});
  const UNREST_OPTIONS = Object.freeze(['appoint', 'call_to_order', 'stand_with', 'ignore', 'declaration', 'general_strike']);
  function unrestStatus(Q, option) {
    const S = Q.S;
    if (UNREST_OPTIONS.indexOf(option) < 0) return no(L('Unknown option.', 'Nieznana opcja.'));
    if (UNREST_PAIRS[option]) {
      const pair = UNREST_PAIRS[option].pair;
      if (!rules.pairActive(S, pair[0], pair[1])) return no(L('Not open to PPS now.', 'Teraz to nie jest dostępne.'));
      // Once in the chapter: the card comes back whenever the mood rises again, and a repeated answer would hold off a coup for ever.
      return S.coup.pair_answers && S.coup.pair_answers[option] >= 0 ? no(L('PPS has already done it in this chapter.', 'PPS już to zrobiła w tym rozdziale.')) : OK;
    }
    if (option !== 'appoint') return OK;
    const inCabinet = S.cabinet && S.cabinet.status === 'active' && S.cabinet.partner_ids.indexOf('pps') >= 0;
    if (!inCabinet) return no(L('Only a cabinet with PPS can propose it.', 'Zaproponować to może tylko rząd z udziałem PPS.'));
    if ((S.actors.relations.pilsudski || 0) < UNREST.appoint.relation_needed) {
      return no(L('Piłsudski would refuse: our relations with him are not good enough.', 'Piłsudski odrzuci propozycję: nasze stosunki z nim nie są dość dobre.'));
    }
    return OK;
  }
  function unrestView(Q) {
    for (const option of UNREST_OPTIONS) Q['pl_unrest_' + option + '_why'] = unrestStatus(Q, option).reason || '';
  }
  function unrestChoose(Q, option) {
    const status = unrestStatus(Q, option);
    if (!status.available) throw new Error('unrestChoose: ' + option + ': ' + status.reason);
    const S = Q.S, t = Q.time, key = S.politics.due.polish_event_army_mood || ('army:t' + t);
    party.syncMirrors(Q);
    S.history.actions.push({t: t, action_id: 'coup.army_unrest.' + option, cost_t: 0});
    if (option === 'appoint') {
      const spec = UNREST.appoint;
      politics.applyImpulse(Q, 'army_unrest_appoint:' + key, -spec.relief, 'army_unrest');
      government.changeRelation(Q, 'pilsudski', spec.relation, 'army_unrest_appoint:' + key);
      moveLoyalty(S, forceOf(S, ARMY), 'loyalty_legal', 'loyalty_pils', spec.loyalty);
      government.factionReactions(Q, [{faction: 'pilsudczycy', dissent: spec.pilsudczycy}, {faction: 'centrum', dissent: spec.centrum},
        {faction: 'lewica', dissent: spec.lewica}], {id: 'army_unrest_appoint:' + key, kind: 'cabinet_policy', reverse: null});
      Q.pl_unrest_result = L('The cabinet entrusts Piłsudski with a high post in the army.<br>The pressure towards a coup clearly falls, and the Piłsudczycy in PPS are content.<br>' +
        'The Centre and the Left are displeased, and the army leans a little more towards Piłsudski.',
        'Rząd powierza Piłsudskiemu wysokie stanowisko w wojsku.<br>Presja na zamach wyraźnie spada, a piłsudczycy w PPS są zadowoleni.<br>' +
        'Centrum i Lewica są niezadowolone, a wojsko trochę bardziej sprzyja Piłsudskiemu.');
    } else if (option === 'call_to_order') {
      const spec = UNREST.call_to_order;
      politics.applyImpulse(Q, 'army_unrest_order:' + key, spec.pressure, 'army_unrest');
      government.changeRelation(Q, 'pilsudski', spec.relation, 'army_unrest_order:' + key);
      government.factionReactions(Q, [{faction: 'pilsudczycy', dissent: spec.pilsudczycy}], {id: 'army_unrest_order:' + key, kind: 'cabinet_policy', reverse: null});
      // Z — 1.64 (decision 7c of 5 XII 2026): a criticism of Piłsudski — we oppose the pressure of the military.
      Q.pl_unrest_result = L('PPS criticises Piłsudski and opposes the pressure that the military put on the government and the Sejm.<br>Piłsudski is irritated: relations with him worsen, and the pressure towards a coup rises a little.<br>' +
        'The Piłsudczycy in PPS are displeased.',
        'PPS krytykuje Piłsudskiego i wyraża sprzeciw wobec wywierania presji przez wojskowych na rząd i Sejm.<br>Piłsudski jest rozdrażniony: stosunki z nim się psują, a presja na zamach trochę rośnie.<br>' +
        'Piłsudczycy w PPS są niezadowoleni.');
    } else if (option === 'stand_with') {
      const spec = UNREST.stand_with;
      government.changeRelation(Q, 'pilsudski', spec.relation, 'army_unrest_stand_with:' + key);
      government.factionReactions(Q, [{faction: 'pilsudczycy', dissent: spec.pilsudczycy}, {faction: 'centrum', dissent: spec.centrum},
        {faction: 'lewica', dissent: spec.lewica}], {id: 'army_unrest_stand_with:' + key, kind: 'cabinet_policy', reverse: null});
      Q.pl_unrest_result = L('PPS publicly takes the side of the Marshal in his dispute with the government and the Sejm.<br>Relations with Piłsudski improve, and the Piłsudczycy in PPS are content.<br>' +
        'The Centre and the Left are displeased.',
        'PPS publicznie staje po stronie Marszałka w jego sporze z rządem i Sejmem.<br>Stosunki z Piłsudskim się poprawiają, a piłsudczycy w PPS są zadowoleni.<br>' +
        'Centrum i Lewica są niezadowolone.');
    } else if (option === 'declaration') {
      const spec = UNREST_PAIRS.declaration;
      S.coup.pair_answers = Object.assign({}, S.coup.pair_answers, {declaration: t});
      politics.applyImpulse(Q, 'army_unrest_declaration:' + key, -spec.relief, 'army_unrest');
      S.politics.democracy = Math.min(100, S.politics.democracy + spec.democracy);
      for (const club of ['jewish_rep', 'other_minorities_rep']) government.changeRelation(Q, club, spec.minorities, 'army_unrest_declaration:' + key);
      Q.pl_unrest_result = L('PPS and the clubs of the minorities declare together that they will defend the Sejm and the constitution.<br>' +
        'The officers calm down a little, democracy grows stronger, and our relations with the minorities improve.',
        'PPS i kluby mniejszości wspólnie oświadczają, że obronią Sejm i konstytucję.<br>Oficerowie trochę się uspokajają, demokracja się wzmacnia, a stosunki z mniejszościami się poprawiają.');
    } else if (option === 'general_strike') {
      const spec = UNREST_PAIRS.general_strike;
      S.coup.pair_answers = Object.assign({}, S.coup.pair_answers, {general_strike: t});
      politics.applyImpulse(Q, 'army_unrest_general_strike:' + key, -spec.relief, 'army_unrest');
      if (politics.rightMobilise) politics.rightMobilise(Q, spec.right, 'army_unrest_general_strike:' + key);
      government.changeRelation(Q, 'pilsudski', spec.pilsudski, 'army_unrest_general_strike:' + key);
      Q.pl_unrest_result = L('PPS declares that the workers will answer a coup with a general strike, and the Milicja stands ready.<br>' +
        'The officers think twice, so the unrest in the army falls, but the right is stirred and Piłsudski is irritated.',
        'PPS ogłasza, że na zamach robotnicy odpowiedzą strajkiem generalnym, a Milicja jest w gotowości.<br>' +
        'Oficerowie się zastanawiają, więc niepokój w wojsku maleje, ale prawica się burzy, a Piłsudski jest rozdrażniony.');
    } else {
      Q.pl_unrest_result = L('PPS waves it off. Nothing changes.', 'PPS macha na to ręką. Nic się nie zmienia.');
    }
    armyMoodSeen(Q);
    party.writeMirrors(Q);
    return option;
  }

  // ---- Views for the scenes ---------------------------------------------------------------------------------

  // Z — 1.62 (the user's decisions of 5 XII 2026): the police are no longer described in the top bar, on the card „Policja” or in the
  // status line; their capacity, command and lawfulness had no effect in the game (the panel left the State tab in 1.61).

  // Z — 1.02 (the user's decisions of 7 XI 2026): the card „Piłsudski i wojsko” from curbing his influence to the independent
  // inspectorate; the premiership and the refusal left the card (their rules stay for older games). P: the numbers are game values.
  // Z — 1.23 (the user's play notes of 22 XI 2026): keeping the present order is the same as doing nothing, and the cult of the
  // Legions left the card.
  const PILS_OPTIONS = Object.freeze(['subordinate', 'military_function', 'inspectorate']);
  const SUBORDINATE = Object.freeze({forces: [ARMY], loyalty: 0.05, relation: -15, pilsudczycy: 10});

  function pilsOptionStatus(Q, option) {
    const S = Q.S;
    if (option === 'military_function' || option === 'inspectorate') return concessionStatus(Q, option);
    if (pilsClosedReason(S)) return no(pilsClosedReason(S));
    if (!pilsCardAvailable(Q)) return no(L('Needs PPS in the cabinet with Military Affairs; toleration or a party line are not enough.', 'Wymaga PPS w gabinecie z resortem Spraw Wojskowych; tolerowanie ani linia partii nie wystarczą.'));
    if (!inCrisis(S) && !rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    if (option === 'subordinate') {
      return SUBORDINATE.forces.some(id => forceOf(S, id).loyalty_pils > 0.001) ? OK :
        no(L('The army no longer leans towards Piłsudski.', 'Wojsko nie sprzyja już Piłsudskiemu.'));
    }
    return no(L('Unknown option.', 'Nieznana opcja.'));
  }

  function pilsChoose(Q, option) {
    if (option === 'military_function' || option === 'inspectorate') {
      const out = concessionChoose(Q, option);
      if (option === 'inspectorate') pilsObjections(Q, option);
      return out;
    }
    const status = pilsOptionStatus(Q, option);
    if (!status.available) throw new Error('pilsChoose: ' + option + ': ' + status.reason);
    const S = Q.S, t = Q.time;
    party.syncMirrors(Q);
    if (!inCrisis(S)) rules.commitMainAction(Q, 'government.pils_agreement.' + option, {option: option});
    else S.history.actions.push({t: t, action_id: 'government.pils_agreement.' + option, cost_t: 0});
    if (option === 'subordinate') {
      for (const id of SUBORDINATE.forces) moveLoyalty(S, forceOf(S, id), 'loyalty_pils', 'loyalty_legal', SUBORDINATE.loyalty);
      government.changeRelation(Q, 'pilsudski', SUBORDINATE.relation, 'pils_subordinate:t' + t);
      government.factionReactions(Q, [{faction: 'pilsudczycy', dissent: SUBORDINATE.pilsudczycy}], {id: 'pils_subordinate:t' + t, kind: 'cabinet_policy', reverse: null});
      // Z — 1.03 (decision 1A of the coup audit): the subordination settles the open military cases, so they no longer feed the
      // pressure; breaking an agreement with Piłsudski opens a new one (16.7).
      for (let open = politics.openMilitaryCase(S); open; open = politics.openMilitaryCase(S)) politics.closeCase(Q, open.id, 'subordinate:t' + t);
      const broke = breakAgreement(Q, 'the army subordinated to the minister and the Sejm');
      Q.pl_pils_result = L('The army answers to the minister and the Sejm: Piłsudski loses his say in the nominations, and the army leans less towards him. ' +
        'The Piłsudczycy in PPS rebel (+' + SUBORDINATE.pilsudczycy + ') and relations with Piłsudski worsen (−' + Math.abs(SUBORDINATE.relation) + ').' +
        (broke ? ' The agreement with him is broken: the pressure towards a coup rises.' : ''),
        'Wojsko odpowiada przed ministrem i Sejmem: Piłsudski traci wpływ na nominacje, a wojsko słabiej mu sprzyja. Piłsudczycy w PPS ' +
        'się burzą (+' + SUBORDINATE.pilsudczycy + '), a stosunki z Piłsudskim się psują (−' + Math.abs(SUBORDINATE.relation) + ').' +
        (broke ? ' Porozumienie z nim zostaje zerwane: presja na zamach rośnie.' : ''));
      pilsObjections(Q, option);
    }
    party.writeMirrors(Q);
    return {option: option};
  }

  // The partners of the cabinet react to the two decisions that move the army furthest (Z — Koalicja, REFORM_STANCES).
  function pilsObjections(Q, option) {
    const objections = government.applyReformObjections(Q, 'pils_agreement.' + option, null);
    if (objections.length) {
      Q.pl_pils_result = (Q.pl_pils_result || '') + ' ' + objections.map(o => L(government.partyWords(o.party) + ' objects: tension +' + o.delta + '.',
        'Sprzeciw: ' + government.partyWords(o.party) + '; spory w koalicji się zaostrzają (+' + o.delta + ').')).join(' ');
    }
    return objections;
  }

  function pilsView(Q) {
    const S = Q.S, a = pilsAgreement(S);
    for (const option of PILS_OPTIONS) {
      Q['pl_pils_' + option + '_why'] = pilsOptionStatus(Q, option).reason;
      Q['pl_pils_' + option + '_coalition'] = government.reformObjectionText(Q, 'pils_agreement.' + option);
    }
    Q.pl_pils_line = L('Relations with Piłsudski: ' + fmt(S.actors.relations.pilsudski || 0) + '. ' +
      (a && a.status === 'active' ? 'Current agreement: ' + concessionName(a.variant) + (a.execution_started_at === null ? ', not yet executed.' :
        ', executed since ' + dateOf(a.execution_started_at) + ', review ' + dateOf(a.review_at) + '.') : 'No agreement in force.') +
      (inCrisis(S) ? ' The coup is in its political crisis: an answer now costs no action.' : ''),
      'Stosunki z Piłsudskim: ' + fmt(S.actors.relations.pilsudski || 0) + '. ' +
      (a && a.status === 'active' ? 'Obecne porozumienie: ' + concessionName(a.variant) + (a.execution_started_at === null ? ', jeszcze niewykonane.' :
        ', wykonywane od ' + rules.monthYear(a.execution_started_at, 'gen') + ', przegląd w ' + rules.monthYear(a.review_at, 'loc') + '.') :
        'Brak obowiązującego porozumienia.') + (inCrisis(S) ? ' Zamach jest w fazie kryzysu politycznego: odpowiedź nie kosztuje teraz akcji.' : '')) +
      ' ' + projects.poolLine(Q);
    Q.pl_pils_result = '';
  }

  // Z — 1.58: the card „Piłsudski premierem” (premierCardAvailable).
  function premierView(Q) {
    Q.pl_pils_premier_why = concessionStatus(Q, 'pils_premier').reason;
    Q.pl_pils_result = '';
  }

  // The candidate of 16.7 in the formation of 8.8: an agreed, not yet executed premiership (read by the government
  // module from S.agreements, so the formation needs no new dependency).
  function premierAwaiting(S) {
    const a = pilsAgreement(S);
    return !!a && a.status === 'active' && a.variant === 'pils_premier' && a.execution_started_at === null;
  }

  // Only what PPS can know (16.8.1): the recognised interval, never the true loyalty or the capacity it gives.
  // Stage 8 (decision 3A): the Defense page of the Status shows what the Polish game counts, and of the army only what
  // PPS knows: Milicja PPS or the AS with its legal status, the police, and the four groups with the known interval of
  // their loyalty to Piłsudski. The German militias and forces of the inherited page are not shown.
  function defenseView(Q) {
    const S = Q.S, m = S.militia, P = S.politics;
    const ban = Object.keys(P.restrictions || {}).map(id => P.restrictions[id]).filter(r => r.kind === 'militia_ban' && r.status === 'active')[0];
    Q.pl_def_militia_name = m.stage === 2 ? 'Akcja Socjalistyczna' : 'Milicja PPS';
    const level = party.militiaLevel(m);
    Q.pl_def_militia = L(m.strength + ' organised members; training level ' + level + ' of 5.',
      m.strength + ' zorganizowanych członków; wyszkolenie ' + ['bardzo słabe', 'słabe', 'przeciętne', 'dobre', 'bardzo dobre'][Math.max(0, Math.min(4, level - 1))] + '.');
    Q.pl_def_legal = ban ? L('banned by the cabinet since ' + dateOf(ban.imposed_at) + (ban.lawful ? ' (a lawful restriction after proven violence)' :
      ' (an unlawful restriction)'), 'zakazana przez gabinet od ' + rules.monthYear(ban.imposed_at, 'gen') +
      (ban.lawful ? ' (legalne ograniczenie po udowodnionej przemocy)' : ' (bezprawne ograniczenie)')) :
      L('legal', 'legalna');
    // Z — 1.03 (decision 4A of 7 XI 2026): the army in words, without numbers.
    Q.pl_def_army = armyWords(S);
    Q.pl_def_forces = Q.pl_def_army;
    Q.pl_def_note = L('PPS knows the mood of the officers only from reports; the assessment of the forces on the Party agenda gives a surer picture.',
      'PPS zna nastroje oficerów tylko z doniesień; ocena sił w agendzie partii daje pewniejszy obraz.');
    const a = pilsAgreement(S);
    Q.pl_def_agreement = a && a.status === 'active' ? L('Agreement with Piłsudski: ' + concessionName(a.variant) +
      (a.execution_started_at === null ? ' (not yet executed).' : ', review ' + dateOf(a.review_at) + '.'), 'Porozumienie z Piłsudskim: ' +
      concessionName(a.variant) + (a.execution_started_at === null ? ' (jeszcze niewykonane).' : ', przegląd w ' + rules.monthYear(a.review_at, 'loc') + '.')) : '';
    Q.pl_def_crisis = S.coup.phase === 'political_crisis' ? L('Political crisis: preparations for a coup are reported.',
      'Kryzys polityczny: napływają doniesienia o przygotowaniach do zamachu.') : '';
    // The Defense tab of the sidebar shows the same facts one per line with a bold label (Z — 0.55); the combined
    // lines above stay for the Library.
    Q.pl_def_members = String(m.strength);
    // Z — 0.89: the training in levels; the condition and the attachment of the Milicja left the game.
    Q.pl_def_efficiency = L('level ' + level + '\u00a0of\u00a05', 'poziom ' + level + '\u00a0z\u00a05');
  }

  function statusLine(Q) {
    const S = Q.S;
    const warning = S.coup.phase === 'political_crisis' ? L('Political crisis: preparations for a coup are reported. ',
      'Kryzys polityczny: napływają doniesienia o przygotowaniach do zamachu. ') : '';
    const a = pilsAgreement(S);
    // Z — 1.03 (decision 4A): the army in words.
    return warning + L(armyWords(S) +
      (a && a.status === 'active' ? ' Agreement with Piłsudski: ' + concessionName(a.variant) + (a.execution_started_at === null ? ' (not yet executed).' :
        ', review ' + dateOf(a.review_at) + '.') : ''),
      armyWords(S) +
      (a && a.status === 'active' ? ' Porozumienie z Piłsudskim: ' + concessionName(a.variant) + (a.execution_started_at === null ?
        ' (jeszcze niewykonane).' : ', przegląd w ' + rules.monthYear(a.review_at, 'loc') + '.') : ''));
  }

  // ---- Z — 1.97 (the decisions of 16–17 XII 2026; docs/POLISH_CHAPTER3_4_OUTLINE.md): chapter III, January 1931 – May 1935 -----------------
  // The skeleton of the chapter: the entry from the balance of chapter II (the months left of 1930 pass without a decision of the month), the
  // opening page, the crisis whose depth depends on the policy of the government (rule 1), the voters who leave the governing parties in the
  // crisis and come back when it eases (rule 2), the turnout at an election of the chapter (rule 3), May Day every year and the end at the death
  // of Piłsudski on 12 V 1935 (PolishInstitutions.endChapterIfDue). The numbers are game values (P; PL-CARDS-1.97).
  const C3_START = rules.timeOf(1931, 1);
  const C3_END = rules.timeOf(1935, 5);
  const thirdChapter = S => !!(S && S.chapter && rules.chapterNumber(S) === 3);
  const c3Record = S => (S && S.chapter_three && S.chapter_three.number === 3 ? S.chapter_three : null);
  const clubOf = (S, id) => (S.parliament.clubs || []).filter(c => c.id === id).reduce((n, c) => n + c.seats, 0);

  // Who governs: the camp of Piłsudski (strong with a majority of its own in the Sejm), the right, PPS (in the cabinet or backing it from
  // outside) or another cabinet.
  function chapterThreeRegime(S) {
    const c = S.cabinet;
    if (!c) return 'other';
    if (c.sanacja) return 'camp';
    if (c.party === 'pps' || c.pps_mode === 'member' || c.pps_mode === 'external_support') return 'pps';
    if (c.party === 'zln' || (c.partner_ids || []).indexOf('zln') >= 0) return 'right';
    return 'other';
  }
  const campStrong = S => clubOf(S, 'bbwr') * 2 > (S.parliament.clubs || []).reduce((n, c) => n + c.seats, 0);

  // Rule 1: the same pressure of the crisis for everyone. The output falls hardest until the autumn of 1932, less until the summer of 1933,
  // then grows a little and from the summer of 1934 more; the pressure of 1930 ends in December 1930.
  const C3_SHOCKS = Object.freeze([
    {id: 'crisis_1931_32', from: rules.timeOf(1930, 12), to: rules.timeOf(1932, 10), value: -2.0},
    {id: 'crisis_1932_33', from: rules.timeOf(1932, 10), to: rules.timeOf(1933, 7), value: -0.8},
    {id: 'revival_1933_34', from: rules.timeOf(1933, 7), to: rules.timeOf(1934, 7), value: 0.2},
    {id: 'revival_1934_35', from: rules.timeOf(1934, 7), to: null, value: 0.9},
  ]);
  function installCrisis(S, now) {
    const E = S.economy;
    if (!E || !Array.isArray(E.shocks) || E.shocks.some(s => s.id === 'chapter_three:' + C3_SHOCKS[0].id)) return;
    const from = Math.max(rules.timeOf(1930, 12), now);
    for (const s of E.shocks) if (s.id === 'depression_1930:output' && (s.ends_at === null || s.ends_at > from)) s.ends_at = from;
    for (const x of C3_SHOCKS) {
      if (x.to !== null && x.to <= from) continue;
      E.shocks.push({condition: null, source_status: 'P', id: 'chapter_three:' + x.id, channel: 'output', value: x.value,
        starts_at: Math.max(x.from, from), ends_at: x.to});
    }
  }
  // The policy of a government that is not ours: the camp cuts the orders of the state until the end of 1932 and starts small public works
  // from April 1933; the right cuts them longer, until the end of 1933. The projects act more strongly from 1931: a unit of public works lowers
  // unemployment by half a point instead of a quarter, and the public orders give half as much again. When PPS governs, its own projects decide.
  const C3_POLICY = Object.freeze({
    camp: [{from: rules.timeOf(1931, 1), to: rules.timeOf(1933, 1), orders: -0.25}, {from: rules.timeOf(1933, 4), to: null, units: 2, output: 0.3}],
    right: [{from: rules.timeOf(1931, 1), to: rules.timeOf(1934, 1), orders: -0.35}],
  });
  const C3_WORKS_BOOST = 2, C3_ORDERS_BOOST = 1.5;
  function chapterThreeInputs(Q, t, inputs) {
    const S = Q.S;
    if (!lateChapter(S) || !inputs) return inputs;
    inputs.works_units = (inputs.works_units || 0) * C3_WORKS_BOOST;
    inputs.orders_output_pp = (inputs.orders_output_pp || 0) * C3_ORDERS_BOOST;
    const regime = chapterThreeRegime(S);
    // Z — 2.10 (decision 7A): in chapter IV also the investments of the sanacja (C4_POLICY).
    for (const row of (C3_POLICY[regime] || []).concat(fourthChapter(S) ? C4_POLICY[regime] || [] : [])) {
      if (t < row.from || (row.to !== null && t >= row.to)) continue;
      inputs.orders_output_pp += row.orders || 0;
      inputs.works_units = (inputs.works_units || 0) + (row.units || 0);
      inputs.works_output_pp = (inputs.works_output_pp || 0) + (row.units || 0) * (row.output || 0);
    }
    // Z — 1.98: the party and the unions in the crisis, the steps of our plan on the crisis and the shared work of the unions, not cut by a deficit.
    settleCrisisOrganisations(Q, t);
    // Z — 1.99: the prime minister of the camp for the next month (decision 2A).
    campPremier(Q, t + 1);
    // Z — 2.10: in chapter IV the name of the party of the sanacja (5A) and the elections under the new constitution (6A).
    if (fourthChapter(S)) { campNameMonth(Q, t + 1); c4Elections(Q, t + 1); chapterFourMonth(Q, t + 1); }
    planInputs(S, t, inputs);
    unionInputs(S, t, inputs);
    // Z — 1.99: the public works won on the card „Warunki poparcia” and the plants of the event „Kryzys finansowy”.
    termsInputs(S, t, inputs);
    financeInputs(S, t, inputs);
    return inputs;
  }

  // Rule 2: once a month, a twelfth of the yearly share. Above 20% of unemployment the governing parties always lose voters — 12% a year
  // while it rises, 8% while it stands, 4% while it falls; up to 20% they lose 4% (8% above 12%) while it rises, nothing while it stands, and
  // win back 5% (10% when it falls fast) while it falls. Prices that rise very fast count as rising unemployment. The voters who leave go a
  // quarter to the extreme of their group, a quarter to the democratic left in opposition and the rest across the opposition; the petty
  // bourgeoisie and the landowners have no left, so half go to the nationalists; when PPS governs, also from outside, 60% go to the extreme.
  const C3_FLAT = 0.15, C3_FAST = 0.9, C3_PRICES = 2;
  const C3_KPP = Object.freeze({speed: 0.6, under_pps: 1.5, high: 0.06, middle: 0.03, return_slow: 0.12, return_fast: 0.25, extreme_under_pps: 0.6});
  const c3Red = cell => cell.employment === 'unemployed' || cell.class_id === 'workers' || (cell.identity_id !== 'polish' && cell.class_id === 'rural');
  const c3Left = cell => (cell.employment === 'unemployed' || cell.class_id === 'workers' || cell.class_id === 'new_middle' ? 'pps' :
    cell.class_id === 'rural' ? 'psl_wyzwolenie' : null);
  // Strong unions keep the workers of PPS: then half as many leave it for the KPP.
  const unionsStrong = S => !!S.unions && ['industry', 'rail', 'farm_labour'].every(b => S.unions[b]) &&
    ['industry', 'rail', 'farm_labour'].reduce((n, b) => n + S.unions[b].reach, 0) / 3 >= 50;
  function chapterThreeTrend(E) {
    const h = E.history, a = h[h.length - 1].unemployment, b = h[Math.max(0, h.length - 4)].unemployment, d = a - b;
    const up = d > C3_FLAT || (E.inflation_m || 0) >= C3_PRICES, down = !up && d < -C3_FLAT;
    const yearly = a >= 20 ? (up ? 0.12 : down ? 0.04 : 0.08) : up ? (a >= 12 ? 0.08 : 0.04) : down ? (d < -C3_FAST ? -0.10 : -0.05) : 0;
    return {unemployment: a, change: d, up: up, down: down, fast: d < -C3_FAST, fraction: yearly / 12};
  }
  function chapterThreeWeights(Q) {
    const S = Q.S, economy = globalThis.PolishEconomy, w = economy.responsibilityWeights(S, Q.parties);
    if (S.cabinet && S.cabinet.sanacja && Q.parties.indexOf('bbwr') >= 0) w.bbwr = 1;
    return w;
  }
  function chapterThreeVoters(Q, t) {
    const S = Q.S, E = S.economy, electorate = globalThis.PolishElectorate;
    if (!lateChapter(S) || !electorate || !electorate.hasCells(S) || !E || !E.history || !E.history.length) return null;
    const trend = chapterThreeTrend(E), f = trend.fraction, w = chapterThreeWeights(Q);
    const ps = S.society.parties, gov = ps.filter(p => w[p] > 0), opp = ps.filter(p => !(w[p] > 0));
    const ours = w.pps > 0, kppGoverns = w.kpp > 0, strong = unionsStrong(S), a = trend.unemployment, down = trend.down;
    // Z — 1.98: the plan of savings and „Zaostrzamy kurs” change how fast our workers leave for the KPP.
    const kppFromPps = ppsToKpp(S, t), drain = vetoDrain(S, t);
    const total = S.society.cells.reduce((n, c) => n + c.mass, 0);
    const share = p => S.society.cells.reduce((n, c) => n + c.mass * (c.propensity[p] || 0), 0) / total;
    const before = {};
    for (const p of gov) before[p] = share(p);
    for (const cell of S.society.cells) {
      const v = cell.propensity;
      let left = c3Left(cell);
      if (left && w[left] > 0) left = null;
      let ex = c3Red(cell) ? 'kpp' : 'zln';
      if (cell.identity_id !== 'polish' && ex === 'zln') ex = null;
      if (ex && w[ex] > 0) ex = null;
      if (f > 0 && gov.length) {
        let m = 0;
        // Z — 2.02: for a year after a step of our plan lapsed, our voters leave half as fast again (vetoDrain).
        for (const p of gov) { const x = f * w[p] * (p === 'pps' ? drain : 1) * (v[p] || 0); v[p] -= x; m += x; }
        // The rest is shared by the opposition as it stood before the extreme and the left took their parts.
        const held = opp.map(p => v[p] || 0), pool = held.reduce((n, x) => n + x, 0);
        const toEx = ex ? m * (ours ? C3_KPP.extreme_under_pps : left ? 0.25 : 0.5) : 0, toLeft = left ? m * 0.25 : 0;
        const rest = m - toEx - toLeft;
        if (pool > 0) opp.forEach((p, i) => { v[p] = (v[p] || 0) + rest * held[i] / pool; });
        else if (rest > 0 && opp.length) v[opp[0]] = (v[opp[0]] || 0) + rest;
        if (ex) v[ex] += toEx;
        if (left) v[left] += toLeft;
      } else if (f < 0 && gov.length) {
        const need = gov.reduce((n, p) => n - f * w[p] * (v[p] || 0), 0), held = gov.reduce((n, p) => n + w[p] * (v[p] || 0), 0);
        if (held > 0) {
          const fromEx = ex ? Math.min(need * 0.7, (v[ex] || 0) * 0.5) : 0;
          if (ex) v[ex] -= fromEx;
          const pool = opp.reduce((n, p) => n + (v[p] || 0), 0);
          const rest = pool > 0 ? Math.min(need - fromEx, pool) : 0;
          if (pool > 0) for (const p of opp) v[p] -= rest * (v[p] || 0) / pool;
          for (const p of gov) v[p] += (fromEx + rest) * w[p] * (v[p] || 0) / held;
        }
      }
      // The workers and the unemployed of every party turn to the KPP in a deep crisis; calm takes its new voters back.
      if (c3Red(cell) && !kppGoverns) {
        const others = ps.filter(p => p !== 'kpp');
        if (a < 20 && down) {
          const x = (v.kpp || 0) * (trend.fast ? C3_KPP.return_fast : C3_KPP.return_slow) / 12, q = others.reduce((n, p) => n + (v[p] || 0), 0);
          if (x > 0 && q > 0) { v.kpp -= x; for (const p of others) v[p] += x * (v[p] || 0) / q; }
        } else {
          const base = C3_KPP.speed * (ours ? C3_KPP.under_pps : 1) * (a >= 20 ? C3_KPP.high : a >= 12 ? C3_KPP.middle : 0) * (down ? 0.5 : 1) / 12 *
            (cell.employment === 'unemployed' ? 2 : 1);
          if (base > 0) {
            let gone = 0;
            for (const p of others) { const x = base * (p === 'pps' ? (strong ? 0.5 : 1) * kppFromPps : 1) * (v[p] || 0); v[p] -= x; gone += x; }
            const toPps = left === 'pps' ? 0.5 * gone : 0;
            v.kpp = (v.kpp || 0) + gone - toPps;
            if (toPps) v.pps += toPps;
          }
        }
      }
      for (const p of ps) if (!(v[p] > 1e-12)) v[p] = 0;
    }
    electorate.writeClassMirrors(Q);
    // The record of the month page (PolishParty.climateNotices) has the shape of PolishEconomy.settleGovernmentClimate.
    const moved = {}, responsible = {};
    for (const p of gov) { moved[p] = share(p) - before[p]; responsible[p] = w[p]; }
    const prev = E.climate || null, sign = f > 0 ? -1 : f < 0 ? 1 : 0;
    const key = Object.keys(responsible).sort().map(p => p + ':' + responsible[p]).join(',') + '|' + (S.cabinet ? S.cabinet.id : '');
    const began = sign !== 0 && (!prev || prev.sign !== sign || prev.key !== key);
    E.climate = {t: t, kind: f > 0 ? 'crisis' : f < 0 ? 'good' : 'neutral', factor: -12 * f, sign: gov.length ? sign : 0, key: key, began: began,
      weights: responsible, moved: moved, chapter_three: {unemployment: round(a, 2), change: round(trend.change, 2)}};
    const reading = E.history.filter(r => r.t === t).slice(-1)[0];
    if (reading) reading.climate = copy(E.climate);
    return E.climate;
  }

  // Rule 3: an election of chapter III with a turnout below 55% costs the governing parties 1% of their voters for each point below (at most
  // 15%); above 75% they win 1% for each point above (at most 10%). Once, when the result is certified; there is no new indicator.
  const C3_TURNOUT = Object.freeze({low: 0.55, high: 0.75, per_point: 0.01, max_loss: 0.15, max_gain: 0.10});
  function chapterThreeTurnout(Q, result) {
    const S = Q.S, electorate = globalThis.PolishElectorate;
    if (!lateChapter(S) || !result || typeof result.turnout !== 'number' || !electorate || !electorate.hasCells(S)) return null;
    const x = result.turnout, T3 = C3_TURNOUT;
    const fraction = x < T3.low ? Math.min(T3.max_loss, (T3.low - x) * 100 * T3.per_point) :
      x > T3.high ? -Math.min(T3.max_gain, (x - T3.high) * 100 * T3.per_point) : 0;
    if (!fraction) return null;
    const moved = electorate.shiftResponsible(S, chapterThreeWeights(Q), fraction);
    electorate.writeClassMirrors(Q);
    result.turnout_effect = {fraction: round(fraction, 4), moved: copy(moved)};
    S.history.reasons.push({t: Q.time, kind: 'chapter_three_turnout', result_id: result.id, turnout: x, fraction: round(fraction, 4)});
    return result.turnout_effect;
  }

  // ---- The entry --------------------------------------------------------------------------------------------------------------------------
  function chapterThreeEnter(Q) {
    const S = Q.S;
    if (c3Record(S)) return S.chapter_three;
    if (!S.chapter || rules.chapterNumber(S) !== 2 || S.chapter.status !== 'ended') throw new Error('chapterThreeEnter: chapter II has not ended');
    const now = Q.time, regime = chapterThreeRegime(S);
    S.chapter_two_closed = S.chapter;
    S.chapter = {status: 'active', reason: null, trigger_id: null, report: null, unemployment_bill: null, number: 3,
      initiatives: projects.chapterInitiatives(S.chapter_two_closed)};
    const record = {number: 3, entered_at: now, started_at: Math.max(now, C3_START), regime: regime, camp_strong: regime === 'camp' && campStrong(S),
      opening_seen: false, mayday: {}, pilsudski: null};
    S.chapter_three = record;
    // Z — 1.98: the trade unionists form at once when the unions of PPS are already strong (PolishParty.createUnionists).
    if (party.unionistsDue(S) && party.createUnionists(Q)) record.unionists_at = now;
    installCrisis(S, now);
    // Z — 2.03 (decision 8A of 20 XII 2026): the Senate in office is counted again with the bonus of the largest list (PolishInstitutions).
    if (globalThis.PolishInstitutions && globalThis.PolishInstitutions.recomposeSenate) globalThis.PolishInstitutions.recomposeSenate(Q);
    // Z — 1.99: the prime minister of the camp at the entry (decision 2A).
    campPremier(Q, now);
    S.history.reasons.push({t: now, kind: 'chapter_three', regime: regime});
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    return record;
  }
  // The months left of 1930 pass without a decision of the month: the page commits an empty action and the month is settled as usual.
  function chapterThreeMonthDue(Q) {
    const S = Q.S;
    return thirdChapter(S) && S.chapter.status === 'active' && !!c3Record(S) && Q.time < C3_START;
  }
  function chapterThreePassMonth(Q) {
    if (!chapterThreeMonthDue(Q)) throw new Error('chapterThreePassMonth: no month to pass');
    // A page loaded again finds its month already committed.
    const pending = Q.S.turn.pending;
    if (pending && pending.phase === 'committed') return pending;
    if ((Q.month_actions || 0) >= 1) return null;
    return rules.commitMainAction(Q, 'chapter_three.month', {resource_cost: {R: 0}});
  }
  // The pages of the entry: the months of 1930, the opening, then month-by-month play; after the balance, chapter IV in preparation.
  function chapterThreeNext(Q) {
    const S = Q.S;
    if (!S || !S.chapter) return 'wait';
    if (rules.chapterNumber(S) === 2 && S.chapter.status === 'ended') chapterThreeEnter(Q);
    // Z — 2.10: after the balance of chapter III comes chapter IV (chapterFourNext).
    if (rules.chapterNumber(S) >= 4) return 'four';
    if (!thirdChapter(S)) return 'wait';
    if (S.chapter.status === 'ended') return 'four';
    if (chapterThreeMonthDue(Q)) return 'month';
    if (!S.chapter_three.opening_seen) return 'opening';
    return 'play';
  }
  // The opening goes before ordinary play but after the Marshal of a new Sejm and the urgent events (PolishInstitutions.route).
  function chapterThreeEntryDue(Q) {
    const S = Q.S, record = c3Record(S);
    return thirdChapter(S) && S.chapter.status === 'active' && !!record && (!record.opening_seen || Q.time < C3_START);
  }
  function chapterThreeOpeningView(Q) {
    const S = Q.S, record = c3Record(S), regime = chapterThreeRegime(S), c = S.cabinet, camp = campName(S);
    if (record) { record.regime = regime; record.camp_strong = regime === 'camp' && campStrong(S); }
    const mode = c ? c.pps_mode : 'opposition';
    const pm = c ? (c.pm_name || '') : '';
    Q.pl_c3_intro = L('The world crisis has reached Poland: factories close, the prices of grain fall, and unemployment grows month by month. The third chapter lasts until May 1935.',
      'Światowy kryzys dotarł do Polski: fabryki stają, ceny zboża spadają, a bezrobocie rośnie z miesiąca na miesiąc. Trzeci rozdział trwa do maja 1935 roku.');
    let gov;
    if (regime === 'camp') {
      gov = (record && record.camp_strong ? L('The camp of Piłsudski governs with a majority of ' + camp + ' in the Sejm', 'Sanacja rządzi, mając w Sejmie większość ' + camp) :
        L('The camp of Piłsudski governs without a majority of its own in the Sejm', 'Sanacja rządzi bez własnej większości w Sejmie')) +
        (mode === 'member' ? L(', and PPS sits in its cabinet.', ', a PPS zasiada w jego rządzie.') : mode === 'external_support' ? L(', and PPS backs it from outside.', ', a PPS popiera go z zewnątrz.') :
          L(', and PPS is in opposition.', ', a PPS jest w opozycji.')) +
        // Z — 1.99 (decision 2A): the prime minister of the camp.
        (pm ? L(' The prime minister is ' + pm + '.', ' Premierem jest ' + pm + '.') : '');
    } else if (regime === 'pps') {
      gov = c && c.party === 'pps' ? L('PPS governs, and its premier ' + pm + ' will answer for the crisis.', 'PPS rządzi, a jej premier ' + pm + ' odpowie za kryzys.') :
        mode === 'member' ? L('PPS sits in the cabinet of ' + pm + ' and will answer for the crisis with it.', 'PPS zasiada w rządzie, na którego czele stoi ' + pm + ', i odpowie za kryzys razem z nim.') :
          L('PPS backs the cabinet of ' + pm + ' from outside and will answer for the crisis with it.', 'PPS popiera z zewnątrz rząd, na którego czele stoi ' + pm + ', i odpowie za kryzys razem z nim.');
    } else if (regime === 'right') {
      gov = L('The right governs, and PPS is in opposition. ' + DMOWSKI_TEXT[0], 'Rządzi prawica, a PPS jest w opozycji. ' + DMOWSKI_TEXT[1]);
    } else {
      gov = L('The cabinet of ' + pm + ' governs, and PPS is in opposition.', 'Rządzi gabinet, na którego czele stoi ' + pm + ', a PPS jest w opozycji.');
    }
    Q.pl_c3_government = gov;
    Q.pl_c3_unionists = party.unionistsHere(S) ? UNIONISTS_SENTENCE() : '';
    Q.pl_c3_voters = regime === 'pps' ?
      L('Voters turn away from the governing parties while unemployment grows; if it falls, they come back.', 'Wyborcy odwracają się od partii rządzących, gdy bezrobocie rośnie; gdy spada, wracają.') :
      L('Voters turn away from the governing parties while unemployment grows, and part of them come to us; the communists gain among the workers.',
        'Wyborcy odwracają się od partii rządzących, gdy bezrobocie rośnie, a część z nich przychodzi do nas; wśród robotników zyskują komuniści.');
  }
  function chapterThreeOpeningDone(Q) {
    const record = c3Record(Q.S);
    if (record && !record.opening_seen) record.opening_seen = Q.time;
    return record;
  }

  // ---- Z — 2.10 (stage 7 of chapters III–IV; the user's decisions 1A–7A of 27 XII 2026): chapter IV, June 1935 – August 1939 --------------
  // The skeleton of the chapter: the entry from the balance of chapter III (the month of May 1935 passes without a decision of the month, as the
  // months of 1930 before chapter III), the opening page, and the end after August 1939 with its balance and the epilogue in preparation
  // (PolishInstitutions.endChapterFourIfDue). After a victorious revolution Soviet Poland is in preparation instead. The rules of chapter III
  // that are not tied to the years of the crisis go on (decision 2A: lateChapter, lateOpen); their records stay in S.chapter_three.
  const C4_START = rules.timeOf(1935, 6);
  const C4_END = rules.timeOf(1939, 9);
  const fourthChapter = S => !!(S && S.chapter && rules.chapterNumber(S) === 4);
  // The cards of chapter III that go on in chapter IV speak of the sanacja instead of Piłsudski (the instrumental case in Polish).
  const withPils = S => (fourthChapter(S) ? L('the sanacja', 'sanacją') : L('Piłsudski', 'Piłsudskim'));
  const c4Record = S => (S && S.chapter_four && S.chapter_four.number === 4 ? S.chapter_four : null);
  const lateChapter = S => thirdChapter(S) || fourthChapter(S);
  // The cards of chapter III wait in chapter IV for its opening page.
  const lateOpen = S => lateChapter(S) && S.chapter.status === 'active' && !!c3Record(S) && !!S.chapter_three.opening_seen &&
    (!fourthChapter(S) || (!!c4Record(S) && !!S.chapter_four.opening_seen));
  // Assumption of the plan of 27 XII 2026: the agreements made with Piłsudski himself end with his death; those with the cabinet of the
  // sanacja go on. A cabinet that he led himself under such an agreement falls, unless it is a cabinet of the sanacja, whose next premier
  // follows (campPremier).
  function pilsudskiDies(Q) {
    const S = Q.S, a = pilsAgreement(S), out = {agreement: null, cabinet: null};
    if (S.actors.pilsudski) S.actors.pilsudski.died_at = rules.timeOf(1935, 5);
    if (a && a.status === 'active') {
      a.status = 'expired';
      a.ended_at = Q.time;
      a.history.push({t: Q.time, kind: 'pilsudski_death'});
      out.agreement = a.variant;
    }
    const c = S.cabinet;
    if (c && c.status === 'active' && c.pm === 'pilsudski' && !c.sanacja) {
      government.cabinetFalls(Q, 'pilsudski_death');
      out.cabinet = 'fell';
    }
    return out;
  }
  // Decision 5A with the user's note: in opposition the party of the sanacja is called ZNR, as in chapter II; while the sanacja governs it is
  // „Sanacja” from November 1935, after BBWR was dissolved on 30 X 1935, and OZN from February 1937, after the declaration of 21 II 1937
  // (PL-CARDS-2.10). The code of the party stays bbwr.
  const C4_SANACJA_NAME_AT = rules.timeOf(1935, 11);
  const C4_OZN_AT = rules.timeOf(1937, 2);
  function setCampName(Q, key) {
    const S = Q.S;
    if (!S.chapter_two) return null;
    S.chapter_two.camp_name = key;
    Q.party_names = Object.assign({}, Q.party_names, {bbwr: campName(S)});
    writeCampMirrors(Q);
    government.writeGovernmentMirrors(Q);
    S.history.reasons.push({t: Q.time, kind: 'camp_name', name: campName(S)});
    return campName(S);
  }
  // The name of the month `t` (the settlement of the month before), with a notice of the month when it changes.
  function campNameMonth(Q, t) {
    const S = Q.S, record = c4Record(S);
    if (!record || !bbwrFounded(Q)) return null;
    const governs = !!S.cabinet && S.cabinet.status === 'active' && !!S.cabinet.sanacja, name = campName(S);
    let key = null, text = null;
    if (!governs && name === 'BBWR') {
      key = 'znr';
      text = ['In opposition the Nonpartisan Bloc for Cooperation with the Government takes the name of the Union for the Repair of the Republic (ZNR).',
        'W opozycji Bezpartyjny Blok Współpracy z Rządem przyjmuje nazwę Związek Naprawy Rzeczypospolitej (ZNR).'];
    } else if (governs && t >= C4_OZN_AT && name !== 'OZN') {
      key = 'ozn';
      text = ['The sanacja founds the Camp of National Unity (OZN), which is to gather the supporters of the government around the army.',
        'Sanacja zakłada Obóz Zjednoczenia Narodowego (OZN), który ma skupić zwolenników rządu wokół armii.'];
    } else if (governs && t >= C4_SANACJA_NAME_AT && name === 'BBWR') {
      key = 'sanacja';
      text = ['Walery Sławek dissolves the Nonpartisan Bloc for Cooperation with the Government; the MPs of the sanacja stay together without a party.',
        'Walery Sławek rozwiązuje Bezpartyjny Blok Współpracy z Rządem; posłowie sanacji trzymają się razem bez partii.'];
    }
    if (!key) return null;
    setCampName(Q, key);
    if (record.opening_seen) S.chapter_three.notices = (S.chapter_three.notices || []).concat([{t: t, text: text}]);
    else record.camp_renamed = {key: key, text: text};
    return key;
  }
  // Decision 6A: under the constitution of 1935 (passed in chapter III) the elections are held on the historical dates (PL-CARDS-2.10): the order
  // of the President of 15 VII 1935 set the vote for 8 IX 1935, and on 13 IX 1938 the President dissolved the Sejm and set the vote for 6 XI 1938.
  // The first comes when the Sejm elected before it still sits, the second while the sanacja governs; otherwise the term of five years counts.
  // In this release both votes have the lists of every election; the new electoral law and the boycott come with the card of 2.11.
  const C4_ELECTIONS = Object.freeze([
    Object.freeze({key: 'y1935', at: rules.timeOf(1935, 7), announced: '1935-07-15', vote: '1935-09-08', basis: 'electoral_order_1935', camp: false}),
    Object.freeze({key: 'y1938', at: rules.timeOf(1938, 9), announced: '1938-09-13', vote: '1938-11-06', basis: 'presidential_dissolution_1938', camp: true}),
  ]);
  const newConstitution = S => { const c = c3Record(S) && S.chapter_three.constitution; return !!c && c.status === 'passed' && c.in_force !== null; };
  function c4Elections(Q, t) {
    const S = Q.S, record = c4Record(S), next = S.parliament.next_election;
    if (!record || !newConstitution(S) || Q.sejm_election_in_progress) return null;
    const done = record.elections || (record.elections = {});
    for (const e of C4_ELECTIONS) {
      const time = rules.timeOf(+e.vote.slice(0, 4), +e.vote.slice(5, 7));
      if (done[e.key] || t < e.at || t >= time) continue;
      if (e.camp && !(S.cabinet && S.cabinet.status === 'active' && S.cabinet.sanacja)) continue;
      if (next && next.time <= time) continue;
      // Z — 2.11 (W1A, W4A): an election set while the sanacja governs is held under its electoral law of 1935.
      const law = S.cabinet && S.cabinet.status === 'active' && S.cabinet.sanacja ? 'sanacja' : null;
      S.parliament.next_election = {id: 'dissolution_' + e.vote, kind: 'dissolution', act_ref: 'Constitution of 23 IV 1935, art. 13', method: 'historical_date_v1',
        dissolved_at: e.announced, announced_at: e.announced, latest_vote: e.vote, earliest_vote: e.vote, vote_date: e.vote, time: time, basis: e.basis, validated: true,
        law: law};
      done[e.key] = {t: t, vote: e.vote};
      S.history.reasons.push({t: t, kind: 'chapter_four_election', vote: e.vote, basis: e.basis});
      S.chapter_three.notices = (S.chapter_three.notices || []).concat([{t: t, text: e.camp ?
        ['The President dissolves the Sejm and the Senate a year before the end of their term; the new Sejm will be elected on 6 November 1938.',
          'Prezydent rozwiązuje Sejm i Senat na rok przed końcem kadencji; nowy Sejm zostanie wybrany 6 listopada 1938 roku.'] :
        ['Under the new constitution the President sets the election of the Sejm for 8 September 1935.',
          'Na podstawie nowej konstytucji prezydent wyznacza wybory do Sejmu na 8 września 1935 roku.']}]);
      // W3A: the choice of PPS made under the law in 1935 holds for the election of 1938.
      if (law && record.law) {
        const run = lawChoice(S) === 'run';
        S.chapter_three.notices = S.chapter_three.notices.concat([{t: t, text: run ?
          ['As in 1935, PPS puts forward its candidates where the district assemblies admit them.', 'Tak jak w 1935 roku, PPS wystawia kandydatów tam, gdzie dopuszczą ich zgromadzenia okręgowe.'] :
          ['As in 1935, PPS calls for a boycott of the election.', 'Tak jak w 1935 roku, PPS wzywa do bojkotu wyborów.']}]);
      }
      return e.key;
    }
    return null;
  }
  // Decision 7A: the recovery goes on for every government, faster until the middle of 1936 and slower after it (the pressure of the revival
  // of chapter III ends in June 1936 and a weaker one follows); while the sanacja governs, the investment plan of 1 VII 1936 adds public orders
  // and the Central Industrial District announced on 5 II 1937 adds public works (PL-CARDS-2.10). Game values (P), measured on the start of
  // chapter IV: unemployment under the sanacja falls from about 24% in 1935 to about 15% in 1939.
  const C4_GROWTH_VALUE = 0.1, C4_PLAN_ORDERS = 0.3, C4_COP_UNITS = 2;
  const C4_REVIVAL = Object.freeze({until: rules.timeOf(1936, 6), value: C4_GROWTH_VALUE});
  const C4_POLICY = Object.freeze({
    camp: [{from: rules.timeOf(1936, 7), to: null, orders: C4_PLAN_ORDERS}, {from: rules.timeOf(1937, 2), to: null, units: C4_COP_UNITS, output: 0.3}],
  });
  function installRecoveryFour(S, now) {
    const E = S.economy;
    if (!E || !Array.isArray(E.shocks) || E.shocks.some(s => s.id === 'chapter_four:growth_1936_39')) return;
    for (const s of E.shocks) if (s.id === 'chapter_three:revival_1934_35' && (s.ends_at === null || s.ends_at > C4_REVIVAL.until)) s.ends_at = Math.max(now, C4_REVIVAL.until);
    E.shocks.push({condition: null, source_status: 'P', id: 'chapter_four:growth_1936_39', channel: 'output', value: C4_REVIVAL.value,
      starts_at: Math.max(now, C4_REVIVAL.until), ends_at: null});
  }
  function chapterFourEnter(Q) {
    const S = Q.S;
    if (c4Record(S)) return S.chapter_four;
    if (!S.chapter || rules.chapterNumber(S) !== 3 || S.chapter.status !== 'ended') throw new Error('chapterFourEnter: chapter III has not ended');
    if (S.chapter.reason === 'revolution') throw new Error('chapterFourEnter: after the revolution Soviet Poland is in preparation');
    const now = Q.time;
    S.chapter_three_closed = S.chapter;
    S.chapter = {status: 'active', reason: null, trigger_id: null, report: null, unemployment_bill: null, number: 4,
      initiatives: projects.chapterInitiatives(S.chapter_three_closed)};
    const record = {number: 4, entered_at: now, started_at: Math.max(now, C4_START), regime: chapterThreeRegime(S), opening_seen: false};
    S.chapter_four = record;
    record.pilsudski = pilsudskiDies(Q);
    installRecoveryFour(S, now);
    // Decision 3 with the user's answer: the Piłsudczycy stay in the party and lose half of their strength to the Centre.
    record.pilsudczycy = party.weakenPilsudczycy(Q);
    campNameMonth(Q, now);
    campPremier(Q, now);
    S.history.reasons.push({t: now, kind: 'chapter_four', regime: record.regime});
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    return record;
  }
  function chapterFourMonthDue(Q) {
    const S = Q.S;
    return fourthChapter(S) && S.chapter.status === 'active' && !!c4Record(S) && Q.time < C4_START;
  }
  function chapterFourPassMonth(Q) {
    if (!chapterFourMonthDue(Q)) throw new Error('chapterFourPassMonth: no month to pass');
    const pending = Q.S.turn.pending;
    if (pending && pending.phase === 'committed') return pending;
    if ((Q.month_actions || 0) >= 1) return null;
    return rules.commitMainAction(Q, 'chapter_four.month', {resource_cost: {R: 0}});
  }
  // The pages of the entry: May 1935, the opening, then month-by-month play; after the balance, the epilogue or Soviet Poland in preparation.
  function chapterFourNext(Q) {
    const S = Q.S;
    if (!S || !S.chapter) return 'wait';
    if (rules.chapterNumber(S) === 3 && S.chapter.status === 'ended') {
      if (S.chapter.reason === 'revolution') return 'soviet';
      chapterFourEnter(Q);
    }
    if (!fourthChapter(S)) return 'wait';
    if (S.chapter.status === 'ended') return S.chapter.reason === 'revolution' ? 'soviet' : 'epilog';
    if (chapterFourMonthDue(Q)) return 'month';
    if (!S.chapter_four.opening_seen) return 'opening';
    return 'play';
  }
  function chapterFourEntryDue(Q) {
    const S = Q.S, record = c4Record(S);
    return fourthChapter(S) && S.chapter.status === 'active' && !!record && (!record.opening_seen || Q.time < C4_START);
  }
  function chapterFourOpeningView(Q) {
    const S = Q.S, record = c4Record(S), regime = chapterThreeRegime(S), c = S.cabinet;
    if (record) record.regime = regime;
    // The month of the opening: June 1935, or later when chapter III waited for the end of a civil war or of an election.
    const month = rules.monthYear(Q.time);
    Q.pl_c4_date = month.charAt(0).toUpperCase() + month.slice(1);
    const mode = c ? c.pps_mode : 'opposition', pm = c ? (c.pm_name || '') : '';
    Q.pl_c4_intro = L('After the death of Piłsudski the struggle begins over who will lead Poland. The crisis is easing slowly, but many people are still out of work. The fourth chapter lasts until August 1939.',
      'Po śmierci Piłsudskiego zaczyna się walka o to, kto pokieruje Polską. Kryzys powoli słabnie, ale wielu ludzi wciąż jest bez pracy. Czwarty rozdział trwa do sierpnia 1939 roku.');
    let gov;
    if (regime === 'camp') {
      gov = (campStrong(S) ? L('The sanacja governs on with a majority of its own in the Sejm', 'Sanacja rządzi dalej, mając w Sejmie własną większość') :
        L('The sanacja governs on without a majority of its own in the Sejm', 'Sanacja rządzi dalej bez własnej większości w Sejmie')) +
        (mode === 'member' ? L(', and PPS sits in its cabinet.', ', a PPS zasiada w jej rządzie.') : mode === 'external_support' ? L(', and PPS backs it from outside.', ', a PPS popiera ją z zewnątrz.') :
          L(', and PPS is in opposition.', ', a PPS jest w opozycji.')) +
        (pm ? L(' The prime minister is ' + pm + '.', ' Premierem jest ' + pm + '.') : '') +
        // PL-CARDS-2.10: General Edward Rydz-Śmigły, named General Inspector of the Armed Forces on 13 V 1935.
        L(' The army is led by General Edward Rydz-Śmigły, the General Inspector of the Armed Forces.', ' Armią dowodzi generał Edward Rydz-Śmigły, generalny inspektor sił zbrojnych.');
    } else if (regime === 'pps') {
      gov = c && c.party === 'pps' ? L('PPS governs, and its premier is ' + pm + '.', 'PPS rządzi, a jej premierem jest ' + pm + '.') :
        mode === 'member' ? L('PPS sits in the cabinet of ' + pm + '.', 'PPS zasiada w rządzie, na którego czele stoi ' + pm + '.') :
          L('PPS backs the cabinet of ' + pm + ' from outside.', 'PPS popiera z zewnątrz rząd, na którego czele stoi ' + pm + '.');
    } else if (regime === 'right') {
      gov = L('The right governs, and PPS is in opposition.', 'Rządzi prawica, a PPS jest w opozycji.');
    } else {
      gov = pm ? L('The cabinet of ' + pm + ' governs, and PPS is in opposition.', 'Rządzi gabinet, na którego czele stoi ' + pm + ', a PPS jest w opozycji.') :
        L('A new cabinet is being formed.', 'Trwa tworzenie nowego rządu.');
    }
    Q.pl_c4_government = gov;
    const w = record && record.pilsudczycy;
    Q.pl_c4_pilsudczycy = w ? L('The Piłsudczycy of PPS have lost the man they looked to, and half of them go over to the Centre: the faction is weaker, the Centre stronger.',
      'Piłsudczycy z PPS stracili człowieka, do którego się odwoływali, i połowa z nich przechodzi do Centrum: frakcja słabnie, a Centrum rośnie.') : '';
    Q.pl_c4_camp = record && record.camp_renamed ? L(record.camp_renamed.text[0], record.camp_renamed.text[1]) : '';
    Q.pl_c4_voters = L('Voters turn away from the governing parties while unemployment grows and come back to them while it falls.',
      'Wyborcy odwracają się od partii rządzących, gdy bezrobocie rośnie, i wracają do nich, gdy spada.');
  }
  function chapterFourOpeningDone(Q) {
    const record = c4Record(Q.S);
    if (record && !record.opening_seen) record.opening_seen = Q.time;
    return record;
  }
  // The turning point of the balance of chapter IV.
  function chapterFourEndText(S, state) {
    if (state && state.revolution) {
      return L('The revolution has won, and the Tymczasowy Rząd Ludowy governs Poland. ', 'Rewolucja zwyciężyła, a Polską rządzi Tymczasowy Rząd Ludowy. ') +
        (state.revolution.kpp_leads ? L('The communists have the upper hand in it.', 'Przewagę mają w nim komuniści.') : L('PPS leads it.', 'Kieruje nim PPS.'));
    }
    const W = revOf(S);
    return L('August 1939 is over.', 'Skończył się sierpień 1939 roku.') + (W && W.status === 'war' ?
      L(' The civil war is still going on.', ' Wojna domowa wciąż trwa.') : '');
  }
  // Z — 1.98: the trade unionists in one sentence for the opening page and for the news of the month in which they form.
  const UNIONISTS_TEXT = Object.freeze(['A new faction has grown in the party, the trade unionists: the leaders of our trade unions. They want work and benefits now, and they want ' +
    'no cuts, no revolution and no communists in the leadership of the unions. While they are content, we organise the unions more easily and win strikes more often.',
    'W partii wyrosła nowa frakcja, związkowcy: przywódcy naszych związków zawodowych. Chcą pracy i zasiłków od zaraz, a nie chcą cięć, rewolucji ani komunistów ' +
    'we władzach związków. Gdy są zadowoleni, łatwiej organizujemy związki i częściej wygrywamy strajki.']);
  const UNIONISTS_SENTENCE = () => L(UNIONISTS_TEXT[0], UNIONISTS_TEXT[1]);
  // The rules of the camp's government go on in chapter III: the card „Stosunek do rządów Piłsudskiego” while its cabinet governs.
  // Z — 2.10 (decision 2A): the rules of the governments of chapter III go on in chapter IV, after its opening page.
  const campRuleThree = Q => lateOpen(Q.S) &&
    !!Q.S.cabinet && !!Q.S.cabinet.sanacja && !government.formationPending(Q);

  // ---- Z — 1.99 (stage 3 of chapter III, the rule of the camp; the user's decisions of 18 XII 2026) ----------------------------------------
  // Decision 2A: the prime ministers of the camp as in history (PL-CARDS-1.99): Walery Sławek from XII 1930, Aleksander Prystor from V 1931,
  // Janusz Jędrzejewicz from V 1933, Leon Kozłowski from V 1934 and Sławek again from III 1935. Piłsudski decides; the change is one sentence
  // of the month page and the policy of the cabinet stays the same. Not while an agreement with PPS keeps Piłsudski himself as prime minister.
  const C3_PREMIERS = Object.freeze([
    {t: rules.timeOf(1930, 12), pm: 'slawek', name: 'Walery Sławek', dat: 'Waleremu Sławkowi'},
    {t: rules.timeOf(1931, 5), pm: 'prystor', name: 'Aleksander Prystor', dat: 'Aleksandrowi Prystorowi'},
    {t: rules.timeOf(1933, 5), pm: 'jedrzejewicz', name: 'Janusz Jędrzejewicz', dat: 'Januszowi Jędrzejewiczowi'},
    {t: rules.timeOf(1934, 5), pm: 'kozlowski', name: 'Leon Kozłowski', dat: 'Leonowi Kozłowskiemu'},
    {t: rules.timeOf(1935, 3), pm: 'slawek', name: 'Walery Sławek', dat: 'Waleremu Sławkowi'},
    // Z — 2.10 (decision 4A of 27 XII 2026): the premiers of the sanacja in chapter IV (PL-CARDS-2.10): Marian Zyndram-Kościałkowski from
    // 13 X 1935 and Felicjan Sławoj Składkowski from 15 V 1936; the President appoints them.
    {t: rules.timeOf(1935, 10), pm: 'koscialkowski', name: 'Marian Zyndram-Kościałkowski', dat: 'Marianowi Zyndramowi-Kościałkowskiemu'},
    {t: rules.timeOf(1936, 5), pm: 'skladkowski', name: 'Felicjan Sławoj Składkowski', dat: 'Felicjanowi Sławojowi Składkowskiemu'},
  ]);
  // The premier of the camp for the month `when`; set on the cabinet of the camp, with a notice for that month once the chapter is open.
  function campPremier(Q, when) {
    const S = Q.S, record = c3Record(S), c = S.cabinet;
    if (!record || !c || !c.sanacja || c.status !== 'active') return null;
    const a = pilsAgreement(S);
    if (a && a.status === 'active' && a.variant === 'pils_premier') return null;
    const due = C3_PREMIERS.filter(p => p.t <= when).pop();
    if (!due || c.pm === due.pm) return null;
    c.pm = due.pm;
    c.pm_name = due.name;
    record.premiers = (record.premiers || []).concat([{t: when, pm: due.pm}]);
    S.history.reasons.push({t: when, kind: 'camp_premier', pm: due.pm});
    if (when >= C3_START) {
      const member = c.pps_mode === 'member', dead = when >= C3_END;
      record.notices = (record.notices || []).concat([{t: when, text: [
        (dead ? 'The President' : 'Piłsudski') + ' entrusts the office of prime minister to ' + due.name + '. The cabinet of the camp keeps the same policy' + (member ? ', and our ministers stay in it.' : '.'),
        (dead ? 'Prezydent' : 'Piłsudski') + ' powierza urząd premiera ' + due.dat + '. Rząd sanacji prowadzi tę samą politykę' + (member ? ', a nasi ministrowie zostają w rządzie.' : '.')]}]);
    }
    government.writeGovernmentMirrors(Q);
    return due;
  }

  // The name day of the Marshal, 19 III 1932 (PL-CARDS-1.99): a state holiday in all but name. With good relations, or with PPS in the cabinet of
  // the camp or behind it, PPS sends a delegation or none; otherwise a bouquet or nothing. Once, in March 1932, while the camp governs.
  const NAMEDAY_AT = rules.timeOf(1932, 3), NAMEDAY_GOOD = 60;
  const NAMEDAY_EFFECTS = Object.freeze({
    delegation: {relation: 5, factions: {pilsudczycy: -5, lewica: 4}},
    no_delegation: {relation: -3, factions: {pilsudczycy: 3, lewica: -2}},
    bouquet: {relation: 2, factions: {pilsudczycy: -2, lewica: 2}},
    nothing: {factions: {lewica: -1}},
  });
  const namedayGood = S => (S.actors.relations.pilsudski || 0) >= NAMEDAY_GOOD || (!!S.cabinet && S.cabinet.pps_mode !== 'opposition');
  const namedayDue = Q => campRuleThree(Q) && Q.time >= NAMEDAY_AT && Q.time <= NAMEDAY_AT + 2 && !c3Record(Q.S).nameday;
  function namedayView(Q) {
    const good = namedayGood(Q.S);
    Q.pl_c3n_good = good ? 1 : 0;
    Q.pl_c3n_intro = L('On 19 March the camp celebrates the name day of the Marshal like a state holiday: schools and regiments hold academies, and cards and letters of good wishes flow to Piłsudski from all over the country.',
      '19 marca sanacja obchodzi imieniny Marszałka jak święto państwowe: w szkołach i w wojsku odbywają się akademie, a do Piłsudskiego płyną z całego kraju kartki i listy z życzeniami.') + ' ' +
      (good ? L('We can send the Marshal a delegation of the party with our wishes.', 'Możemy wysłać do Marszałka delegację partii z życzeniami.') :
        L('After years of quarrel PPS will send no delegation, but it can still send the Marshal flowers.', 'Po latach sporu PPS nie wyśle delegacji, ale może posłać Marszałkowi kwiaty.'));
  }
  function namedayStatus(Q, choice) {
    if (!namedayDue(Q) || !NAMEDAY_EFFECTS[choice]) return no('');
    const good = namedayGood(Q.S);
    if (good !== (choice === 'delegation' || choice === 'no_delegation')) return no('');
    return OK;
  }
  function namedayChoose(Q, choice) {
    const status = namedayStatus(Q, choice);
    if (!status.available) throw new Error('namedayChoose: ' + choice);
    const S = Q.S;
    react(Q, NAMEDAY_EFFECTS[choice], 'chapter_three:nameday:' + choice);
    c3Record(S).nameday = {choice: choice, t: Q.time};
    S.history.reasons.push({t: Q.time, kind: 'nameday', choice: choice});
    party.writeMirrors(Q);
    Q.pl_c3n_result = ({
      delegation: L('A delegation of PPS brings the Marshal our wishes. The camp takes note and the Piłsudczycy in the party are pleased, but the Left sees a bow to the dictatorship.',
        'Delegacja PPS składa Marszałkowi życzenia. Sanacja to zauważa, a piłsudczycy w partii są zadowoleni, ale Lewica widzi w tym ukłon wobec dyktatury.'),
      no_delegation: L('PPS sends no delegation. The camp takes note, and the Piłsudczycy in the party hold it against us.',
        'PPS nie wysyła delegacji. Sanacja to zauważa, a piłsudczycy w partii mają nam to za złe.'),
      bouquet: L('PPS sends the Marshal flowers, without a delegation and without speeches. It is a small gesture, but the camp notices it.',
        'PPS posyła Marszałkowi kwiaty, bez delegacji i bez przemówień. To mały gest, ale sanacja go zauważa.'),
      nothing: L('PPS sends nothing and keeps silent on the day of the name day.', 'PPS nic nie wysyła i w dniu imienin milczy.'),
    })[choice];
    return c3Record(S).nameday;
  }

  // ---- Z — 1.99 (stage 3): the repression of the camp in chapter III (PL-CARDS-1.99) -------------------------------------------------------
  // Leaving the cabinet of the camp in protest, as after the arrests of 1930 (brestCabinetChoose).
  function leaveCampCabinet(Q, cause, via) {
    const S = Q.S;
    setPpsMode(Q, 'opposition');
    react(Q, STANCE_EFFECTS.opposition, cause + ':opposition');
    stageEvents(S).stances = (stageEvents(S).stances || []).concat([{choice: 'opposition', effect: 'opposition', t: Q.time, via: via}]);
    government.writeGovernmentMirrors(Q);
  }
  // A precedent of the camp in chapter III: as precedent(), an entry of the journal of the Sejm and a little less democracy, but without a
  // speech of Piłsudski against the Sejm, so that no second event follows our answer.
  function campPrecedent(Q, id, democracy) {
    const S = Q.S, record = S.chapter_two;
    record.precedents = record.precedents || [];
    if (record.precedents.some(p => p.id === id)) return null;
    politics.addLogEntry(S, 'precedent', 'sanacja:' + id, Q.time);
    S.politics.democracy = clip(S.politics.democracy - democracy, 0, 100);
    const entry = {id: id, t: Q.time, democracy: -democracy};
    record.precedents.push(entry);
    S.history.reasons.push({t: Q.time, kind: 'sanacja_precedent', id: id});
    return entry;
  }
  // The choices that count with our Ukrainian partners, if we have an agreement with them (withPartners, partnersAfter).
  const PARTNER_CHOICE = Object.freeze({condemn: 'condemn', talks: 'condemn', silent: 'silent', agree: 'silent'});

  // The summary courts, IX 1931: a few days after Tadeusz Hołówko was shot, the cabinet brings in the summary courts (the cause is TBD, so the
  // card says only when). In opposition or behind the cabinet PPS condemns them, demands talks with the Ukrainians or keeps silent; in the
  // cabinet it agrees or protests and leaves. Either way the camp sets a precedent.
  const COURTS_AT = rules.timeOf(1931, 9);
  const COURTS_EFFECTS = Object.freeze({
    condemn: {relation: -3, relations: {other_minorities_rep: 4}, factions: {pilsudczycy: 3, lewica: -3}},
    talks: {relation: -2, relations: {other_minorities_rep: 6, zln: -3}, factions: {pilsudczycy: 2, lewica: -2}},
    silent: {relations: {other_minorities_rep: -4}, factions: {pilsudczycy: -2, lewica: 3}},
    agree: {relation: 3, relations: {other_minorities_rep: -6}, factions: {pilsudczycy: -3, lewica: 5, centrum: 2}},
    leave: {relations: {other_minorities_rep: 4}, factions: {lewica: -3}},
  });
  const COURTS_MEMBER = Object.freeze(['agree', 'leave']);
  // Z — 2.02 (decision 5A of 20 XII 2026): under our rule the same card asks our cabinet whether to bring the summary courts in (OUR_COURTS).
  // Z — 2.03 (decision 4A): under the right the cabinet brings them in for the communists and the Ukrainian activists (RIGHT_REPRESSION).
  const courtsDue = Q => (campRuleThree(Q) || ourRuleThree(Q) || rightRuleThree(Q)) && Q.time >= COURTS_AT && Q.time <= COURTS_AT + 2 && !c3Record(Q.S).courts;
  // Z — 2.02 (the user's question of 20 XII 2026, „czym są te sądy doraźne”): what the summary courts were, after the decree of 19 III 1928
  // (Dz.U. 1928 nr 33 poz. 315, arts 11, 25, 26 and 32) and the regulation of 2 IX 1931 that extended them to the whole country (Dz.U. 1931
  // nr 79 poz. 622); PL-CARDS-2.02.
  const courtsExplain = () => L('Summary courts try without an investigation: the indictment must be ready within 21 days of the arrest, three judges decide, there is no appeal, and a unanimous verdict means, as a rule, the death penalty, carried out within a day.',
    'Sądy doraźne sądzą bez śledztwa: akt oskarżenia musi być gotowy w ciągu 21 dni od aresztowania, orzeka trzech sędziów, odwołania nie ma, a jednomyślny wyrok oznacza z zasady karę śmierci, wykonywaną w ciągu doby.');
  function courtsView(Q) {
    const ours = ourRuleThree(Q), right = !ours && rightRuleThree(Q), member = !ours && !right && ppsMode(Q.S) === 'member';
    Q.pl_c3c_member = member ? 1 : 0;
    Q.pl_c3c_ours = ours ? 1 : 0;
    Q.pl_c3c_right = right ? 1 : 0;
    const shot = L('On 29 August 1931 Ukrainian nationalists shot Tadeusz Hołówko, a deputy of the camp who sought an understanding with the Ukrainians.',
      '29 sierpnia 1931 roku ukraińscy nacjonaliści zastrzelili Tadeusza Hołówkę, posła BBWR, który szukał porozumienia z Ukraińcami.');
    if (right) {
      Q.pl_c3c_intro = shot + ' ' + L('A few days later the cabinet of the right brings in summary courts and orders arrests of the communists and of the Ukrainian activists.',
        'Kilka dni później rząd prawicy wprowadza sądy doraźne i zarządza aresztowania komunistów i działaczy ukraińskich.') + ' ' + courtsExplain() + ' ' +
        L('PPS can speak in the Sejm and in its press.', 'PPS może zabrać głos w Sejmie i w swojej prasie.');
      return;
    }
    Q.pl_c3c_intro = shot + ' ' + (ours ? L('The right and the camp demand that our cabinet bring in summary courts.', 'Prawica i sanacja żądają, żeby nasz rząd wprowadził sądy doraźne.') :
      L('A few days later the cabinet brings in summary courts.', 'Kilka dni później rząd wprowadza sądy doraźne.')) + ' ' + courtsExplain() +
      (ours ? '' : ' ' + (member ? L('Our ministers must agree or leave the cabinet.', 'Nasi ministrowie muszą się zgodzić albo odejść z rządu.') :
        L('PPS can speak in the Sejm and in its press.', 'PPS może zabrać głos w Sejmie i w swojej prasie.'))) +
      (ukrainianPartners(Q.S) ? L(' Our partners in the Ukrainian parties wait for the word of PPS: if we keep silent or agree, our agreement with them breaks.',
        ' Nasi partnerzy z ukraińskich partii czekają na słowo PPS: jeśli przemilczymy sądy doraźne albo się na nie zgodzimy, nasze porozumienie z nimi się rozpadnie.') : '');
  }
  function courtsStatus(Q, choice) {
    if (!courtsDue(Q)) return no('');
    if (ourRuleThree(Q)) return OUR_COURTS[choice] ? OK : no('');
    if (rightRuleThree(Q)) return RIGHT_REPRESSION.courts[choice] ? OK : no('');
    if (!COURTS_EFFECTS[choice]) return no('');
    if ((ppsMode(Q.S) === 'member') !== (COURTS_MEMBER.indexOf(choice) >= 0)) return no('');
    return OK;
  }
  function courtsChoose(Q, choice) {
    const status = courtsStatus(Q, choice);
    if (!status.available) throw new Error('courtsChoose: ' + choice);
    if (OUR_COURTS[choice]) return ourCourtsChoose(Q, choice);
    if (rightRuleThree(Q)) {
      Q.pl_c3c_result = rightRepression(Q, 'courts', choice);
      return c3Record(Q.S).courts;
    }
    const S = Q.S, cause = 'chapter_three:courts:' + choice;
    if (choice === 'leave') leaveCampCabinet(Q, cause, 'courts');
    react(Q, withPartners(Q, COURTS_EFFECTS[choice], PARTNER_CHOICE[choice] || choice), cause);
    if (choice === 'condemn' || choice === 'talks' || choice === 'leave') rules.seedProfile(Q, 'federalism', choice === 'talks' ? 2 : 1, cause);
    if (choice === 'silent' || choice === 'agree') rules.seedProfile(Q, 'nationalism', 1, cause);
    campPrecedent(Q, 'summary_courts', 2);
    c3Record(S).courts = {choice: choice, t: Q.time};
    S.history.reasons.push({t: Q.time, kind: 'summary_courts', choice: choice});
    party.writeMirrors(Q);
    Q.pl_c3c_result = ({
      condemn: L('PPS condemns the summary courts in the Sejm and in its press: the death penalty after a quick trial will not bring peace to the east.',
        'PPS potępia sądy doraźne w Sejmie i w prasie: kara śmierci po szybkim procesie nie przyniesie spokoju na wschodzie.'),
      talks: L('PPS demands talks with the Ukrainian parties about their rights instead of summary courts.', 'PPS żąda zamiast sądów doraźnych rozmów z partiami ukraińskimi o ich prawach.'),
      silent: L('PPS says nothing about the summary courts.', 'PPS milczy o sądach doraźnych.'),
      agree: L('Our ministers agree to the summary courts, and PPS stays in the cabinet.', 'Nasi ministrowie zgadzają się na sądy doraźne, a PPS zostaje w rządzie.'),
      leave: L('PPS protests against the summary courts, and its ministers leave the cabinet; the party goes into opposition.',
        'PPS protestuje przeciw sądom doraźnym, a jej ministrowie odchodzą z rządu; partia przechodzi do opozycji.'),
    })[choice] + partnersAfter(Q, PARTNER_CHOICE[choice] || choice);
    return c3Record(S).courts;
  }

  // The ban of the Camp of Great Poland, III 1933 (the ban of 28 III 1933): we back it, back it but demand the same law for all, or condemn the
  // banning of organisations. The choice is kept for the plot of the national democrats (stage 5).
  const OWP_AT = rules.timeOf(1933, 3);
  const OWP_EFFECTS = Object.freeze({
    support: {relation: 2, relations: {zln: -5, jewish_rep: 3}, factions: {pilsudczycy: -2, lewica: -2}},
    equal: {relation: -1, relations: {zln: -3, jewish_rep: 2}, factions: {centrum: -2, lewica: -1}},
    condemn: {relation: -3, relations: {zln: 2}, factions: {lewica: 3, centrum: -1}},
  });
  // Z — 2.02 (decision 4A of 20 XII 2026): under our rule our cabinet decides itself (OUR_BAN).
  const owpDue = Q => (campRuleThree(Q) || ourRuleThree(Q)) && Q.time >= OWP_AT && Q.time <= OWP_AT + 2 && !c3Record(Q.S).owp;
  const owpStatus = (Q, choice) => (owpDue(Q) && (ourRuleThree(Q) ? !!OUR_BAN[choice] : !!OWP_EFFECTS[choice]) ? OK : no(''));
  function owpView(Q) {
    const ours = ourRuleThree(Q);
    Q.pl_c3o_ours = ours ? 1 : 0;
    Q.pl_c3o_intro = ours ? L('The Camp of Great Poland, the organisation of the national democrats founded in 1926, counted about one hundred and twenty thousand members in 1932. The Left of PPS and our Jewish allies demand that our cabinet dissolve it, and the national democrats warn that they will defend it.',
      'Obóz Wielkiej Polski, organizacja endecji założona w 1926 roku, liczył w 1932 roku około stu dwudziestu tysięcy członków. Lewica PPS i nasi żydowscy sojusznicy żądają, żeby nasz rząd go rozwiązał, a endecja zapowiada, że będzie go bronić.') :
      L('The cabinet dissolves throughout the country the Camp of Great Poland, the organisation of the national democrats founded in 1926, which counted about one hundred and twenty thousand members in 1932. The national democrats speak of persecution, and the left argues whether the organisations of opponents should be banned.',
        'Rząd rozwiązuje w całym kraju Obóz Wielkiej Polski, organizację narodowców założoną w 1926 roku, która w 1932 roku liczyła około stu dwudziestu tysięcy członków. Narodowcy mówią o prześladowaniu, a lewica spiera się, czy wolno zakazywać organizacji przeciwników.');
    if (ours) banView(Q, 'owp');
  }
  function owpChoose(Q, choice) {
    if (!owpStatus(Q, choice).available) throw new Error('owpChoose: ' + choice);
    if (OUR_BAN[choice]) return banChoose(Q, 'owp', choice);
    const S = Q.S, cause = 'chapter_three:owp:' + choice;
    react(Q, OWP_EFFECTS[choice], cause);
    if (choice === 'support') rules.seedProfile(Q, 'federalism', 1, cause);
    campPrecedent(Q, 'organisation_ban', 1);
    c3Record(S).owp = {choice: choice, t: Q.time};
    S.history.reasons.push({t: Q.time, kind: 'owp_ban', choice: choice});
    party.writeMirrors(Q);
    Q.pl_c3o_result = ({
      support: L('PPS backs the ban: the national democrats have lost their mass organisation, and the camp takes note of our support.',
        'PPS popiera zakaz: narodowcy stracili swoją masową organizację, a sanacja zauważa nasze poparcie.'),
      equal: L('PPS backs the ban, but demands that the same law apply to the squads of the camp and that the left not be banned next.',
        'PPS popiera zakaz, ale żąda, żeby to samo prawo objęło bojówki sanacji i żeby następna w kolejce nie była lewica.'),
      condemn: L('PPS condemns the banning of organisations: today the camp bans the national democrats, tomorrow it may ban us. The Left of PPS does not understand why we defend the national democrats.',
        'PPS potępia zakazywanie organizacji: dziś sanacja zakazuje narodowców, jutro może zakazać nas. Lewica PPS nie rozumie, dlaczego bronimy narodowców.'),
    })[choice];
    return c3Record(S).owp;
  }

  // A minister shot and the camp without a verdict, VI 1934 (15 and 17 VI 1934): only after the pacification of 1930. While PPS has no
  // ministers it is a page of its own with one reaction; with ministers in the cabinet of the camp PPS agrees to a camp for the assassins only
  // or protests and leaves. Either way the camp sets a precedent.
  const BEREZA_AT = rules.timeOf(1934, 6);
  const BEREZA_EFFECTS = Object.freeze({
    read: {},
    agree: {relation: 3, relations: {other_minorities_rep: -3}, factions: {pilsudczycy: -3, lewica: 5, centrum: 3}},
    leave: {relations: {other_minorities_rep: 2}, factions: {lewica: -3, centrum: -1}},
  });
  // Z — 2.03 (decision 4A): under the right the minister is shot too, and the cabinet locks up the communists and the Ukrainian activists.
  const berezaDue = Q => Q.time >= BEREZA_AT && Q.time <= BEREZA_AT + 2 && !c3Record(Q.S).bereza &&
    ((campRuleThree(Q) && !!stageEvents(Q.S).pacification) || rightRuleThree(Q));
  function berezaView(Q) {
    const right = !campRuleThree(Q) && rightRuleThree(Q), member = !right && ppsMode(Q.S) === 'member';
    Q.pl_c3b_member = member ? 1 : 0;
    Q.pl_c3b_right = right ? 1 : 0;
    if (right) {
      Q.pl_c3b_intro = L('On 15 June 1934 Ukrainian nationalists shot the minister of the interior in Warsaw. The cabinet of the right answers with a camp in which the authorities lock up the communists and the Ukrainian activists without the verdict of a court.',
        '15 czerwca 1934 roku ukraińscy nacjonaliści zastrzelili w Warszawie ministra spraw wewnętrznych. Rząd prawicy odpowiada obozem, w którym władze zamykają komunistów i działaczy ukraińskich bez wyroku sądu.') + ' ' +
        L('PPS can speak in the Sejm and in its press.', 'PPS może zabrać głos w Sejmie i w swojej prasie.');
      return;
    }
    Q.pl_c3b_intro = L('On 15 June 1934 Ukrainian nationalists shot the minister of the interior in Warsaw. Two days later a decree of the President allows the authorities to lock people up without the verdict of a court, and the first such camp opens in Bereza Kartuska.',
      '15 czerwca 1934 roku ukraińscy nacjonaliści zastrzelili w Warszawie ministra spraw wewnętrznych. Dwa dni później rozporządzenie prezydenta pozwala władzom zamykać ludzi bez wyroku sądu, a pierwszy taki obóz powstaje w Berezie Kartuskiej.') + ' ' +
      L('Communists, Ukrainian and Polish nationalists are sent there, and in time people of the peasant parties and of PPS too.',
        'Trafiają tam komuniści, ukraińscy i polscy nacjonaliści, a z czasem także ludzie ludowców i PPS.') +
      (member ? ' ' + L('Our ministers must agree or leave the cabinet.', 'Nasi ministrowie muszą się zgodzić albo odejść z rządu.') : '');
  }
  function berezaStatus(Q, choice) {
    if (berezaDue(Q) && !campRuleThree(Q) && rightRuleThree(Q)) return RIGHT_REPRESSION.bereza[choice] ? OK : no('');
    if (!berezaDue(Q) || !BEREZA_EFFECTS[choice]) return no('');
    if ((ppsMode(Q.S) === 'member') !== (choice !== 'read')) return no('');
    return OK;
  }
  function berezaChoose(Q, choice) {
    const status = berezaStatus(Q, choice);
    if (!status.available) throw new Error('berezaChoose: ' + choice);
    if (!campRuleThree(Q) && rightRuleThree(Q)) {
      Q.pl_c3b_result = rightRepression(Q, 'bereza', choice);
      return c3Record(Q.S).bereza;
    }
    const S = Q.S, cause = 'chapter_three:bereza:' + choice;
    if (choice === 'leave') leaveCampCabinet(Q, cause, 'bereza');
    react(Q, BEREZA_EFFECTS[choice], cause);
    campPrecedent(Q, 'isolation_camp', 3);
    c3Record(S).bereza = {choice: choice, t: Q.time};
    S.history.reasons.push({t: Q.time, kind: 'bereza', choice: choice});
    party.writeMirrors(Q);
    Q.pl_c3b_result = ({
      read: L('The camp in Bereza Kartuska stays. Every arrest without a verdict is a precedent that the next government may use against us.',
        'Obóz w Berezie Kartuskiej zostaje. Każdy areszt bez wyroku to precedens, którego następny rząd może użyć przeciw nam.'),
      agree: L('Our ministers agree to the camp on the condition that only the assassins and their helpers are sent there, and PPS stays in the cabinet.',
        'Nasi ministrowie zgadzają się na obóz pod warunkiem, że trafią tam tylko zamachowcy i ich pomocnicy, a PPS zostaje w rządzie.'),
      leave: L('PPS protests against the camp without a verdict, and its ministers leave the cabinet; the party goes into opposition.',
        'PPS protestuje przeciw obozowi bez wyroku, a jej ministrowie odchodzą z rządu; partia przechodzi do opozycji.'),
    })[choice];
    return c3Record(S).bereza;
  }

  // ---- Z — 2.02 (stage 4 of chapter III, our rule; the user's decisions 4A, 5A, 6A and 10A of 20 XII 2026; PL-CARDS-2.02) ---------------
  // PPS sits in a cabinet that is not of the camp. The effects are game values (P).
  const ourRuleThree = Q => lateOpen(Q.S) &&
    !!Q.S.cabinet && !Q.S.cabinet.sanacja && Q.S.cabinet.status === 'active' && Q.S.cabinet.pps_mode === 'member' && !government.formationPending(Q);
  // Our precedents (10A): each lowers democracy by 1 now and is kept, so that a later government of the right may use it against us (stage 5).
  const OUR_PRECEDENT = 1;
  function ourPrecedent(Q, id) {
    const S = Q.S, r = c3Record(S);
    r.precedents = r.precedents || [];
    if (r.precedents.some(p => p.id === id)) return null;
    politics.addLogEntry(S, 'precedent', 'pps:' + id, Q.time);
    S.politics.democracy = clip(S.politics.democracy - OUR_PRECEDENT, 0, 100);
    const entry = {id: id, t: Q.time, democracy: -OUR_PRECEDENT};
    r.precedents.push(entry);
    S.history.reasons.push({t: Q.time, kind: 'pps_precedent', id: id});
    return entry;
  }
  const rightMove = (Q, value, cause) => (value ? politics.rightMobilise(Q, value, cause) : 0);

  // The summary courts under our rule (5A): we bring them in, or the ordinary courts try the assassins and we talk with the Ukrainians.
  const OUR_COURTS = Object.freeze({
    introduce: {effects: {relations: {zln: 2, other_minorities_rep: -6}, factions: {lewica: 5}}, right: -5, partners: 'silent'},
    ordinary: {effects: {relations: {other_minorities_rep: 6, zln: -3}, factions: {lewica: -2}}, right: 5, partners: 'condemn'},
  });
  function ourCourtsChoose(Q, choice) {
    const S = Q.S, cause = 'chapter_three:courts:' + choice, spec = OUR_COURTS[choice];
    react(Q, withPartners(Q, spec.effects, spec.partners), cause);
    rightMove(Q, spec.right, cause);
    rules.seedProfile(Q, choice === 'introduce' ? 'nationalism' : 'federalism', choice === 'introduce' ? 1 : 2, cause);
    if (choice === 'introduce') ourPrecedent(Q, 'summary_courts');
    c3Record(S).courts = {choice: choice, t: Q.time, ours: true};
    S.history.reasons.push({t: Q.time, kind: 'summary_courts', choice: choice, ours: true});
    party.writeMirrors(Q);
    Q.pl_c3c_result = (choice === 'introduce' ?
      L('Our cabinet brings in the summary courts. The right calms down, but the Ukrainians turn away from us and the Left of PPS protests. It is a precedent: a later government may use the summary courts against us.',
        'Nasz rząd wprowadza sądy doraźne. Prawica się uspokaja, ale Ukraińcy odwracają się od nas, a Lewica PPS protestuje. To precedens: późniejszy rząd może użyć sądów doraźnych przeciw nam.') :
      L('The ordinary courts try the assassins, and our cabinet invites the Ukrainian deputies to talks. The right accuses us of weakness.',
        'Zamachowców sądzą zwykłe sądy, a nasz rząd zaprasza posłów ukraińskich do rozmów. Prawica oskarża nas o słabość.')) + partnersAfter(Q, spec.partners);
    return c3Record(S).courts;
  }

  // The ban of the organisations of the right under our rule (4A): the Camp of Great Poland in III 1933 and the National Radical Camp in VII
  // 1934 (founded on 14 IV 1934 by young activists of the Camp of Great Poland). A law passes only with a majority of our cabinet in the Sejm
  // and sets no precedent; a regulation of our minister of the interior works at once, but it is a precedent; or we do not ban it.
  const ONR_AT = rules.timeOf(1934, 7);
  const OUR_BAN = Object.freeze({
    law: {passed: {effects: {relations: {zln: -5, jewish_rep: 3}, factions: {lewica: -2}}, right: -10},
      failed: {effects: {relations: {zln: -2}, factions: {lewica: 2}}, right: 3}},
    decree: {effects: {relations: {zln: -6, jewish_rep: 3}, factions: {lewica: -2, centrum: 2}}, right: -10},
    allow: {effects: {relations: {zln: 2, jewish_rep: -2}, factions: {centrum: -2, lewica: 3}}, right: 0},
  });
  const BAN_NAMES = Object.freeze({owp: ['the Camp of Great Poland', 'Obóz Wielkiej Polski', 'Obozu Wielkiej Polski'],
    onr: ['the National Radical Camp', 'Obóz Narodowo-Radykalny', 'Obozu Narodowo-Radykalnego']});
  const cabinetMajority = S => !!S.cabinet && clubSeats(S, [S.cabinet.party].concat(S.cabinet.partner_ids || [], S.cabinet.supporter_ids || [])
    .filter((p, i, a) => p && a.indexOf(p) === i)) >= government.majorityRequired(S);
  const banned = S => { const r = c3Record(S); return !!r && ((r.owp && r.owp.banned) || (r.onr && r.onr.banned)); };
  function banView(Q, which) {
    const S = Q.S, n = BAN_NAMES[which], majority = cabinetMajority(S), p = 'pl_c3' + (which === 'owp' ? 'o' : 'n') + '_';
    Q[p + 'law_line'] = L('Cost: 0 resources. The Sejm votes on a law that dissolves ' + n[0] + '; it sets no precedent. ', 'Koszt: 0 jednostek środków. Sejm głosuje nad ustawą, która rozwiązuje ' + n[1] + '; to nie jest precedens. ') +
      (majority ? L('Our cabinet has a majority, so the law passes: the right loses its forces and our relations with the national democrats worsen (−5), while the Jewish deputies are closer to us (+3) and the Left of PPS is pleased (−2).',
        'Nasz rząd ma większość, więc ustawa przejdzie: prawica traci siły, a stosunki z endecją się pogarszają (−5), za to posłowie żydowscy są nam bliżsi (+3), a Lewica PPS jest zadowolona (−2).') :
        L('Our cabinet has no majority, so the law falls and the organisation stays: the right is stirred, our relations with the national democrats worsen (−2) and the discontent of the Left of PPS rises (+2).',
          'Nasz rząd nie ma większości, więc ustawa upadnie, a organizacja zostanie: prawica się burzy, stosunki z endecją się pogarszają (−2), a niezadowolenie Lewicy PPS wzrasta (+2).'));
    Q[p + 'decree_line'] = L('Cost: 0 resources. Our minister of the interior dissolves it at once: the right loses its forces, the Jewish deputies are closer to us (+3) and the Left of PPS is pleased (−2), but our relations with the national democrats worsen (−6) and the discontent of the Centre of PPS rises (+2). It is a precedent: later the right may dissolve our Milicja or TUR the same way.',
      'Koszt: 0 jednostek środków. Nasz minister spraw wewnętrznych rozwiązuje go od razu: prawica traci siły, posłowie żydowscy są nam bliżsi (+3), a Lewica PPS jest zadowolona (−2), ale stosunki z endecją się pogarszają (−6), a niezadowolenie Centrum PPS wzrasta (+2). To precedens: później prawica może tak samo rozwiązać naszą Milicję albo TUR.');
    Q[p + 'allow_line'] = L('Cost: 0 resources. We set no precedent, the Centre of PPS is pleased (−2) and the national democrats are less hostile (+2), but the discontent of the Left of PPS rises (+3) and the Jewish deputies move away (−2).',
      'Koszt: 0 jednostek środków. Nie tworzymy precedensu, Centrum PPS jest zadowolone (−2), a endecja mniej wroga (+2), ale niezadowolenie Lewicy PPS wzrasta (+3), a posłowie żydowscy się oddalają (−2).');
  }
  function banChoose(Q, which, choice) {
    const S = Q.S, cause = 'chapter_three:' + which + ':' + choice, n = BAN_NAMES[which];
    let spec = OUR_BAN[choice], passed = null;
    if (choice === 'law') { passed = cabinetMajority(S); spec = spec[passed ? 'passed' : 'failed']; }
    react(Q, spec.effects, cause);
    rightMove(Q, spec.right, cause);
    if (choice === 'decree') ourPrecedent(Q, 'organisation_ban');
    const isBanned = choice === 'decree' || (choice === 'law' && passed);
    c3Record(S)[which] = {choice: choice, t: Q.time, ours: true, banned: isBanned, passed: passed};
    S.history.reasons.push({t: Q.time, kind: which + '_ban', choice: choice, ours: true, banned: isBanned});
    party.writeMirrors(Q);
    const text = choice === 'decree' ? L('Our minister of the interior dissolves ' + n[0] + '. The right has lost an organisation, but it is a precedent that the next government may use against us.',
      'Nasz minister spraw wewnętrznych rozwiązuje ' + n[1] + '. Prawica straciła organizację, ale to precedens, którego następny rząd może użyć przeciw nam.') :
      choice === 'law' ? (passed ? L('The Sejm passes our law, and ' + n[0] + ' is dissolved without a precedent.', 'Sejm uchwala naszą ustawę i ' + n[1] + ' zostaje rozwiązany bez precedensu.') :
        L('Our law falls in the Sejm, and ' + n[0] + ' stays. The national democrats celebrate.', 'Nasza ustawa upada w Sejmie, a ' + n[1] + ' zostaje. Endecja świętuje.')) :
        L('We do not ban ' + n[0] + ': we set no precedent, but its squads remain on the streets.', 'Nie zakazujemy ' + n[2] + ': nie tworzymy precedensu, ale jego bojówki zostają na ulicach.');
    Q['pl_c3' + (which === 'owp' ? 'o' : 'n') + '_result'] = text;
    return c3Record(S)[which];
  }
  const onrDue = Q => ourRuleThree(Q) && Q.time >= ONR_AT && Q.time <= ONR_AT + 2 && !c3Record(Q.S).onr;
  const onrStatus = (Q, choice) => (onrDue(Q) && OUR_BAN[choice] ? OK : no(''));
  function onrView(Q) {
    Q.pl_c3n_intro = L('On 14 April 1934 young activists of the Camp of Great Poland founded the National Radical Camp, more radical than the national democrats. The Left of PPS demands that our cabinet dissolve it at once, and the right says that we persecute the national youth.',
      '14 kwietnia 1934 roku młodzi działacze Obozu Wielkiej Polski założyli Obóz Narodowo-Radykalny, radykalniejszy od endecji. Lewica PPS żąda, żeby nasz rząd od razu go rozwiązał, a prawica mówi, że prześladujemy młodzież narodową.');
    banView(Q, 'onr');
  }
  function onrChoose(Q, choice) {
    if (!onrStatus(Q, choice).available) throw new Error('onrChoose: ' + choice);
    return banChoose(Q, 'onr', choice);
  }

  // A minister of our cabinet shot, VI 1934 (6A; an alternative course after the murder of the minister of the interior on 15 VI 1934): the
  // Ukrainian nationalists shoot while our line towards the Slavic minorities is polonisation; a Polish nationalist shoots when we gave the
  // minorities very much (the law on autonomy or the line of a federation), half as likely after we banned the Camp of Great Poland; with a
  // policy in between there is no assassination. One option joins the summary courts and a camp for the assassins and the organisations
  // behind them (two precedents); the other leaves the case to the ordinary courts.
  const SHOT_AT = rules.timeOf(1934, 6), SHOT_CHANCE = 0.6, SHOT_BANNED = 0.5;
  const autonomyLaw = S => (S.parliament.laws || []).some(l => l.initiative && l.initiative.id === 'autonomy' && l.status === 'enacted');
  function shooter(S) {
    const line = ((S.actors.pps && S.actors.pps.strategy) || {}).slavic_autonomy;
    if (line === 'polonisation') return 'ukrainian';
    if (line === 'federation' || autonomyLaw(S)) return 'right';
    return null;
  }
  const OUR_SHOT = Object.freeze({
    ukrainian: {
      camp: {effects: {relations: {zln: 3, other_minorities_rep: -8}, factions: {lewica: 5}}, right: -8},
      court: {effects: {relations: {other_minorities_rep: 3}, factions: {lewica: -2}}, right: 8}},
    right: {
      camp: {effects: {relations: {zln: -6, other_minorities_rep: 2, jewish_rep: 2}, factions: {lewica: 3}}, right: -15},
      court: {effects: {relations: {other_minorities_rep: -2}, factions: {lewica: -2}}, right: 5}},
  });
  function ministerShotDue(Q) {
    const S = Q.S;
    if (!ourRuleThree(Q) || Q.time < SHOT_AT || Q.time > SHOT_AT + 2 || c3Record(S).minister_shot) return false;
    const who = shooter(S);
    if (!who) return false;
    const chance = SHOT_CHANCE * (who === 'right' && banned(S) ? SHOT_BANNED : 1);
    return rules.roll(S, 'chapter_three:minister_shot') < chance;
  }
  function ministerShotView(Q) {
    const who = shooter(Q.S);
    Q.pl_c3m_ukrainian = who === 'ukrainian' ? 1 : 0;
    Q.pl_c3m_intro = (who === 'ukrainian' ?
      L('In June 1934 Ukrainian nationalists shoot a minister of our cabinet in Warsaw. The right and part of the officers demand a hard hand against the assassins and the organisations behind them.',
        'W czerwcu 1934 roku ukraińscy nacjonaliści zastrzelili w Warszawie ministra naszego rządu. Prawica i część oficerów żądają twardej ręki wobec zamachowców i organizacji, które za nimi stoją.') :
      L('In June 1934 a Polish nationalist shoots a minister of our cabinet in Warsaw, accusing him of giving Poland away to the minorities. The Left of PPS and our allies among the minorities demand a hard hand against the assassins and the organisations behind them.',
        'W czerwcu 1934 roku polski nacjonalista zastrzelił w Warszawie ministra naszego rządu, zarzucając mu, że oddaje Polskę mniejszościom. Lewica PPS i nasi sojusznicy wśród mniejszości żądają twardej ręki wobec zamachowców i organizacji, które za nimi stoją.')) +
      ' ' + courtsExplain();
    Q.pl_c3m_camp_line = who === 'ukrainian' ?
      L('Cost: 0 resources. The right calms down and the national democrats are less hostile (+3), but the other national minorities turn away from us (−8) and the discontent of the Left of PPS rises (+5). These are two precedents: a later government may use the summary courts and the camp against us.',
        'Koszt: 0 jednostek środków. Prawica się uspokaja, a endecja jest mniej wroga (+3), ale pozostałe mniejszości odwracają się od nas (−8), a niezadowolenie Lewicy PPS wzrasta (+5). To dwa precedensy: późniejszy rząd może użyć sądów doraźnych i obozu przeciw nam.') :
      L('Cost: 0 resources. The right loses its forces, the minorities are closer to us (+2), but our relations with the national democrats worsen (−6) and the discontent of the Left of PPS rises (+3), as it does not want camps without a verdict. These are two precedents: a later government may use the summary courts and the camp against us.',
        'Koszt: 0 jednostek środków. Prawica traci siły, a mniejszości są nam bliższe (+2), ale stosunki z endecją się pogarszają (−6), a niezadowolenie Lewicy PPS wzrasta (+3), bo nie chce obozów bez wyroku. To dwa precedensy: późniejszy rząd może użyć sądów doraźnych i obozu przeciw nam.');
    Q.pl_c3m_court_line = who === 'ukrainian' ?
      L('Cost: 0 resources. We set no precedent, the other national minorities are closer to us (+3) and the Left of PPS is pleased (−2), but the right accuses us of weakness and gathers its forces.',
        'Koszt: 0 jednostek środków. Nie tworzymy precedensu, pozostałe mniejszości są nam bliższe (+3), a Lewica PPS jest zadowolona (−2), ale prawica oskarża nas o słabość i zbiera siły.') :
      L('Cost: 0 resources. We set no precedent and the Left of PPS is pleased (−2), but the right takes heart and the other national minorities fear that we will not protect them (−2).',
        'Koszt: 0 jednostek środków. Nie tworzymy precedensu, a Lewica PPS jest zadowolona (−2), ale prawica nabiera odwagi, a pozostałe mniejszości boją się, że ich nie obronimy (−2).');
  }
  const ministerShotStatus = (Q, choice) => (ministerShotDue(Q) && (choice === 'camp' || choice === 'court') ? OK : no(''));
  function ministerShotChoose(Q, choice) {
    if (!ministerShotStatus(Q, choice).available) throw new Error('ministerShotChoose: ' + choice);
    const S = Q.S, who = shooter(S), spec = OUR_SHOT[who][choice], cause = 'chapter_three:minister_shot:' + choice;
    react(Q, spec.effects, cause);
    rightMove(Q, spec.right, cause);
    if (choice === 'camp') { ourPrecedent(Q, 'summary_courts'); ourPrecedent(Q, 'isolation_camp'); }
    c3Record(S).minister_shot = {choice: choice, t: Q.time, by: who};
    S.history.reasons.push({t: Q.time, kind: 'minister_shot', choice: choice, by: who});
    party.writeMirrors(Q);
    Q.pl_c3m_result = choice === 'camp' ?
      L('The summary courts try the assassins, and the people of the organisations behind them go to a camp without a verdict. Two precedents that a later government may use against us.',
        'Zamachowców sądzą sądy doraźne, a ludzie z organizacji, które za nimi stoją, trafiają do obozu bez wyroku. To dwa precedensy, których późniejszy rząd może użyć przeciw nam.') :
      L('The ordinary courts try the assassins. We set no precedent, but ' + (who === 'ukrainian' ? 'the right says that our cabinet cannot keep order.' : 'the nationalists take heart.'),
        'Zamachowców sądzą zwykłe sądy. Nie tworzymy precedensu, ale ' + (who === 'ukrainian' ? 'prawica mówi, że nasz rząd nie umie utrzymać porządku.' : 'nacjonaliści nabierają odwagi.'));
    return c3Record(S).minister_shot;
  }

  // Our amendment of the constitution (decision 8 of 20 XII 2026; the user's answers „Sejm odzyskuje pełnię władzy oraz coś lewicowego” and
  // „Izba Pracy … Senat blokuje (etap 5)”): a card of the Parliament deck while PPS holds the premiership of a cabinet that is not of the camp.
  // Each change is voted once in the chapter, with the decision of the month, and needs two thirds of the votes in the Sejm and in the Senate
  // with at least half of their members present (art. 125 of the constitution of 1921); the card says beforehand whether we have them. The
  // clubs vote as on any bill of PPS (PolishProjects.sejmCounts), the camp always against; the clubs that made the Senate in 1920 vote against
  // its end. „The Sejm regains its full power” repeals the dissolution on a motion of the cabinet and the decrees of the amendment of 1926 —
  // so our premier can no longer dissolve the Sejm either. „A Chamber of Labour in place of the Senate” gives the unions a voice in the state;
  // a Senate that blocks our laws comes only in stage 5. The effects are game values (P; PL-CARDS-2.02).
  const OUR_AMENDMENTS = Object.freeze(['sejm_power', 'labour_chamber']);
  const OUR_AMENDMENT_NAMES = Object.freeze({sejm_power: ['The Sejm regains its full power', 'Sejm odzyskuje pełnię władzy'],
    labour_chamber: ['A Chamber of Labour in place of the Senate', 'Izba Pracy w miejsce Senatu']});
  const ourAmendmentRecord = S => { const r = c3Record(S); r.our_amendment = r.our_amendment || {}; return r.our_amendment; };
  function ourAmendmentCounts(Q, id) {
    const S = Q.S, institutions = globalThis.PolishInstitutions;
    const bill = {sponsor: 'pps', programme: {institution: 2}, flags: id === 'labour_chamber' ? ['senate_abolition'] : [], pps_vote: 'yes'};
    const campAgainst = counts => {
      const v = counts.club_votes.bbwr;
      if (v && v.vote !== 'no') { counts[v.vote] -= v.seats; counts.no += v.seats; v.vote = 'no'; }
      return counts;
    };
    const sejm = campAgainst(projects.sejmCounts(Q, bill));
    const senate = S.senate.status === 'constituted' ? campAgainst(projects.senateCounts(Q, bill)) : null;
    const sejmPassed = institutions.resolveBallot('constitutional_amendment_sejm', sejm).result === 'passed';
    const senatePassed = senate ? institutions.resolveBallot('constitutional_amendment_senate', senate).result === 'passed' : S.senate.status === 'abolished';
    return {sejm: sejm, senate: senate, sejm_passed: sejmPassed, senate_passed: senatePassed, passed: sejmPassed && senatePassed};
  }
  const amendmentOpen = (S, id) => !ourAmendmentRecord(S)[id] && !(id === 'labour_chamber' && S.senate.status === 'abolished') &&
    !(id === 'sejm_power' && !amendmentDissolution(S));
  const ourAmendmentAvailable = Q => ourRuleThree(Q) && Q.S.cabinet.party === 'pps' && OUR_AMENDMENTS.some(id => amendmentOpen(Q.S, id));
  function ourAmendmentStatus(Q, id) {
    if (OUR_AMENDMENTS.indexOf(id) < 0 || !ourRuleThree(Q) || Q.S.cabinet.party !== 'pps') return no('');
    if (ourAmendmentRecord(Q.S)[id]) return no(L('The Sejm has already voted on this change in this chapter.', 'Sejm już głosował nad tą zmianą w tym rozdziale.'));
    if (id === 'sejm_power' && !amendmentDissolution(Q.S)) return no(L('The amendment of 1926 is not in force.', 'Nowela z 1926 roku nie obowiązuje.'));
    if (id === 'labour_chamber' && Q.S.senate.status === 'abolished') return no(L('There is no Senate any more.', 'Senatu już nie ma.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    return OK;
  }
  function ourAmendmentProspect(Q, id) {
    const c = ourAmendmentCounts(Q, id), r = x => Math.round(x);
    const sejm = L('In the Sejm ' + r(c.sejm.yes) + ' would vote for it and ' + r(c.sejm.no) + ' against', 'W Sejmie za byłoby ' + r(c.sejm.yes) + ' posłów, a przeciw ' + r(c.sejm.no));
    const senate = c.senate ? L(', in the Senate ' + r(c.senate.yes) + ' for and ' + r(c.senate.no) + ' against', ', w Senacie ' + r(c.senate.yes) + ' za i ' + r(c.senate.no) + ' przeciw') : '';
    return sejm + senate + (c.passed ? L(': we have two thirds, so it passes.', ': mamy dwie trzecie, więc zmiana przejdzie.') :
      L(': we lack two thirds' + (c.sejm_passed ? ' in the Senate' : '') + ', so it falls.', ': brakuje nam dwóch trzecich' + (c.sejm_passed ? ' w Senacie' : '') + ', więc zmiana upadnie.'));
  }
  function ourAmendmentView(Q) {
    const S = Q.S;
    Q.pl_c3a_intro = L('As the government we can propose a change of the constitution. It needs two thirds of the votes in the Sejm and in the Senate, with at least half of their members present, and each change comes to a vote once in this chapter.',
      'Jako rząd możemy zaproponować zmianę konstytucji. Potrzebuje ona dwóch trzecich głosów w Sejmie i w Senacie przy obecności co najmniej połowy ich członków, a nad każdą zmianą głosujemy w tym rozdziale tylko raz.');
    Q.pl_c3a_sejm_power_line = L('Cost: 0 resources, the decision of the month. We repeal the amendment of 1926: the President can no longer dissolve the Sejm on a motion of the cabinet or issue decrees, and our premier loses that power too. Democracy grows stronger (+3), the Left (−3) and the Centre of PPS (−2) are pleased, but our relations with ' + withPils(S) + ' worsen (−5). ',
      'Koszt: 0 jednostek środków, decyzja miesiąca. Uchylamy nowelę z 1926 roku: Prezydent nie może już rozwiązać Sejmu na wniosek rządu ani wydawać dekretów, a nasz premier też traci tę możliwość. Demokracja się umacnia (+3), Lewica (−3) i Centrum PPS (−2) są zadowolone, ale stosunki z ' + withPils(S) + ' się pogarszają (−5). ') +
      (amendmentDissolution(S) ? ourAmendmentProspect(Q, 'sejm_power') : '');
    Q.pl_c3a_labour_chamber_line = L('Cost: 0 resources, the decision of the month. In place of the Senate a chamber of the representatives of labour, elected at the next election, so the unions get a voice in the state: the trust of the unions grows (+5), the Left of PPS is pleased (−3), but our relations with the national democrats worsen (−3) and the industrialists are angry. The Senate must vote for its own end. ',
      'Koszt: 0 jednostek środków, decyzja miesiąca. W miejsce Senatu izba przedstawicieli pracy, wybrana w następnych wyborach, więc związki dostają głos w państwie: zaufanie związków rośnie (+5), Lewica PPS jest zadowolona (−3), ale stosunki z endecją się pogarszają (−3), a przemysłowcy są oburzeni. Senat musi sam zagłosować za swoim końcem. ') +
      (S.senate.status === 'constituted' ? ourAmendmentProspect(Q, 'labour_chamber') : '');
    for (const id of OUR_AMENDMENTS) Q['pl_c3a_' + id + '_why'] = ourAmendmentStatus(Q, id).reason;
  }
  const OUR_AMENDMENT_EFFECTS = Object.freeze({
    sejm_power: {passed: {relation: -5, democracy: 3, factions: {lewica: -3, centrum: -2}}, failed: {relation: -2, factions: {lewica: -1}}},
    labour_chamber: {passed: {relations: {zln: -3}, factions: {lewica: -3, zwiazkowcy: -3}}, failed: {factions: {lewica: -1}}},
  });
  function ourAmendmentChoose(Q, id) {
    const status = ourAmendmentStatus(Q, id);
    if (!status.available) throw new Error('ourAmendmentChoose: ' + id + ': ' + status.reason);
    const S = Q.S, t = Q.time, cause = 'chapter_three:our_amendment:' + id;
    rules.commitMainAction(Q, 'parliament.our_amendment.' + id, {amendment: id});
    const c = ourAmendmentCounts(Q, id), effects = OUR_AMENDMENT_EFFECTS[id][c.passed ? 'passed' : 'failed'];
    const factions = {};
    for (const f of Object.keys(effects.factions || {})) if (factionHere(S, f)) factions[f] = effects.factions[f];
    react(Q, Object.assign({}, effects, {factions: factions}), cause);
    ourAmendmentRecord(S)[id] = {t: t, passed: c.passed, sejm: {yes: c.sejm.yes, no: c.sejm.no}, senate: c.senate ? {yes: c.senate.yes, no: c.senate.no} : null};
    S.history.reasons.push({t: t, kind: 'our_amendment', id: id, passed: c.passed});
    const name = OUR_AMENDMENT_NAMES[id];
    let text;
    if (c.passed && id === 'sejm_power') {
      S.chapter_two.amendment = Object.assign({}, S.chapter_two.amendment, {dissolution: false, decrees: false, repealed_at: t});
      text = L('The change passes: the amendment of 1926 is repealed, and from now on only the Sejm itself or its term ends the Sejm, and the laws are made by the chambers alone.',
        'Zmiana przechodzi: nowela z 1926 roku zostaje uchylona i odtąd Sejm kończy się tylko z upływem kadencji albo z własnej woli, a prawa stanowią same izby.');
    } else if (c.passed) {
      projects.abolishSenate(Q, 'labour_chamber', t);
      unionsTrust(S, 5);
      globalThis.PolishEconomy.changeBusinessPressure(S, 5, cause, t, 'our_amendment');
      text = L('The change passes: the Senate ends, and the Chamber of Labour will be elected at the next election. The unions trust us more, and the industrialists are angry.',
        'Zmiana przechodzi: Senat przestaje istnieć, a Izba Pracy zostanie wybrana w następnych wyborach. Związki bardziej nam ufają, a przemysłowcy są oburzeni.');
    } else {
      text = L('„' + name[0] + '” falls short of two thirds' + (c.sejm_passed ? ' in the Senate' : '') + '; the constitution stays as it was.',
        '„' + name[1] + '” nie zdobywa dwóch trzecich głosów' + (c.sejm_passed ? ' w Senacie' : '') + '; konstytucja zostaje bez zmian.');
    }
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    Q.pl_c3a_result = text;
    return ourAmendmentRecord(S)[id];
  }

  // ---- Z — 2.03 (stage 5 of chapter III, the rule of the right; the user's decisions 1A, 2A, 3, 4A and 5 of 20 XII 2026; PL-CARDS-2.03) -----
  // A cabinet led by the national democrats or with them in it, and PPS in opposition. The values are game values (P).
  const rightRuleThree = Q => lateOpen(Q.S) &&
    !!Q.S.cabinet && Q.S.cabinet.status === 'active' && chapterThreeRegime(Q.S) === 'right' && !government.formationPending(Q);
  // The precedents of the right: each lowers democracy and is kept for chapter IV.
  function rightPrecedent(Q, id, democracy) {
    const S = Q.S, r = c3Record(S);
    r.right_precedents = r.right_precedents || [];
    if (r.right_precedents.some(p => p.id === id)) return null;
    politics.addLogEntry(S, 'precedent', 'right:' + id, Q.time);
    S.politics.democracy = clip(S.politics.democracy - democracy, 0, 100);
    const entry = {id: id, t: Q.time, democracy: -democracy};
    r.right_precedents.push(entry);
    S.history.reasons.push({t: Q.time, kind: 'right_precedent', id: id});
    return entry;
  }
  // 1A: Dmowski in the shadow, in one sentence on the opening page and in the news of the month in which the right takes power.
  const DMOWSKI_TEXT = Object.freeze(['Roman Dmowski holds no office, but the ministers listen to his advice.', 'Roman Dmowski nie ma żadnego urzędu, ale ministrowie słuchają jego rad.']);
  const C3R_COST = 2;
  const costWords = n => (n ? L('Cost: ' + n + ' resources. ', 'Koszt: ' + n + ' jednostki środków. ') : L('Cost: 0 resources. ', 'Koszt: 0 jednostek środków. '));
  const needsCash = n => L('Needs ' + n + ' resources.', 'Wymaga ' + n + ' jednostek środków.');
  const payCash = (S, n) => { S.party_orgs.cash = Math.max(0, S.party_orgs.cash - n); };

  // 2A: the young nationalists want more, once from I 1932 to III 1934, at least two months after the right took power. The cabinet lets them into
  // the ministries while the right is agitated (its mobilisation at least 25) and otherwise cuts them off; then the most radical found the
  // National Radical Camp (historically 14 IV 1934, after they left the national democrats). PPS defends the Jewish shops with the Bund,
  // protests, or keeps silent.
  const YOUNG_FROM = rules.timeOf(1932, 1), YOUNG_UNTIL = rules.timeOf(1934, 3), ONR_FOUNDED = rules.timeOf(1934, 4);
  const YOUNG_LET_IN = Object.freeze({democracy: -2, right: 3}), YOUNG_ONR_RIGHT = 3;
  const YOUNG_EFFECTS = Object.freeze({
    defend: {relations: {jewish_rep: 5, zln: -4}, factions: {lewica: -2}, right: 3, cost: C3R_COST},
    protest: {relations: {jewish_rep: 2, zln: -2}, factions: {lewica: -1}},
    silent: {relations: {jewish_rep: -4, zln: 1}, factions: {lewica: 3}},
  });
  const youngDue = Q => rightRuleThree(Q) && Q.time >= Math.max(YOUNG_FROM, (c3Record(Q.S).right_since || Q.time) + 2) && Q.time <= YOUNG_UNTIL && !c3Record(Q.S).young;
  const youngLetIn = S => politics.rightState(S).mobilisation >= politics.RIGHT.agitated;
  function youngView(Q) {
    const S = Q.S, letIn = youngLetIn(S), r = c3Record(S), owpBanned = !!(r.owp && r.owp.banned);
    // Z — 2.03 (the user's note of 20 XII 2026): the card is called „Wzrost antysemityzmu” and says who stands behind it: the young activists
    // of the Camp of Great Poland, the mass organisation of the national democrats, and the nationalist students (PL-CARDS-1.99, PL-CARDS-2.00).
    Q.pl_c3y_intro = L('Antisemitism is growing in the country. Behind it stand the young activists of the ' + (owpBanned ? 'dissolved ' : '') + 'Camp of Great Poland, the organisation of the national democrats, and the nationalist students: they demand a boycott of the Jewish shops and a limit on the number of Jews at the universities, and their squads break the windows of the shops. ',
      'W kraju rośnie antysemityzm. Stoją za nim młodzi działacze ' + (owpBanned ? 'rozwiązanego ' : '') + 'Obozu Wielkiej Polski, organizacji endecji, i nacjonalistyczni studenci: żądają bojkotu żydowskich sklepów i ograniczenia liczby Żydów na uczelniach, a ich bojówki wybijają szyby w sklepach. ') +
      (letIn ? L('The cabinet of the right gives their people posts in the ministries and promises to meet part of their demands.', 'Rząd prawicy daje ich ludziom posady w ministerstwach i obiecuje spełnić część ich żądań.') :
        L('The cabinet of the right cuts itself off from them, and the most radical say they will found a camp of their own.', 'Rząd prawicy odcina się od nich, a najradykalniejsi zapowiadają, że założą własny obóz.'));
    Q.pl_c3y_defend_line = costWords(C3R_COST) + L('Our workers and the squads of the Bund stand in front of the shops. The Jewish MPs are closer to us (+5) and the Left of PPS is pleased (−2), but our relations with the national democrats worsen (−4) and the right gathers its forces against us.',
      'Nasi robotnicy i bojówki Bundu stają przed sklepami. Posłowie żydowscy są nam bliżsi (+5), a Lewica PPS jest zadowolona (−2), ale stosunki z endecją się pogarszają (−4), a prawica gromadzi siły przeciw nam.');
    Q.pl_c3y_defend_why = S.party_orgs.cash + 1e-9 < C3R_COST ? needsCash(C3R_COST) : '';
    Q.pl_c3y_protest_line = costWords(0) + L('We speak against the boycott and the violence. The Jewish MPs are closer to us (+2), but our relations with the national democrats worsen (−2).',
      'Występujemy przeciw bojkotowi i przemocy. Posłowie żydowscy są nam bliżsi (+2), ale stosunki z endecją się pogarszają (−2).');
    Q.pl_c3y_silent_line = costWords(0) + L('The national democrats are a little less hostile to us (+1), but the Jewish MPs turn away from us (−4) and the discontent of the Left of PPS rises (+3).',
      'Endecja jest wobec nas trochę mniej wroga (+1), ale posłowie żydowscy odwracają się od nas (−4), a niezadowolenie Lewicy PPS wzrasta (+3).');
  }
  function youngStatus(Q, choice) {
    if (!youngDue(Q) || !YOUNG_EFFECTS[choice]) return no('');
    const cost = YOUNG_EFFECTS[choice].cost || 0;
    return Q.S.party_orgs.cash + 1e-9 < cost ? no(needsCash(cost)) : OK;
  }
  function youngChoose(Q, choice) {
    const status = youngStatus(Q, choice);
    if (!status.available) throw new Error('youngChoose: ' + choice + (status.reason ? ': ' + status.reason : ''));
    const S = Q.S, spec = YOUNG_EFFECTS[choice], cause = 'chapter_three:young:' + choice, letIn = youngLetIn(S);
    payCash(S, spec.cost || 0);
    react(Q, spec, cause);
    rightMove(Q, spec.right || 0, cause);
    if (letIn) {
      S.politics.democracy = clip(S.politics.democracy + YOUNG_LET_IN.democracy, 0, 100);
      rightMove(Q, YOUNG_LET_IN.right, 'chapter_three:young:let_in');
    }
    c3Record(S).young = {choice: choice, t: Q.time, government: letIn ? 'let_in' : 'cut', onr_at: null};
    S.history.reasons.push({t: Q.time, kind: 'young_nationalists', choice: choice, government: letIn ? 'let_in' : 'cut'});
    party.writeMirrors(Q);
    Q.pl_c3y_result = ({
      defend: L('Our workers and the squads of the Bund guard the shops in the Jewish quarters, and the boycott weakens there.',
        'Nasi robotnicy i bojówki Bundu pilnują sklepów w żydowskich dzielnicach i bojkot tam słabnie.'),
      protest: L('PPS speaks against the boycott and the violence in the Sejm and in its press.', 'PPS występuje w Sejmie i w prasie przeciw bojkotowi i przemocy.'),
      silent: L('PPS says nothing about the boycott.', 'PPS milczy o bojkocie.'),
    })[choice] + ' ' + (letIn ? L('The young nationalists get posts in the ministries, and democracy weakens.', 'Młodzi narodowcy dostają posady w ministerstwach, a demokracja słabnie.') :
      L('The young nationalists are left without posts; the most radical will found a camp of their own.', 'Młodzi narodowcy zostają bez posad; najradykalniejsi założą własny obóz.'));
    return c3Record(S).young;
  }

  // 3 (the user's note: the Christian Democrats and Piast may vote for it, depending on the coalition; leaving the hall makes no sense in a
  // parliamentary government): the national amendment, once from I 1933, at least three months after the right took power. The cabinet strikes
  // out arts 109 and 110 of the constitution, the right of the minorities to cultivate their language and to found their own schools at their
  // own cost (alternate history). The clubs vote as on a bill of the cabinet: its parties for it, the others by their views; PPS, the
  // communists and the minorities against. It needs two thirds in the Sejm and in the Senate (art. 125). PPS votes against, or votes against
  // and calls meetings and a strike with the organisations of the minorities, which brings the clubs outside the cabinet with good relations
  // with us (50 or more) to vote against too.
  const NATIONAL_FROM = rules.timeOf(1933, 1), NATIONAL_GOOD = 50;
  const NATIONAL_EFFECTS = Object.freeze({
    against: {relations: {other_minorities_rep: 2, jewish_rep: 2, zln: -2}},
    protest: {relations: {other_minorities_rep: 5, jewish_rep: 5, zln: -4}, right: 4, cost: C3R_COST},
  });
  const NATIONAL_PASSED = Object.freeze({democracy: -3}), NATIONAL_FAILED_RIGHT = -5;
  const nationalDue = Q => rightRuleThree(Q) && Q.time >= Math.max(NATIONAL_FROM, (c3Record(Q.S).right_since || Q.time) + 3) && !c3Record(Q.S).national_amendment;
  // The clubs outside the cabinet that vote against: the left, the minorities and the camp of Piłsudski with its splinter of PPS, which in
  // opposition does not help the national democrats to change the constitution. The stance of the camp is a gameplay simplification (its own
  // stance on such an amendment: TBD — historical research required; PL-CARDS-2.03).
  const NATIONAL_AGAINST = Object.freeze(['pps', 'kpp', 'jewish_rep', 'other_minorities_rep', 'minorities_bloc', 'bbwr', 'pps_dfr']);
  function nationalCounts(Q, protest) {
    const S = Q.S, institutions = globalThis.PolishInstitutions, c = S.cabinet;
    const bound = [c.party].concat(c.partner_ids || [], c.supporter_ids || []).filter(Boolean);
    const bill = {sponsor: 'cabinet', programme: {autonomy: -2}, flags: [], pps_vote: 'no'};
    const turn = (counts, club, vote) => {
      const v = counts.club_votes[club];
      if (!v || v.vote === vote) return;
      counts[v.vote] -= v.seats;
      counts[vote] += v.seats;
      v.vote = vote;
    };
    const adjust = counts => {
      for (const club of Object.keys(counts.club_votes)) {
        if (bound.indexOf(club) >= 0) turn(counts, club, 'yes');
        else if (NATIONAL_AGAINST.indexOf(club) >= 0) turn(counts, club, 'no');
        else if (protest && (S.actors.relations[club] || 0) >= NATIONAL_GOOD) turn(counts, club, 'no');
      }
      return counts;
    };
    const sejm = adjust(projects.sejmCounts(Q, bill));
    const senate = S.senate.status === 'constituted' ? projects.senateFromClubVotes(Q, sejm.club_votes) : null;
    const sejmPassed = institutions.resolveBallot('constitutional_amendment_sejm', sejm).result === 'passed';
    const senatePassed = senate ? institutions.resolveBallot('constitutional_amendment_senate', senate).result === 'passed' : true;
    return {sejm: sejm, senate: senate, sejm_passed: sejmPassed, senate_passed: senatePassed, passed: sejmPassed && senatePassed};
  }
  function nationalProspect(Q, protest) {
    const c = nationalCounts(Q, protest), r = x => Math.round(x);
    return L('In the Sejm ' + r(c.sejm.yes) + ' would vote for it and ' + r(c.sejm.no) + ' against', 'W Sejmie za byłoby ' + r(c.sejm.yes) + ' posłów, a przeciw ' + r(c.sejm.no)) +
      (c.senate ? L(', in the Senate ' + r(c.senate.yes) + ' for and ' + r(c.senate.no) + ' against', ', w Senacie ' + r(c.senate.yes) + ' za i ' + r(c.senate.no) + ' przeciw') : '') +
      (c.passed ? L(': the right has two thirds, so the change passes.', ': prawica ma dwie trzecie, więc zmiana przejdzie.') :
        L(': the right lacks two thirds, so the change falls.', ': prawicy brakuje dwóch trzecich, więc zmiana upadnie.'));
  }
  function nationalView(Q) {
    const S = Q.S;
    Q.pl_c3m_intro = L('The cabinet of the right proposes to strike out articles 109 and 110 of the constitution, so that the national minorities lose the right to cultivate their language and to found their own schools. The change needs two thirds of the votes in the Sejm and in the Senate, and the parties of the cabinet will vote for it.',
      'Rząd prawicy proponuje skreślić z konstytucji artykuły 109 i 110, żeby mniejszości narodowe straciły prawo do pielęgnowania swojej mowy i do zakładania własnych szkół. Zmiana potrzebuje dwóch trzecich głosów w Sejmie i w Senacie, a partie rządu zagłosują za nią.');
    Q.pl_c3m_against_line = costWords(0) + L('The national minorities are closer to us (+2), and our relations with the national democrats worsen (−2). ',
      'Mniejszości narodowe są nam bliższe (+2), a stosunki z endecją się pogarszają (−2). ') + nationalProspect(Q, false);
    Q.pl_c3m_protest_line = costWords(C3R_COST) + L('Meetings and a strike with the organisations of the minorities, so that the clubs outside the cabinet with which we have good relations vote against too. The minorities are clearly closer to us (+5), but our relations with the national democrats worsen (−4) and the right gathers its forces against us. ',
      'Wiece i strajk razem z organizacjami mniejszości, żeby przeciw zagłosowały też kluby spoza rządu, z którymi mamy dobre stosunki. Mniejszości są nam wyraźnie bliższe (+5), ale stosunki z endecją się pogarszają (−4), a prawica gromadzi siły przeciw nam. ') + nationalProspect(Q, true);
    Q.pl_c3m_protest_why = S.party_orgs.cash + 1e-9 < C3R_COST ? needsCash(C3R_COST) : '';
  }
  function nationalStatus(Q, choice) {
    if (!nationalDue(Q) || !NATIONAL_EFFECTS[choice]) return no('');
    const cost = NATIONAL_EFFECTS[choice].cost || 0;
    return Q.S.party_orgs.cash + 1e-9 < cost ? no(needsCash(cost)) : OK;
  }
  function nationalChoose(Q, choice) {
    const status = nationalStatus(Q, choice);
    if (!status.available) throw new Error('nationalChoose: ' + choice + (status.reason ? ': ' + status.reason : ''));
    const S = Q.S, spec = NATIONAL_EFFECTS[choice], cause = 'chapter_three:national_amendment:' + choice;
    const counts = nationalCounts(Q, choice === 'protest');
    payCash(S, spec.cost || 0);
    react(Q, spec, cause);
    rightMove(Q, spec.right || 0, cause);
    if (counts.passed) {
      S.politics.democracy = clip(S.politics.democracy + NATIONAL_PASSED.democracy, 0, 100);
      rightPrecedent(Q, 'national_amendment', 0);
    } else rightMove(Q, NATIONAL_FAILED_RIGHT, cause + ':failed');
    const r = x => Math.round(x);
    c3Record(S).national_amendment = {choice: choice, t: Q.time, passed: counts.passed, sejm: {yes: r(counts.sejm.yes), no: r(counts.sejm.no)},
      senate: counts.senate ? {yes: r(counts.senate.yes), no: r(counts.senate.no)} : null};
    S.history.reasons.push({t: Q.time, kind: 'national_amendment', choice: choice, passed: counts.passed});
    party.writeMirrors(Q);
    const tally = L('In the Sejm ' + r(counts.sejm.yes) + ' MPs voted for it and ' + r(counts.sejm.no) + ' against', 'W Sejmie za głosowało ' + r(counts.sejm.yes) + ' posłów, a przeciw ' + r(counts.sejm.no)) +
      (counts.senate ? L(', in the Senate ' + r(counts.senate.yes) + ' for and ' + r(counts.senate.no) + ' against.', ', w Senacie ' + r(counts.senate.yes) + ' za i ' + r(counts.senate.no) + ' przeciw.') : '.');
    Q.pl_c3m_result = (choice === 'protest' ? L('Meetings and a strike against the change go through the towns of the east and the Jewish quarters. ', 'Wiece i strajk przeciw zmianie przechodzą przez miasta wschodu i dzielnice żydowskie. ') : '') +
      tally + ' ' + (counts.passed ? L('The change passes: the minorities lose their rights, and democracy weakens (−3).', 'Zmiana przechodzi: mniejszości tracą swoje prawa, a demokracja słabnie (−3).') :
        L('The change falls, and the right loses its momentum.', 'Zmiana upada, a prawica traci rozpęd.'));
    return c3Record(S).national_amendment;
  }

  // 5 (without a protest): the right prepares the election, three months before an election under its rule. Without our observers the count
  // takes 2 points of the votes from the left (PPS, the communists and PSL Wyzwolenie) and gives them to the national democrats; our men and
  // those of the unions in the commissions save half of it, and up to nine tenths with strong unions.
  const RIGHT_ABUSE = 2, RIGHT_ABUSE_LEFT = Object.freeze(['pps', 'kpp', 'psl_wyzwolenie']);
  function unionReach(S) {
    const list = Object.keys(S.unions || {}).map(id => S.unions[id].reach || 0);
    return list.length ? list.reduce((a, b) => a + b, 0) / list.length / 100 : 0;
  }
  const observersSave = S => 0.5 + 0.4 * clip(unionReach(S), 0, 1);
  function rightElectionDue(Q) {
    if (!rightRuleThree(Q)) return false;
    // Z — 2.11 (W4A): in chapter IV a cabinet of the right with a majority of its own passes its own electoral law instead (rightLawDue).
    if (rightLawCase(Q)) return false;
    const S = Q.S, next = S.parliament.next_election, r = c3Record(S);
    return !!next && Number.isFinite(next.time) && Q.time >= next.time - 3 && Q.time < next.time && !(r.right_election && r.right_election.election_id === next.id);
  }
  function rightElectionView(Q) {
    const S = Q.S, save = observersSave(S), kept = Math.round(RIGHT_ABUSE * (1 - save) * 10) / 10;
    const pts = x => String(x).replace('.', L('.', ','));
    Q.pl_c3e_intro = L('The cabinet of the right prepares the election: its officials sit in the electoral commissions and can add votes to its lists. Without our men in the commissions the left will lose about ' + RIGHT_ABUSE + ' points of its votes to the national democrats.',
      'Rząd prawicy szykuje wybory: jego urzędnicy zasiadają w komisjach wyborczych i mogą dopisać głosy jego listom. Bez naszych ludzi w komisjach lewica straci na rzecz endecji około ' + RIGHT_ABUSE + ' punktów głosów.');
    Q.pl_c3e_observers_line = costWords(C3R_COST) + L('Our men and those of the unions watch the count; the stronger our unions, the more votes we save. The left will lose about ' + pts(kept) + ' points instead of ' + RIGHT_ABUSE + '.',
      'Nasi ludzie i ludzie związków pilnują liczenia głosów; im silniejsze nasze związki, tym więcej głosów ocalimy. Lewica straci około ' + pts(kept) + ' punktu zamiast ' + RIGHT_ABUSE + '.');
    Q.pl_c3e_observers_why = S.party_orgs.cash + 1e-9 < C3R_COST ? needsCash(C3R_COST) : '';
    Q.pl_c3e_nothing_line = costWords(0) + L('We keep our resources for the campaign itself, but the left loses about ' + RIGHT_ABUSE + ' points of its votes to the national democrats.',
      'Zachowujemy środki na samą kampanię, ale lewica traci na rzecz endecji około ' + RIGHT_ABUSE + ' punktów głosów.');
  }
  function rightElectionStatus(Q, choice) {
    if (!rightElectionDue(Q) || ['observers', 'nothing'].indexOf(choice) < 0) return no('');
    return choice === 'observers' && Q.S.party_orgs.cash + 1e-9 < C3R_COST ? no(needsCash(C3R_COST)) : OK;
  }
  function rightElectionChoose(Q, choice) {
    const status = rightElectionStatus(Q, choice);
    if (!status.available) throw new Error('rightElectionChoose: ' + choice + (status.reason ? ': ' + status.reason : ''));
    const S = Q.S, next = S.parliament.next_election;
    const points = Math.round(RIGHT_ABUSE * (choice === 'observers' ? 1 - observersSave(S) : 1) * 100) / 100;
    if (choice === 'observers') payCash(S, C3R_COST);
    c3Record(S).right_election = {election_id: next.id, choice: choice, t: Q.time, points: points, applied: null};
    S.history.reasons.push({t: Q.time, kind: 'right_election', choice: choice, points: points});
    party.writeMirrors(Q);
    Q.pl_c3e_result = choice === 'observers' ? L('Our men and those of the unions will sit in the commissions on the day of the election.', 'Nasi ludzie i ludzie związków zasiądą w komisjach w dniu wyborów.') :
      L('We leave the commissions to the officials of the cabinet and spend nothing on them.', 'Zostawiamy komisje urzędnikom rządu i nic na nie nie wydajemy.');
    return c3Record(S).right_election;
  }
  // Called by electionAbuse on the votes in % of the election that the card prepared.
  function rightElectionAbuse(Q, votes) {
    const S = Q.S, r = c3Record(S), plan = r && r.right_election, pending = Q.sejm_pending;
    if (!plan || plan.applied !== null || !pending || !S.parliament.next_election || S.parliament.next_election.id !== plan.election_id) return 0;
    const left = RIGHT_ABUSE_LEFT.filter(p => typeof votes[p] === 'number'), sum = left.reduce((n, p) => n + votes[p], 0);
    if (typeof votes.zln !== 'number' || !(sum > 0) || !(plan.points > 0)) { plan.applied = 0; return 0; }
    const amount = Math.min(plan.points, sum);
    for (const p of left) votes[p] -= amount * votes[p] / sum;
    votes.zln += amount;
    plan.applied = amount;
    return amount;
  }

  // 4A: the summary courts (IX 1931) and the camp without a verdict (VI 1934) under the right: for the communists and the Ukrainian activists.
  // PPS defends all of them, defends the law but not the KPP, or keeps silent. Both are precedents of the right.
  const RIGHT_REPRESSION = Object.freeze({
    courts: {
      all: {relations: {other_minorities_rep: 4, kpp: 3, zln: -4}, factions: {lewica: -3, pilsudczycy: 2}, right: 3},
      law: {relations: {other_minorities_rep: 3, zln: -2}, factions: {lewica: 2}},
      quiet: {relations: {other_minorities_rep: -4, zln: 1}, factions: {lewica: 3}},
    },
    bereza: {
      all: {relations: {other_minorities_rep: 4, kpp: 3, zln: -5}, factions: {lewica: -3, pilsudczycy: 2}, right: 4},
      law: {relations: {other_minorities_rep: 3, zln: -3}, factions: {lewica: 2}},
      quiet: {relations: {other_minorities_rep: -4, zln: 1}, factions: {lewica: 4}},
    },
  });
  function rightRepression(Q, card, choice) {
    const S = Q.S, spec = RIGHT_REPRESSION[card][choice], cause = 'chapter_three:' + card + ':right:' + choice;
    react(Q, spec, cause);
    rightMove(Q, spec.right || 0, cause);
    if (choice === 'all' || choice === 'law') rules.seedProfile(Q, 'federalism', 1, cause);
    rightPrecedent(Q, card === 'courts' ? 'summary_courts' : 'isolation_camp', card === 'courts' ? 2 : 3);
    c3Record(S)[card] = {choice: choice, t: Q.time, regime: 'right'};
    S.history.reasons.push({t: Q.time, kind: card === 'courts' ? 'summary_courts' : 'bereza', choice: choice, regime: 'right'});
    party.writeMirrors(Q);
    const what = card === 'courts' ? L('the summary courts', 'sądom doraźnym') : L('the camp without a verdict', 'obozowi bez wyroku');
    return ({
      all: L('PPS speaks in the Sejm and in its press against ' + what + ' for everyone arrested, the communists too.', 'PPS występuje w Sejmie i w prasie przeciw ' + what + ' dla wszystkich aresztowanych, także komunistów.'),
      law: L('PPS demands the ordinary courts for the Ukrainian activists, but does not stand up for the communists.', 'PPS żąda zwykłych sądów dla działaczy ukraińskich, ale nie staje w obronie komunistów.'),
      quiet: L('PPS keeps silent.', 'PPS milczy.'),
    })[choice];
  }


  // 6A: our precedents in the hands of the right. Each precedent of our rule (ourPrecedent: the ban by regulation, the summary courts, the camp
  // without a verdict) comes back once, as a card of its own, three months after the right took power and three months after the previous one.
  // The right does to us what we did: it dissolves our Milicja (or the Workers' University Society, TUR, when we have no Milicja) by regulation,
  // puts the leaders of strikes, our activists among them, before the summary courts, or locks our activists up in the camp. PPS protests,
  // calls a strike, or submits. The values are game values (P).
  const PRECEDENT_RETURN_DELAY = 3, PRECEDENT_GAP = 3, PRECEDENT_SCENE = 'polish_event_right_precedent';
  const PRECEDENT_RETURN = Object.freeze({
    organisation_ban: {},
    summary_courts: {reach: 5},
    isolation_camp: {readiness: 8},
  });
  const PRECEDENT_EFFECTS = Object.freeze({
    protest: {credibility: -3},
    strike: {cost: C3R_COST},
    submit: {relations: {zln: 2}, factions: {lewica: 3}},
  });
  const PRECEDENT_STRIKE = Object.freeze({won_trust: 3, right: 3});
  function precedentStrikeChance(S) {
    return Math.round(clip(unionMean(S, 'readiness') / 200 + unionMean(S, 'reach') / 200 - 0.2, 0.1, 0.6) * 100) / 100;
  }
  function schedulePrecedent(Q, t) {
    const S = Q.S, r = c3Record(S);
    if (!rightRuleThree(Q) || !r.right_since || r.precedent_due) return null;
    r.precedent_returns = r.precedent_returns || {};
    const next = (r.precedents || []).map(p => p.id).filter(id => PRECEDENT_RETURN[id] && !r.precedent_returns[id])[0];
    if (!next) return null;
    const last = Object.keys(r.precedent_returns).reduce((m, id) => Math.max(m, r.precedent_returns[id].t + PRECEDENT_GAP), r.right_since + PRECEDENT_RETURN_DELAY);
    if (t + 1 < last) return null;
    r.precedent_due = next;
    S.politics.due = S.politics.due || {};
    S.politics.due[PRECEDENT_SCENE] = next;
    return next;
  }
  const precedentDue = Q => rightRuleThree(Q) && !!c3Record(Q.S).precedent_due && !(c3Record(Q.S).precedent_returns || {})[c3Record(Q.S).precedent_due];
  const militiaAlive = S => !!S.militia && !S.militia.banned && (S.militia.strength || 0) > 0;
  // What the precedent does to us: [the future, for the options; the present, for the result].
  function precedentHitWords(S, id) {
    if (id === 'organisation_ban') return militiaAlive(S) ? [L('the Milicja will be dissolved', 'Milicja zostanie rozwiązana'), L('the Milicja is dissolved', 'Milicja zostaje rozwiązana')] :
      [L('TUR will be dissolved', 'TUR zostanie rozwiązany'), L('TUR is dissolved', 'TUR zostaje rozwiązany')];
    if (id === 'summary_courts') return [L('the strike leaders will stand before the summary courts, and the unions will lose part of their members (−5)', 'przywódcy strajków staną przed sądami doraźnymi, a związki stracą część członków (−5)'),
      L('the strike leaders stand before the summary courts, and the unions lose part of their members (−5)', 'przywódcy strajków stają przed sądami doraźnymi, a związki tracą część członków (−5)')];
    return [L('our activists will go to the camp, and the unions will be less ready to fight (−8)', 'nasi działacze trafią do obozu, a związki będą mniej gotowe do walki (−8)'),
      L('our activists go to the camp, and the unions are less ready to fight (−8)', 'nasi działacze trafiają do obozu, a związki są mniej gotowe do walki (−8)')];
  }
  function precedentView(Q) {
    const S = Q.S, id = c3Record(S).precedent_due;
    if (!id) return null;
    const hit = precedentHitWords(S, id)[0], chance = precedentStrikeChance(S);
    Q.pl_c3x_intro = ({
      organisation_ban: militiaAlive(S) ?
        L('The cabinet of the right dissolves our Milicja by a regulation, as our cabinet dissolved an organisation of the nationalists by a regulation. The press of the national democrats reminds everyone that we were the first to ban an organisation without a law.',
          'Rząd prawicy rozwiązuje rozporządzeniem naszą Milicję, tak jak nasz rząd rozwiązał rozporządzeniem organizację narodowców. Endecka prasa przypomina, że to my pierwsi zakazaliśmy organizacji bez ustawy.') :
        L('The cabinet of the right dissolves the Workers\u2019 University Society, TUR, by a regulation, as our cabinet dissolved an organisation of the nationalists by a regulation. The press of the national democrats reminds everyone that we were the first to ban an organisation without a law.',
          'Rząd prawicy rozwiązuje rozporządzeniem Towarzystwo Uniwersytetu Robotniczego, czyli TUR, tak jak nasz rząd rozwiązał rozporządzeniem organizację narodowców. Endecka prasa przypomina, że to my pierwsi zakazaliśmy organizacji bez ustawy.'),
      summary_courts: L('After a wave of strikes the cabinet of the right puts their leaders, our activists among them, before the summary courts, as our cabinet put the assassins before them. The press of the national democrats reminds everyone that we were the first to use courts without an investigation.',
        'Po fali strajków rząd prawicy stawia ich przywódców, także naszych działaczy, przed sądami doraźnymi, tak jak nasz rząd postawił przed nimi zamachowców. Endecka prasa przypomina, że to my pierwsi sięgnęliśmy po sądy bez śledztwa.'),
      isolation_camp: L('The cabinet of the right locks our activists up without a verdict in a camp like the one our cabinet opened. The press of the national democrats reminds everyone that we were the first to lock people up without a court.',
        'Rząd prawicy zamyka naszych działaczy bez wyroku w obozie takim jak ten, który otworzył nasz rząd. Endecka prasa przypomina, że to my pierwsi zamykaliśmy ludzi bez sądu.'),
    })[id];
    Q.pl_c3x_protest_line = costWords(0) + L('The right answers that we did the same, so our credibility falls (−3). ', 'Prawica odpowiada, że sami tak robiliśmy, więc nasza wiarygodność spada (−3). ') + capital(hit) + '.';
    const odds = chance >= 0.45 ? L('an even chance', 'równe szanse') : chance >= 0.3 ? L('some chance', 'pewne szanse') : L('a small chance', 'małe szanse');
    Q.pl_c3x_strike_line = costWords(C3R_COST) + L('The strike has ' + odds + ' today, and the right will gather its forces against us either way. If it holds, the cabinet gives way and the unions trust us more (+3); if not, ' + hit + '.',
      'Strajk ma dziś ' + odds + ', a prawica i tak zgromadzi przeciw nam siły. Jeśli się utrzyma, rząd ustąpi, a związki będą nam bardziej ufać (+3); jeśli nie, ' + hit + '.');
    Q.pl_c3x_strike_why = S.party_orgs.cash + 1e-9 < C3R_COST ? needsCash(C3R_COST) : '';
    Q.pl_c3x_submit_line = costWords(0) + L('We avoid a clash with the cabinet and the national democrats are less hostile (+2), but the discontent of the Left of PPS rises (+3). ',
      'Unikamy starcia z rządem, a endecja jest wobec nas mniej wroga (+2), ale niezadowolenie Lewicy PPS wzrasta (+3). ') + capital(hit) + '.';
    return id;
  }
  function precedentStatus(Q, choice) {
    if (!precedentDue(Q) || !PRECEDENT_EFFECTS[choice]) return no('');
    const cost = PRECEDENT_EFFECTS[choice].cost || 0;
    return Q.S.party_orgs.cash + 1e-9 < cost ? no(needsCash(cost)) : OK;
  }
  function precedentHit(Q, id) {
    const S = Q.S, spec = PRECEDENT_RETURN[id];
    if (id === 'organisation_ban') {
      if (militiaAlive(S)) S.militia.banned = true;
      else S.party_orgs.tur.level = 0;
      return;
    }
    const field = id === 'summary_courts' ? 'reach' : 'readiness', delta = id === 'summary_courts' ? spec.reach : spec.readiness;
    for (const u of Object.keys(S.unions || {})) S.unions[u][field] = clip((S.unions[u][field] || 0) - delta, 0, 100);
  }
  function precedentChoose(Q, choice) {
    const status = precedentStatus(Q, choice);
    if (!status.available) throw new Error('precedentChoose: ' + choice + (status.reason ? ': ' + status.reason : ''));
    const S = Q.S, r = c3Record(S), id = r.precedent_due, cause = 'chapter_three:right_precedent:' + id + ':' + choice, spec = PRECEDENT_EFFECTS[choice];
    const hit = capital(precedentHitWords(S, id)[1]);
    payCash(S, spec.cost || 0);
    react(Q, spec, cause);
    let won = null;
    if (choice === 'strike') {
      won = rules.roll(S, cause) < precedentStrikeChance(S);
      rightMove(Q, PRECEDENT_STRIKE.right, cause);
      if (won) unionsTrust(S, PRECEDENT_STRIKE.won_trust);
    }
    if (!won) precedentHit(Q, id);
    r.precedent_returns = r.precedent_returns || {};
    r.precedent_returns[id] = {choice: choice, t: Q.time, won: won};
    r.precedent_due = null;
    S.history.reasons.push({t: Q.time, kind: 'right_precedent_return', id: id, choice: choice, won: won});
    party.writeMirrors(Q);
    Q.pl_c3x_result = choice === 'strike' ? (won ? L('The strike holds, and the cabinet of the right gives way. The unions trust us more (+3).', 'Strajk się utrzymuje, a rząd prawicy ustępuje. Związki bardziej nam ufają (+3).') :
      L('The strike breaks down. ', 'Strajk się załamuje. ') + hit + '.') :
      (choice === 'protest' ? L('PPS protests in the Sejm and in its press. ', 'PPS protestuje w Sejmie i w prasie. ') : L('PPS submits. ', 'PPS się podporządkowuje. ')) + hit + '.';
    return r.precedent_returns[id];
  }

  // ---- Z — 1.99 (stage 3, part c): the final verdict of the Brest trial and the insurance in one office (PL-CARDS-1.99) -----------------
  const unionsTrust = (S, delta) => {
    for (const id of Object.keys(S.unions || {})) S.unions[id].trust = clip((S.unions[id].trust || 0) + delta, 0, 100);
  };
  // The Brest trial, X 1933: the verdicts become final. Only when the arrests of 1930 hit PPS, our resistance did not free the prisoners, no
  // amnesty was won (the card „Warunki poparcia”) and PPS does not sit in the cabinet of the camp. Prison earns the respect of the workers but
  // costs the party its leaders for a year; emigration keeps them free, but the camp speaks of flight. The choice is kept for chapter IV.
  const BREST_TRIAL_AT = rules.timeOf(1933, 10), BREST_PRISON_MONTHS = 12, BREST_PRISON_REACH = 5, BREST_PRISON_TRUST = 5;
  const BREST_TRIAL_EFFECTS = Object.freeze({
    prison: {factions: {lewica: -3}, credibility: 2},
    emigration: {factions: {lewica: 2, centrum: -2}, credibility: -2},
  });
  function brestTrialDue(Q) {
    if (!campRuleThree(Q) || Q.time < BREST_TRIAL_AT || Q.time > BREST_TRIAL_AT + 2) return false;
    const S = Q.S, record = c3Record(S), arrests = stageEvents(S).arrests;
    return !record.brest_trial && !record.amnesty && !!arrests && !!arrests.happened && arrests.pps_mode === 'opposition' && !arrests.freed &&
      ppsMode(S) !== 'member';
  }
  const brestTrialStatus = (Q, choice) => (brestTrialDue(Q) && BREST_TRIAL_EFFECTS[choice] ? OK : no(''));
  function brestTrialView(Q) {
    Q.pl_c3t_emigration_line = lsiHas(Q.S, 'czech') ?
      L('Cost: 0 resources. The Czechoslovak socialists take our people in, and the Centre of PPS is pleased (−2), but the discontent of the Left of PPS rises (+2).',
        'Koszt: 0 jednostek środków. Czechosłowaccy socjaliści przyjmują naszych ludzi, a Centrum PPS jest zadowolone (−2), ale niezadowolenie Lewicy PPS wzrasta (+2).') :
      L('Cost: 0 resources. Our people are safe and the Centre of PPS is pleased (−2), but the camp speaks of flight: our credibility falls (−2) and the discontent of the Left of PPS rises (+2).',
        'Koszt: 0 jednostek środków. Nasi ludzie są bezpieczni, a Centrum PPS jest zadowolone (−2), ale sanacja mówi o ucieczce: nasza wiarygodność spada (−2), a niezadowolenie Lewicy PPS wzrasta (+2).');
  }
  function brestTrialChoose(Q, choice) {
    if (!brestTrialStatus(Q, choice).available) throw new Error('brestTrialChoose: ' + choice);
    const S = Q.S, cause = 'chapter_three:brest_trial:' + choice;
    // Z — 2.07 (M3): with the shelter of the Czechoslovak socialists the emigration costs no credibility.
    const shelter = choice === 'emigration' && lsiHas(S, 'czech');
    react(Q, shelter ? Object.assign({}, BREST_TRIAL_EFFECTS.emigration, {credibility: 0}) : BREST_TRIAL_EFFECTS[choice], cause);
    if (choice === 'prison') {
      unionsTrust(S, BREST_PRISON_TRUST);
      party.addPressRestriction(Q, {id: 'brest_prison:t' + Q.time, event_id: cause, reach_penalty: BREST_PRISON_REACH, expires_at: Q.time + BREST_PRISON_MONTHS});
    }
    c3Record(S).brest_trial = {choice: choice, t: Q.time};
    S.history.reasons.push({t: Q.time, kind: 'brest_trial', choice: choice});
    party.writeMirrors(Q);
    Q.pl_c3t_result = ({
      prison: L('Our leaders report to prison. The workers respect them for it, but for a year the party works without them.',
        'Nasi przywódcy zgłaszają się do więzienia. Robotnicy ich za to szanują, ale przez rok partia działa bez nich.'),
      emigration: shelter ?
        L('Our leaders leave for Czechoslovakia before the police come for them, and the socialists there take them in. They are safe and keep working from abroad, and their departure does not harm our credibility.',
          'Nasi przywódcy wyjeżdżają do Czechosłowacji, zanim przyjdzie po nich policja, a tamtejsi socjaliści ich przyjmują. Są bezpieczni i działają dalej z zagranicy, a ich wyjazd nie szkodzi naszej wiarygodności.') :
        L('Our leaders leave the country before the police come for them. They are safe and keep working from abroad, but the press of the camp writes of flight.',
          'Nasi przywódcy wyjeżdżają z kraju, zanim przyjdzie po nich policja. Są bezpieczni i działają dalej z zagranicy, ale prasa sanacji pisze o ucieczce.'),
    })[choice];
    return c3Record(S).brest_trial;
  }

  // The insurance in one office, III 1933 (the law of 28 III 1933; the Social Insurance Institution, ZUS, by the decree of 24 X 1934): the sick
  // funds and the other insurances are joined in one system, with pensions for the workers, lower sick pay and the farm workers left out. PPS
  // backs it, says it is too little, or stands against the central insurance, as „Robotnik” did.
  const INSURANCE_AT = rules.timeOf(1933, 3);
  const INSURANCE_EFFECTS = Object.freeze({
    good: {relation: 2, factions: {centrum: -2, lewica: 3}, trust: -2},
    too_little: {relation: -1, factions: {lewica: -2}, trust: 2},
    against: {relation: -3, factions: {lewica: -3, pilsudczycy: 2}, trust: 3},
  });
  const insuranceDue = Q => campRuleThree(Q) && Q.time >= INSURANCE_AT && Q.time <= INSURANCE_AT + 2 && !c3Record(Q.S).insurance;
  const insuranceStatus = (Q, choice) => (insuranceDue(Q) && INSURANCE_EFFECTS[choice] ? OK : no(''));
  function insuranceChoose(Q, choice) {
    if (!insuranceStatus(Q, choice).available) throw new Error('insuranceChoose: ' + choice);
    const S = Q.S, cause = 'chapter_three:insurance:' + choice, e = INSURANCE_EFFECTS[choice];
    react(Q, e, cause);
    unionsTrust(S, e.trust);
    if (choice !== 'good') rules.seedProfile(Q, 'unionism', 1, cause);
    c3Record(S).insurance = {choice: choice, t: Q.time};
    S.history.reasons.push({t: Q.time, kind: 'insurance', choice: choice});
    party.writeMirrors(Q);
    Q.pl_c3i_result = ({
      good: L('PPS says that pensions for the workers are a step forward. The camp takes note, but the unions do not forgive us the lower sick pay.',
        'PPS mówi, że emerytury dla robotników to krok naprzód. Sanacja to zauważa, ale związki nie wybaczają nam niższego zasiłku chorobowego.'),
      too_little: L('PPS says that it is too little: the sick pay should stay as it was and the farm workers should be insured too.',
        'PPS mówi, że to za mało: zasiłek chorobowy powinien zostać taki jak był, a robotnicy rolni też powinni być ubezpieczeni.'),
      against: L('PPS stands against the central insurance: the sick funds should be run by people the insured elect, not by officials of the cabinet.',
        'PPS staje przeciw centralnym ubezpieczeniom: kasami chorych powinni kierować ludzie wybrani przez ubezpieczonych, a nie urzędnicy rządu.'),
    })[choice];
    return c3Record(S).insurance;
  }

  // ---- Z — 1.99 (stage 3, part d): the election of the President at the end of the seven years, V 1933 (PL-CARDS-1.99) -------------------
  // The scheme of 1.85: PPS puts forward the candidate of its strongest faction (outline 3.6), backs Maciej Rataj as the joint candidate with the
  // peasants [A], votes for Ignacy Mościcki or does not take part. Historically Mościcki was the only candidate and won 332 votes on 8 V 1933,
  // while the national democrats, the Christian democrats, the NPR and the peasants did not take part (the behaviour of PPS is TBD). With a
  // strong camp only BBWR, PPS and the clubs drawn to the candidate PPS backs vote, so Mościcki always wins; with a weak camp the clubs vote by
  // the candidate (P). Only two candidates ever stand, so there is no last vote.
  const C3_PRESIDENT_CANDIDATES = Object.freeze({
    centrum: {id: 'tomasz_arciszewski', name: 'Tomasz Arciszewski', acc: 'Tomasza Arciszewskiego', draws: ['psl_wyzwolenie', 'psl_piast', 'pschd'], deters: ['kpp']},
    lewica: {id: 'norbert_barlicki', name: 'Norbert Barlicki', acc: 'Norberta Barlickiego', draws: ['kpp', 'jewish_rep', 'other_minorities_rep', 'minorities_bloc'], deters: ['pschd', 'zln']},
    zwiazkowcy: {id: 'zygmunt_zulawski', name: 'Zygmunt Żuławski', acc: 'Zygmunta Żuławskiego', draws: ['npr', 'psl_wyzwolenie', 'psl_piast'], deters: ['zln']},
    pilsudczycy: {id: 'jedrzej_moraczewski', name: 'Jędrzej Moraczewski', acc: 'Jędrzeja Moraczewskiego', draws: ['other', 'pps_dfr'], deters: ['psl_wyzwolenie', 'psl_piast', 'zln']},
  });
  const RATAJ = Object.freeze({id: 'maciej_rataj', name: 'Maciej Rataj', party: 'psl_piast'});
  const C3_PRESIDENT_EFFECTS = Object.freeze({
    ours: {relation: -2},
    rataj: {relation: -3, relations: {psl_piast: 4, psl_wyzwolenie: 4}, factions: {pilsudczycy: 2}},
    camp: {relation: 4, factions: {pilsudczycy: -4, centrum: 3, lewica: 5}},
    absent: {relation: -2, relations: {psl_piast: 2, psl_wyzwolenie: 2}, factions: {lewica: -2, pilsudczycy: 2}},
  });
  const C3_PRESIDENT_FACTION = Object.freeze({strength: 5, dissent: 5, others: 3});
  const C3_PRESIDENT_RELATION = 60;
  const PEASANTS = Object.freeze(['psl_wyzwolenie', 'psl_piast']);
  const OPPOSITION_CLUBS = Object.freeze(['psl_wyzwolenie', 'psl_piast', 'npr', 'pschd', 'zln', 'jewish_rep', 'other_minorities_rep', 'minorities_bloc']);
  // Why the candidate of PPS is the man of his faction. Z — 2.09: the peasants of PPS put forward no candidate of their own, so when they are the
  // strongest, the candidate comes from the strongest of the other factions.
  const STRONGEST_PL = Object.freeze({centrum: ['Centrum jest dziś w partii najsilniejsze.', 'Centrum jest najsilniejsze spośród pozostałych frakcji.'],
    lewica: ['Lewica jest dziś w partii najsilniejsza.', 'Lewica jest najsilniejsza spośród pozostałych frakcji.'],
    zwiazkowcy: ['związkowcy są dziś w partii najsilniejsi.', 'związkowcy są najsilniejsi spośród pozostałych frakcji.'],
    pilsudczycy: ['piłsudczycy są dziś w partii najsilniejsi.', 'piłsudczycy są najsilniejsi spośród pozostałych frakcji.']});
  function candidateWhy(S, faction, name) {
    const f = S.actors.pps.factions, nom = FACTION_NOM[faction][0];
    const peasants = party.peasantsHere(S) && f.chlopi.strength > f[faction].strength;
    return peasants ? L('The candidate of PPS would be ' + name + ', because the peasants of PPS put forward no candidate of their own and, of the other factions, ' + nom + ' are the strongest.',
      'Kandydatem PPS byłby ' + name + ', bo chłopi z PPS nie wystawiają własnego kandydata, a ' + STRONGEST_PL[faction][1]) :
      L('The candidate of PPS would be ' + name + ', because ' + nom + ' are the strongest in the party today.', 'Kandydatem PPS byłby ' + name + ', bo ' + STRONGEST_PL[faction][0]);
  }
  // The strongest faction of PPS and its candidate.
  function strongestFaction(S) {
    const f = S.actors.pps.factions;
    return Object.keys(C3_PRESIDENT_CANDIDATES).filter(id => f[id] && !f[id].spent).sort((a, b) => f[b].strength - f[a].strength || (a < b ? -1 : 1))[0];
  }
  const presidentHolder = Q => (Q.polish_presidency && Q.polish_presidency.current) || null;
  // Z — 2.10 (decision 2A): the election of the President of chapter IV is recorded in the record of chapter IV, so that a term that ends in
  // chapter IV (e.g. XII 1936 after an election of XII 1929) has its election even after one in chapter III.
  const presRec = S => (fourthChapter(S) ? c4Record(S) : c3Record(S));
  const presSuffix = S => (fourthChapter(S) ? '_c4' : '');
  function c3PresidentDue(Q) {
    if (!campRuleThree(Q) || !presRec(Q.S) || presRec(Q.S).president || !presidentHolder(Q)) return false;
    const end = presidentTermEnd(Q);
    return Q.time >= end && Q.time <= end + 2;
  }
  const c3PresidentStatus = (Q, choice) => (c3PresidentDue(Q) && C3_PRESIDENT_EFFECTS[choice] &&
    (choice !== 'rataj' || presidentHolder(Q).holder_id !== RATAJ.id) ? OK : no(''));
  function c3PresidentView(Q) {
    const S = Q.S, strong = campStrong(S), faction = strongestFaction(S), cand = C3_PRESIDENT_CANDIDATES[faction], head = presidentHolder(Q);
    const again = head.holder_id === PRESIDENT_CANDIDATES.sanacja.id;
    Q.pl_c3p_ours = L('Put forward ' + cand.name, 'Wystawiamy ' + cand.acc);
    const nom = FACTION_NOM[faction][0], Nom = nom.charAt(0).toUpperCase() + nom.slice(1);
    Q.pl_c3p_ours_effect = L(Nom + ' grow stronger (+5) and are pleased (−5), but the discontent of the other factions rises (+3) and our relations with ' + withPils(S) + ' worsen (−2).',
      ({centrum: 'Centrum PPS rośnie w siłę (+5) i jest zadowolone (−5)', lewica: 'Lewica PPS rośnie w siłę (+5) i jest zadowolona (−5)',
        zwiazkowcy: 'Związkowcy rosną w siłę (+5) i są zadowoleni (−5)', pilsudczycy: 'Piłsudczycy rosną w siłę (+5) i są zadowoleni (−5)'})[faction] +
      ', ale niezadowolenie pozostałych frakcji wzrasta (+3), a stosunki z ' + withPils(S) + ' się pogarszają (−2).');
    Q.pl_c3p_rataj = presidentHolder(Q).holder_id !== RATAJ.id ? 1 : 0;
    Q.pl_c3p_intro = L('The seven years of President ' + head.holder_name + ' end, and the National Assembly, the Sejm and the Senate together, elects the President for the next seven years. ',
      'Prezydent ' + head.holder_name + ' kończy siedmioletnią kadencję, a Zgromadzenie Narodowe, czyli Sejm i Senat razem, wybiera prezydenta na kolejne siedem lat. ') +
      (again ? L('The camp puts forward Ignacy Mościcki again', 'Sanacja ponownie zgłasza Ignacego Mościckiego') : L('The camp puts forward Ignacy Mościcki', 'Sanacja zgłasza Ignacego Mościckiego')) +
      (strong ? L(' and has the majority of the Assembly, so it will elect him.', ' i ma w Zgromadzeniu większość, więc go wybierze.') :
        L(', but has no majority of the Assembly, so the votes of the other clubs decide.', ', ale nie ma w Zgromadzeniu większości, więc rozstrzygną głosy innych klubów.')) + ' ' +
      candidateWhy(S, faction, cand.name);
  }
  // The preferences of the clubs for the candidate PPS backs (other than Mościcki).
  function c3PresidentProfile(Q, choice) {
    const S = Q.S, strong = campStrong(S), M = PRESIDENT_CANDIDATES.sanacja, faction = strongestFaction(S), cand = C3_PRESIDENT_CANDIDATES[faction];
    const rel = id => S.actors.relations[id] || 0;
    const other = choice === 'ours' ? {id: cand.id, name: cand.name, party: 'pps'} : choice === 'rataj' ? RATAJ : null;
    const prefs = {bbwr: [M.id], pps: choice === 'camp' ? [M.id] : other ? [other.id] : []};
    if (!strong) prefs.other = [M.id];
    if (other) {
      for (const club of ['psl_wyzwolenie', 'psl_piast', 'npr', 'pschd', 'zln', 'jewish_rep', 'other_minorities_rep', 'minorities_bloc', 'kpp', 'other', 'pps_dfr']) {
        let pick;
        if (choice === 'rataj') pick = PEASANTS.indexOf(club) >= 0 || (!strong && OPPOSITION_CLUBS.indexOf(club) >= 0);
        else pick = cand.deters.indexOf(club) < 0 && (cand.draws.indexOf(club) >= 0 || (!strong && OPPOSITION_CLUBS.indexOf(club) >= 0 && club !== 'zln' && rel(club) >= C3_PRESIDENT_RELATION));
        if (pick) prefs[club] = [other.id];
      }
    }
    return {other: other, preferences: prefs};
  }
  function c3PresidentChoose(Q, choice) {
    if (!c3PresidentStatus(Q, choice).available) throw new Error('c3PresidentChoose: ' + choice);
    const S = Q.S, t = Q.time, institutions = globalThis.PolishInstitutions, M = PRESIDENT_CANDIDATES.sanacja, cause = 'chapter_three:president:' + choice;
    const faction = strongestFaction(S);
    react(Q, C3_PRESIDENT_EFFECTS[choice], cause);
    if (choice === 'ours') {
      government.factionReactions(Q, Object.keys(C3_PRESIDENT_CANDIDATES).filter(id => S.actors.pps.factions[id]).map(id => id === faction ?
        {faction: id, strength: C3_PRESIDENT_FACTION.strength, dissent: -C3_PRESIDENT_FACTION.dissent} : {faction: id, dissent: C3_PRESIDENT_FACTION.others}),
        {id: cause, kind: 'chapter_three', reverse: null});
    }
    const plan = c3PresidentProfile(Q, choice), all = institutions.electorate(S, 'national_assembly'), voters = {};
    for (const club of Object.keys(all)) if (plan.preferences[club] && plan.preferences[club].length && all[club] > 0) voters[club] = all[club];
    let winner = M, lines;
    if (plan.other) {
      const profile = {id: 'chapter_three:president_1933', office: 'president', chamber: 'national_assembly', procedure: 'elimination', quorum: 0,
        candidates: [{id: M.id, name: M.name, party: 'bbwr'}, plan.other], preferences: plan.preferences,
        acting_holder: S.parliament.speaker ? {id: S.parliament.speaker.person_id, name: S.parliament.speaker.name} : {id: 'marszalek_senior', name: 'Marszałek Senior'}};
      const run = institutions.resolveOfficeElection(S, 'president_1933' + presSuffix(S), profile, voters);
      institutions.recordOfficeBallot(S, run, isoDay(t));
      if (run.status === 'elected' && run.winner_id !== M.id) winner = plan.other;
      lines = run.final_ballot ? run.final_ballot.candidates.map(r => [r.candidate_name, r.votes]) : [[M.name, 0]];
    } else {
      lines = [[M.name, Object.keys(voters).filter(club => plan.preferences[club][0] === M.id).reduce((n, club) => n + voters[club], 0)]];
    }
    const head = presidentHolder(Q), again = head.holder_id === winner.id;
    Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: winner.id, holder_name: winner.name, status: 'incumbent', since: isoDay(t)};
    Q.head_of_state_name = winner.name;
    Q.polish_presidency.elections.push({id: 'president_1933' + presSuffix(S), date: isoDay(t), body: 'national_assembly', method: 'chapter_three_v1', rounds: [],
      final_ballot: lines.map(l => ({candidate_name: l[0], votes: l[1]})), winner_id: winner.id, winner_name: winner.name, status: 'elected',
      pps_candidate: choice === 'ours' ? plan.other.id : '', effects_applied: []});
    if (winner.id !== M.id) react(Q, {democracy: 2, credibility: choice === 'ours' ? 4 : 2}, cause + ':won');
    presRec(S).president = {choice: choice, t: t, winner: winner.id, faction: choice === 'ours' ? faction : null, votes: lines};
    S.history.reasons.push({t: t, kind: 'president_1933', winner: winner.id, pps: choice});
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    const tally = lines.map(l => l[0] + ' — ' + l[1] + L(' votes', ' ' + rules.plural(l[1], 'głos', 'głosy', 'głosów'))).join('; ');
    Q.pl_c3p_result = (again ? L(winner.name + ' is elected President again.', winner.name + ' zostaje ponownie wybrany prezydentem.') :
      L(winner.name + ' is elected President.', winner.name + ' zostaje wybrany prezydentem.')) + ' ' + L('The vote: ', 'Głosowanie: ') + tally + '.' +
      (choice === 'absent' ? ' ' + L('PPS does not take part in the vote.', 'PPS nie bierze udziału w głosowaniu.') : '') +
      (winner.id !== M.id ? ' ' + L('For the first time since 1926 the President does not come from the camp of Piłsudski.', 'Po raz pierwszy od 1926 roku prezydent nie pochodzi z sanacji.') : '');
    return presRec(S).president;
  }


  // ---- Z — 2.03 (stage 5 of chapter III; the user's note 7 of 20 XII 2026): the election of the President when the camp does not govern -------
  // The same mechanics as the election of 1929 in chapter II (legalPresidentChoose): PPS puts forward its candidate, or backs another one from
  // the start, and decides in the last vote only when the one it backed has dropped out. The right puts forward Adolf Bniński, its candidate of
  // 1926, or Roman Dmowski when the national democrats hold a third of the Assembly (alternate history); the centre Maciej Rataj; the camp Ignacy
  // Mościcki only while its club holds a tenth of the Assembly. A President in office stands again with his side. The clubs of the cabinet give
  // their second votes to the candidate of its leading party. The values are game values (P).
  const DMOWSKI = Object.freeze({id: 'roman_dmowski', name: 'Roman Dmowski', party: 'zln'});
  const OPEN_PRESIDENT_DMOWSKI = 1 / 3, OPEN_PRESIDENT_CAMP = 0.1;
  // The names in the genitive (and the accusative) for the Polish texts.
  const PERSON_GEN = Object.freeze({ignacy_daszynski: 'Ignacego Daszyńskiego', stanislaw_wojciechowski: 'Stanisława Wojciechowskiego', maciej_rataj: 'Macieja Rataja',
    ignacy_moscicki: 'Ignacego Mościckiego', adolf_bninski: 'Adolfa Bnińskiego', roman_dmowski: 'Romana Dmowskiego'});
  const personGen = (id, name) => PERSON_GEN[id] || (Object.keys(C3_PRESIDENT_CANDIDATES).map(k => C3_PRESIDENT_CANDIDATES[k]).filter(c => c.id === id)[0] || {}).acc || name;
  const OPEN_PRESIDENT_EFFECTS = Object.freeze({
    nominate: Object.freeze({relations: {psl_piast: -2}}),
    centre: Object.freeze({relations: {psl_piast: 3}, factions: {lewica: 2}}),
    camp: Object.freeze({relation: 4, relations: {bbwr: 3}, factions: {pilsudczycy: -4, centrum: 1, lewica: 3}}),
  });
  function assemblyShare(S, ids) {
    const all = globalThis.PolishInstitutions.electorate(S, 'national_assembly'), total = Object.keys(all).reduce((n, k) => n + all[k], 0);
    return total > 0 ? ids.reduce((n, id) => n + (all[id] || 0), 0) / total : 0;
  }
  function openPresidentCandidates(Q) {
    const S = Q.S, head = presidentHolder(Q), id = head && head.status !== 'acting' ? head.holder_id : null;
    const party = id ? (id === PRESIDENT_CANDIDATES.sanacja.id ? 'bbwr' : PERSON_PARTY[id] || null) : null;
    const strongRight = assemblyShare(S, ['zln']) >= OPEN_PRESIDENT_DMOWSKI;
    const right = party === 'zln' ? {id: id, name: head.holder_name, party: 'zln'} : strongRight ? Object.assign({}, DMOWSKI) : {id: PRESIDENT_CANDIDATES.right.id, name: PRESIDENT_CANDIDATES.right.name, party: 'zln'};
    const faction = strongestFaction(S), cand = C3_PRESIDENT_CANDIDATES[faction];
    const ours = party === 'pps' ? {id: id, name: head.holder_name, party: 'pps'} : {id: cand.id, name: cand.name, party: 'pps'};
    const centre = party && ['zln', 'pps', 'bbwr', 'minorities_bloc'].indexOf(party) < 0 ? {id: id, name: head.holder_name, party: party} : Object.assign({}, RATAJ);
    const camp = assemblyShare(S, ['bbwr']) >= OPEN_PRESIDENT_CAMP ? {id: PRESIDENT_CANDIDATES.sanacja.id, name: PRESIDENT_CANDIDATES.sanacja.name, party: 'bbwr'} : null;
    const incumbent = !id ? null : id === right.id ? 'right' : id === ours.id ? 'ours' : id === centre.id ? 'centre' : camp && id === camp.id ? 'camp' : null;
    return {right: right, centre: centre, ours: ours, camp: camp, incumbent: incumbent, faction: faction, cand: cand};
  }
  function openPresidentDue(Q) {
    const S = Q.S, r = c3Record(S);
    const p = presRec(S);
    if (!lateOpen(S) || !r || !p || p.president || p.president_last || campRuleThree(Q) || !presidentHolder(Q)) return false;
    if (!S.cabinet || S.cabinet.status !== 'active' || government.formationPending(Q)) return false;
    const end = presidentTermEnd(Q);
    return Q.time >= end && Q.time <= end + 2;
  }
  const openPresidentStatus = (Q, choice) => (openPresidentDue(Q) && OPEN_PRESIDENT_EFFECTS[choice] && (choice !== 'camp' || !!openPresidentCandidates(Q).camp) ? OK : no(''));
  function openPresidentView(Q) {
    const S = Q.S, c = openPresidentCandidates(Q), head = presidentHolder(Q);
    const nom = FACTION_NOM[c.faction][0], Nom = nom.charAt(0).toUpperCase() + nom.slice(1);
    Q.pl_c3q_ours = c.incumbent === 'ours' ? L('Back the re-election of ' + c.ours.name, 'Popieramy ponowny wybór ' + personGen(c.ours.id, c.ours.name)) :
      L('Put forward ' + c.ours.name, 'Wystawiamy ' + c.cand.acc);
    Q.pl_c3q_ours_effect = c.incumbent === 'ours' ? L('PSL Piast moves a little away (−2).', 'PSL „Piast” trochę się oddala (−2).') :
      L(Nom + ' grow stronger (+5) and are pleased (−5), but the discontent of the other factions rises (+3) and PSL Piast moves a little away (−2).',
        ({centrum: 'Centrum PPS rośnie w siłę (+5) i jest zadowolone (−5)', lewica: 'Lewica PPS rośnie w siłę (+5) i jest zadowolona (−5)',
          zwiazkowcy: 'Związkowcy rosną w siłę (+5) i są zadowoleni (−5)', pilsudczycy: 'Piłsudczycy rosną w siłę (+5) i są zadowoleni (−5)'})[c.faction] +
        ', ale niezadowolenie pozostałych frakcji wzrasta (+3), a PSL „Piast” trochę się oddala (−2).');
    Q.pl_c3q_centre = c.centre.name;
    Q.pl_c3q_centre_acc = c.centre.id === RATAJ.id ? 'Macieja Rataja' : personGen(c.centre.id, c.centre.name);
    Q.pl_c3q_has_camp = c.camp ? 1 : 0;
    Q.pl_c3q_intro = L('The seven years of President ' + head.holder_name + ' end, and the National Assembly, the Sejm and the Senate together, elects the President for the next seven years. ',
      'Prezydent ' + head.holder_name + ' kończy siedmioletnią kadencję, a Zgromadzenie Narodowe, czyli Sejm i Senat razem, wybiera prezydenta na kolejne siedem lat. ') +
      L('The right puts forward ' + c.right.name + ', and the centre ' + c.centre.name + '.', 'Kandydatem prawicy jest ' + c.right.name + ', a kandydatem centrum ' + c.centre.name + '.') +
      (c.camp ? (fourthChapter(S) ? L(' The sanacja puts forward ' + c.camp.name + '.', ' Sanacja wysuwa Ignacego Mościckiego.') :
        L(' The followers of Piłsudski put forward ' + c.camp.name + '.', ' Zwolennicy Piłsudskiego wysuwają Ignacego Mościckiego.')) : '') + ' ' +
      (c.incumbent === 'ours' ? L('The left backs the re-election of ' + c.ours.name + '.', 'Lewica popiera ponowny wybór ' + personGen(c.ours.id, c.ours.name) + '.') :
        candidateWhy(S, c.faction, c.ours.name));
  }
  function openPresidentProfile(Q, choice) {
    const S = Q.S, c = openPresidentCandidates(Q), R = c.right.id, C = c.centre.id, O = c.ours.id, K = c.camp ? c.camp.id : null;
    const ourOn = choice === 'nominate';
    const rel = id => S.actors.relations[id] || 0;
    const candidates = [c.right, c.centre].concat(ourOn ? [c.ours] : [], c.camp ? [c.camp] : []).map(p => ({id: p.id, name: p.name, party: p.party}));
    const standing = list => list.filter((id, i) => id && list.indexOf(id) === i && candidates.some(p => p.id === id));
    const minorities = rules.profileActive(S, 'federalism') ? [O, C] : [C, O];
    const left = rel('psl_wyzwolenie') >= 60 || rules.profileActive(S, 'worker_peasant') ? [O, C] : [C, O];
    const centreToUs = rel('psl_piast') >= CENTRE_TO_DASZYNSKI && rel('npr') >= CENTRE_TO_DASZYNSKI;
    const preferences = {zln: [R, C], pschd: [R, C], psl_piast: [C, centreToUs ? O : R], npr: [C, centreToUs ? O : R], other: [C, R],
      psl_wyzwolenie: left, jewish_rep: minorities, other_minorities_rep: minorities, minorities_bloc: minorities, kpp: [], pps_dfr: K ? [K, C] : [C],
      pps: ourOn ? [O, C] : choice === 'camp' && K ? [K, C] : [C], bbwr: K ? [K, C] : [C]};
    // The clubs of the cabinet give their second votes to the candidate of its leading party.
    const cab = S.cabinet, lead = cab ? cab.party : null, leadId = lead === 'pps' ? O : lead === 'zln' ? R : lead === 'bbwr' ? K : C;
    if (cab && leadId) for (const club of [cab.party].concat(cab.partner_ids || [])) if (preferences[club] && club !== 'pps') preferences[club] = [preferences[club][0], leadId].concat(preferences[club].slice(1));
    for (const club of Object.keys(preferences)) preferences[club] = standing(preferences[club]);
    return {id: 'chapter_three:president_open', office: 'president', chamber: 'national_assembly', procedure: 'elimination',
      quorum: globalThis.PolishInstitutions.assemblyQuorum(S), candidates: candidates, preferences: preferences,
      acting_holder: S.parliament.speaker ? {id: S.parliament.speaker.person_id, name: S.parliament.speaker.name} : {id: 'marszalek_senior', name: 'Marszałek Senior'}};
  }
  function openPresidentChoose(Q, choice) {
    if (!openPresidentStatus(Q, choice).available) throw new Error('openPresidentChoose: ' + choice);
    const S = Q.S, institutions = globalThis.PolishInstitutions, cause = 'chapter_three:president_open:' + choice, c = openPresidentCandidates(Q);
    const profile = openPresidentProfile(Q, choice);
    react(Q, OPEN_PRESIDENT_EFFECTS[choice], cause);
    if (choice === 'nominate' && c.incumbent !== 'ours') {
      government.factionReactions(Q, Object.keys(C3_PRESIDENT_CANDIDATES).filter(id => S.actors.pps.factions[id]).map(id => id === c.faction ?
        {faction: id, strength: C3_PRESIDENT_FACTION.strength, dissent: -C3_PRESIDENT_FACTION.dissent} : {faction: id, dissent: C3_PRESIDENT_FACTION.others}),
        {id: cause, kind: 'chapter_three', reverse: null});
    }
    const preview = institutions.lastVotePreview(S, 'president_open_1933', profile, institutions.electorate(S, 'national_assembly'));
    if (preview) {
      presRec(S).president_last = {choice: choice, t: Q.time, profile: profile, preview: preview};
      const view = institutions.lastVoteView(Q, preview);
      Object.assign(Q, {pl_c3q_last: 1, pl_c3q_last_intro: view.intro, pl_c3q_last_a: view.a_title, pl_c3q_last_b: view.b_title,
        pl_c3q_last_a_effect: view.a_effect, pl_c3q_last_b_effect: view.b_effect});
      return null;
    }
    Q.pl_c3q_last = 0;
    return openPresidentFinish(Q, choice, profile);
  }
  function openPresidentLast(Q, slot) {
    const S = Q.S, pending = presRec(S).president_last;
    if (!pending || presRec(S).president || ['a', 'b', 'blank'].indexOf(slot) < 0) throw new Error('openPresidentLast: ' + slot);
    const finalists = pending.preview.finalists, pick = slot === 'a' ? finalists[0].id : slot === 'b' ? finalists[1].id : '';
    globalThis.PolishInstitutions.applyLastVote(Q, 'president_open_1933' + presSuffix(Q.S), finalists, pick);
    Q.pl_c3q_last = 0;
    return openPresidentFinish(Q, pending.choice, pending.profile, pick);
  }
  function openPresidentFinish(Q, choice, profile, pick) {
    const S = Q.S, t = Q.time, institutions = globalThis.PolishInstitutions, c = openPresidentCandidates(Q);
    const options = pick === undefined ? undefined : {final_pick: {club: 'pps', pick: pick}};
    const run = institutions.resolveOfficeElection(S, 'president_open_1933' + presSuffix(S), profile, institutions.electorate(S, 'national_assembly'), options);
    institutions.recordOfficeBallot(S, run, isoDay(t));
    const finals = run.final_ballot ? run.final_ballot.candidates.map(r => [r.candidate_name, r.votes]) : [];
    const record = {choice: choice, t: t, winner: run.winner_id, status: run.status, regime: chapterThreeRegime(S), last_vote: pick === undefined ? null : (pick || 'blank'),
      faction: choice === 'nominate' ? c.faction : null, votes: finals};
    presRec(S).president = record;
    const tally = finals.map(l => l[0] + ' — ' + l[1] + L(' votes', ' ' + rules.plural(l[1], 'głos', 'głosy', 'głosów'))).join('; ');
    if (run.status !== 'elected') {
      Q.pl_c3q_result = L('The Assembly does not elect a President; the President in office stays until the next vote.', 'Zgromadzenie nie wybiera prezydenta; urzędujący prezydent zostaje do następnego głosowania.');
      return record;
    }
    const head = presidentHolder(Q), again = !!head && head.holder_id === run.winner_id;
    Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: run.winner_id, holder_name: run.winner_name, status: 'incumbent', since: isoDay(t)};
    Q.head_of_state_name = run.winner_name;
    Q.polish_presidency.elections.push({id: 'president_open_1933' + presSuffix(S), date: isoDay(t), body: 'national_assembly', method: 'chapter_three_open_v1',
      rounds: run.rounds, final_ballot: run.final_ballot ? run.final_ballot.candidates : [], winner_id: run.winner_id, winner_name: run.winner_name,
      status: run.status, pps_candidate: choice === 'nominate' ? c.ours.id : '', effects_applied: []});
    S.history.reasons.push({t: t, kind: 'president_1933', winner: run.winner_id, pps: choice, open: true});
    if (run.winner_id === c.ours.id) react(Q, {credibility: 5}, openCause(choice) + ':ours');
    else if (run.winner_id === c.right.id && !again) react(Q, {democracy: -1}, openCause(choice) + ':right');
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    Q.pl_c3q_result = (again ? L(run.winner_name + ' is elected President again.', run.winner_name + ' zostaje ponownie wybrany prezydentem.') :
      L(run.winner_name + ' is elected President.', run.winner_name + ' zostaje wybrany prezydentem.')) + ' ' + L('Last vote: ', 'Ostatnie głosowanie: ') + tally + '.';
    return record;
  }
  const openCause = choice => 'chapter_three:president_open:' + choice;

  // ---- Z — 1.99 (stage 3, part e): the new constitution, I 1934, and the second try, III 1935 (decision 4A; PL-CARDS-1.99) ----------------
  // The camp needs two thirds of the votes cast. Historically on 26 I 1934 the opposition left the hall and the camp adopted the theses at once;
  // on 23 III 1935 the Sejm passed the constitution, 260 to 139, and it came into force on 24 IV 1935. PPS leaves the hall with the opposition,
  // or stays and votes against; the clubs with which our relations are at least 55 stay with us (the rule of LEGAL_AMENDMENT_RELATION), and the
  // constitution falls when the votes against reach a third [A]. With PPS in the cabinet of the camp it votes for, or against and leaves the
  // cabinet. A constitution that falls in 1934 comes back in III 1935; if it falls again, the Constitution of 1921 stays until chapter IV.
  const CONSTITUTION_AT = Object.freeze([rules.timeOf(1934, 1), rules.timeOf(1935, 3)]);
  const CONSTITUTION_IN_FORCE = rules.timeOf(1935, 4);
  const CONSTITUTION_CLUBS = Object.freeze(['psl_wyzwolenie', 'psl_piast', 'npr', 'pschd', 'zln', 'jewish_rep', 'other_minorities_rep', 'minorities_bloc', 'kpp']);
  const CONSTITUTION_CAMP = Object.freeze(['bbwr', 'other', 'pps_dfr']);
  const CONSTITUTION_CLUB_NAMES = Object.freeze({psl_wyzwolenie: ['PSL Wyzwolenie', 'PSL „Wyzwolenie”'], psl_piast: ['PSL Piast', 'PSL „Piast”'], npr: ['the NPR', 'NPR'],
    pschd: ['the Christian democrats', 'chadecja'], zln: ['the national democrats', 'narodowcy'], jewish_rep: ['the Jewish deputies', 'posłowie żydowscy'],
    other_minorities_rep: ['the deputies of the other minorities', 'posłowie innych mniejszości'], minorities_bloc: ['the minorities', 'kluby mniejszości'], kpp: ['the communists', 'komuniści'],
    sl: ['the People’s Party', 'Stronnictwo Ludowe']});
  const CONSTITUTION_EFFECTS = Object.freeze({
    walkout: {relations: {psl_wyzwolenie: 2, psl_piast: 2, npr: 2, pschd: 2}, factions: {lewica: -1}},
    against: {relation: -4, factions: {lewica: -3, pilsudczycy: 3}},
    for: {relation: 4, factions: {pilsudczycy: -4, centrum: 5, lewica: 7}},
    against_leave: {relation: -4, factions: {lewica: -3, centrum: -2}},
  });
  const CONSTITUTION_MEMBER = Object.freeze(['for', 'against_leave']);
  const constitutionRecord = S => c3Record(S).constitution || null;
  function constitutionDue(Q) {
    if (!campRuleThree(Q)) return false;
    const c = constitutionRecord(Q.S), at = c ? (c.status === 'rejected' && c.tries === 1 ? CONSTITUTION_AT[1] : null) : CONSTITUTION_AT[0];
    return at !== null && Q.time >= at && Q.time <= at + 2;
  }
  const constitutionStaying = S => CONSTITUTION_CLUBS.filter(id => clubSeats(S, [id]) > 0 && (S.actors.relations[id] || 0) >= LEGAL_AMENDMENT_RELATION);
  // Art. 125 of the Constitution of 1921: at least half of the deputies present and two thirds of the votes. When the opposition leaves the hall
  // only the camp stays, so a camp without half of the Sejm cannot pass it.
  function constitutionTally(S, choice) {
    const yes = clubSeats(S, CONSTITUTION_CAMP.concat(choice === 'for' ? ['pps'] : []));
    const staying = choice === 'against' || choice === 'against_leave' ? ['pps'].concat(constitutionStaying(S)) : [];
    const no = clubSeats(S, staying), total = (S.parliament.clubs || []).reduce((n, c) => n + c.seats, 0), quorum = Math.ceil(total / 2);
    return {yes: yes, no: no, staying: staying, quorum: quorum, present: yes + no, passes: yes + no >= quorum && 3 * yes >= 2 * (yes + no),
      needed: Math.floor(yes / 2) + 1};
  }
  function constitutionStatus(Q, choice) {
    if (!constitutionDue(Q) || !CONSTITUTION_EFFECTS[choice]) return no('');
    if ((ppsMode(Q.S) === 'member') !== (CONSTITUTION_MEMBER.indexOf(choice) >= 0)) return no('');
    return OK;
  }
  const clubList = (ids, k, S) => {
    // Z — 2.09: the Stronnictwo Ludowe is named once.
    const united = slFormed(S) ? ids.filter(id => SL_PARTIES.indexOf(id) < 0).concat(ids.some(id => SL_PARTIES.indexOf(id) >= 0) ? ['sl'] : []) : ids;
    const names = ['sl'].concat(CONSTITUTION_CLUBS).filter(id => united.indexOf(id) >= 0).map(id => CONSTITUTION_CLUB_NAMES[id][k]);
    return names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + (k ? ' i ' : ' and ') + names[names.length - 1];
  };
  function constitutionView(Q) {
    const S = Q.S, second = !!constitutionRecord(S), member = ppsMode(S) === 'member', t = constitutionTally(S, 'against'), stay = constitutionStaying(S);
    Q.pl_c3k_member = member ? 1 : 0;
    Q.pl_c3k_intro = (second ? L('The camp brings its constitution to the Sejm again.', 'Sanacja ponownie wnosi do Sejmu swoją konstytucję.') + ' ' :
      L('The camp brings to the Sejm a new constitution: the President is to name the prime minister and the ministers without regard to the Sejm, to dissolve the Sejm and the Senate and to issue decrees with the force of law.',
        'Sanacja wnosi do Sejmu nową konstytucję: prezydent ma mianować premiera i ministrów bez oglądania się na Sejm, rozwiązywać Sejm i Senat i wydawać dekrety z mocą ustawy.') + ' ') +
      L('A change of the constitution needs two thirds of the votes cast, so it falls if at least ' + t.needed + ' deputies vote against.',
        'Zmiana konstytucji wymaga dwóch trzecich oddanych głosów, więc upadnie, jeśli przeciw zagłosuje co najmniej ' + t.needed + ' ' + rules.plural(t.needed, 'poseł', 'posłów', 'posłów') + '.') + ' ' +
      (t.yes < t.quorum ? L('The camp has fewer than half of the deputies, so if the opposition leaves the hall the vote will be void.',
        'Sanacja ma mniej niż połowę posłów, więc jeśli opozycja wyjdzie z sali, głosowanie będzie nieważne.') + ' ' : '') +
      (member ? L('Our ministers must vote for it or leave the cabinet.', 'Nasi ministrowie muszą głosować za albo odejść z rządu.') :
        (stay.length ? L('If we stay in the hall, ' + clubList(stay, 0, S) + ' will stay with us: ' + t.no + ' votes against.',
          'Jeśli zostaniemy na sali, zostaną z nami ' + clubList(stay, 1, S) + ': razem ' + t.no + ' ' + rules.plural(t.no, 'głos', 'głosy', 'głosów') + ' przeciw.') :
          L('If we stay in the hall, no other club will stay with us: ' + t.no + ' votes against.', 'Jeśli zostaniemy na sali, żaden inny klub z nami nie zostanie: ' + t.no + ' ' + rules.plural(t.no, 'głos', 'głosy', 'głosów') + ' przeciw.')));
  }
  function constitutionChoose(Q, choice) {
    const status = constitutionStatus(Q, choice);
    if (!status.available) throw new Error('constitutionChoose: ' + choice);
    const S = Q.S, record = c3Record(S), before = constitutionRecord(S), tries = (before ? before.tries : 0) + 1, cause = 'chapter_three:constitution:' + choice + ':' + tries;
    if (choice === 'against_leave') leaveCampCabinet(Q, cause, 'constitution');
    react(Q, CONSTITUTION_EFFECTS[choice], cause);
    const tally = constitutionTally(S, choice);
    if (choice === 'walkout') campPrecedent(Q, 'constitution_walkout', 2);
    const passed = tally.passes;
    if (passed) {
      S.politics.democracy = clip(S.politics.democracy - 4, 0, 100);
      record.notices = (record.notices || []).concat([{t: Math.max(CONSTITUTION_IN_FORCE, Q.time + 1), text: [
        'The new constitution comes into force: the President names the prime minister and the ministers without regard to the Sejm, may dissolve the Sejm and the Senate and issues decrees with the force of law.',
        'Wchodzi w życie nowa konstytucja: prezydent mianuje premiera i ministrów bez oglądania się na Sejm, może rozwiązać Sejm i Senat i wydaje dekrety z mocą ustawy.']}]);
    } else {
      react(Q, {credibility: 3, authority: 1}, cause + ':fell');
    }
    record.constitution = {status: passed ? 'passed' : 'rejected', tries: tries, t: Q.time, choice: choice, yes: tally.yes, no: tally.no, staying: tally.staying,
      in_force: passed ? Math.max(CONSTITUTION_IN_FORCE, Q.time + 1) : null, kept_1921: !passed && tries >= 2};
    S.history.reasons.push({t: Q.time, kind: 'constitution', choice: choice, passed: passed, tries: tries});
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    const votes = L(tally.yes + ' for and ' + tally.no + ' against', tally.yes + ' ' + rules.plural(tally.yes, 'głos', 'głosy', 'głosów') + ' za i ' + tally.no + ' przeciw');
    Q.pl_c3k_result = choice === 'walkout' ? (passed ? L('PPS leaves the hall with the opposition. The camp alone adopts its constitution at once.', 'PPS wychodzi z sali razem z opozycją. Sanacja sama od razu przyjmuje swoją konstytucję.') :
      L('PPS leaves the hall with the opposition. Fewer than half of the deputies stay, so the vote is void and the constitution falls.',
        'PPS wychodzi z sali razem z opozycją. Na sali zostaje mniej niż połowa posłów, więc głosowanie jest nieważne i konstytucja upada.') + ' ' +
        (tries >= 2 ? L('The Constitution of 1921 stays in force.', 'Konstytucja z 1921 roku zostaje w mocy.') :
          L('The camp announces that it will bring the constitution again.', 'Sanacja zapowiada, że wniesie konstytucję jeszcze raz.'))) :
      choice === 'for' ? L('Our deputies vote for the constitution of the camp, which passes: ' + votes + '.', 'Nasi posłowie głosują za konstytucją sanacji, która przechodzi: ' + votes + '.') :
      (choice === 'against_leave' ? L('PPS votes against, and its ministers leave the cabinet. ', 'PPS głosuje przeciw, a jej ministrowie odchodzą z rządu. ') : '') +
      (passed ? L('Our votes are not enough: the constitution passes, ' + votes + '.', 'Nasze głosy nie wystarczają: konstytucja przechodzi, ' + votes + '.') :
        L('The constitution falls: ' + votes + '.', 'Konstytucja upada: ' + votes + '.') + ' ' +
        (tries >= 2 ? L('The Constitution of 1921 stays in force.', 'Konstytucja z 1921 roku zostaje w mocy.') :
          L('The camp announces that it will bring the constitution again.', 'Sanacja zapowiada, że wniesie konstytucję jeszcze raz.')));
    if (passed) Q.pl_c3k_result += ' ' + L('It will come into force in April 1935.', 'Wejdzie w życie w kwietniu 1935 roku.');
    return record.constitution;
  }

  // ---- Z — 1.99 (stage 3, part f; decision 5A of 18 XII 2026): the card „Warunki poparcia” of the Parliament deck --------------------------
  // A weak camp that has no majority without PPS, while PPS sits in its cabinet or backs it from outside: PPS demands public works at once or
  // an amnesty for the prisoners of 1930, and the camp agrees. Each demand once; no ban of the Camp of Great Poland (the user's note). The
  // works add 8 units of public works for two years; the amnesty frees the prisoners, so no verdict of the Brest trial comes, and lifts the
  // year of prison of our leaders if it has begun. Game values (P).
  const TERMS_WORKS = Object.freeze({units: 8, months: 24});
  const TERMS_EFFECTS = Object.freeze({
    works: {relation: -2, factions: {lewica: -2}},
    amnesty: {relation: -3, relations: {psl_piast: 4, psl_wyzwolenie: 4}, factions: {lewica: -3}, credibility: 2},
  });
  const termsRecord = S => (c3Record(S).terms = c3Record(S).terms || {});
  function termsBase(Q) {
    const S = Q.S;
    return campRuleThree(Q) && !campStrong(S) && ['member', 'external_support'].indexOf(ppsMode(S)) >= 0 && !government.majorityWithoutPPS(S);
  }
  function termsStatus(Q, choice) {
    if (!termsBase(Q) || !TERMS_EFFECTS[choice]) return no('');
    const S = Q.S, terms = termsRecord(S);
    if (terms[choice]) return no(L('The camp has already agreed to it.', 'Sanacja już się na to zgodziła.'));
    if (choice === 'amnesty') {
      const arrests = stageEvents(S).arrests;
      if (!arrests || !arrests.happened || arrests.freed) return no(L('Nobody arrested in 1930 is still in prison.', 'Nikt z aresztowanych w 1930 roku nie siedzi już w więzieniu.'));
    }
    return OK;
  }
  const termsAvailable = Q => termsBase(Q) && Object.keys(TERMS_EFFECTS).some(choice => termsStatus(Q, choice).available);
  function termsView(Q) {
    Q.pl_c3w_works_why = termsStatus(Q, 'works').reason || '';
    Q.pl_c3w_amnesty_why = termsStatus(Q, 'amnesty').reason || '';
  }
  function termsChoose(Q, choice) {
    const status = termsStatus(Q, choice);
    if (!status.available) throw new Error('termsChoose: ' + choice);
    const S = Q.S, cause = 'chapter_three:terms:' + choice, terms = termsRecord(S);
    react(Q, TERMS_EFFECTS[choice], cause);
    let text;
    if (choice === 'works') {
      terms.works = {t: Q.time, from: Q.time + 1, until: Q.time + 1 + TERMS_WORKS.months};
      text = L('The camp gives way: for two years the state employs the unemployed on public works.', 'Sanacja ustępuje: przez dwa lata państwo zatrudnia bezrobotnych przy robotach publicznych.');
    } else {
      terms.amnesty = {t: Q.time};
      c3Record(S).amnesty = {t: Q.time};
      const trial = c3Record(S).brest_trial;
      if (trial && trial.choice === 'prison') party.liftPressRestriction(Q, 'brest_prison:t' + trial.t);
      text = L('The camp gives way: an amnesty frees the prisoners of 1930. ', 'Sanacja ustępuje: amnestia uwalnia więźniów z 1930 roku. ') +
        (!trial ? L('The case of Brest is closed before the final verdict.', 'Sprawa brzeska zostaje zamknięta przed ostatecznym wyrokiem.') :
          trial.choice === 'prison' ? L('Our leaders leave prison and go back to work in the party.', 'Nasi przywódcy wychodzą z więzienia i wracają do pracy w partii.') :
            L('Our leaders can come back from abroad.', 'Nasi przywódcy mogą wrócić z zagranicy.'));
    }
    S.history.reasons.push({t: Q.time, kind: 'support_terms', choice: choice});
    party.writeMirrors(Q);
    Q.pl_c3w_result = text;
    return terms[choice];
  }
  // The public works won for our support (chapterThreeInputs).
  function termsInputs(S, t, inputs) {
    const record = c3Record(S), works = record && record.terms && record.terms.works;
    if (works && t >= works.from && t < works.until) inputs.works_units = (inputs.works_units || 0) + TERMS_WORKS.units;
  }

  // ---- Z — 1.99 (stage 3, part g; decision F1B of 18 XII 2026): the event „Kryzys finansowy”, at most twice and only in chapter III ----------
  // First in VII 1931, after the crash of the banks in Austria and Germany; again at least a year later when the output falls and the state
  // budget is below zero (or PPS has no ministers, as the budget moves only with our ministries): under the camp in VII 1932. The core of the crisis in Poland was the fall of farm prices, the defence of the gold złoty with cuts and the closing of
  // plants; the runs on the banks were the background (PL-CARDS-1.99). PPS in the cabinet decides on the failing plants (the option „Pozwólmy im
  // upaść” in the user's words); PPS behind the cabinet backs the rescue, backs it without cuts of the benefits or votes against; PPS in
  // opposition defends the people (the user's words „Ratować ludzi, nie przedsiębiorstwa”), calls the unions to protest against the cuts or
  // does nothing. The effects on the output last a year (half a year for the plants let go); the numbers are game values (P).
  const FINANCE_FIRST = rules.timeOf(1931, 7), FINANCE_GAP = 12, FINANCE_MAX = 2;
  const FINANCE = Object.freeze({
    rescue: {mode: 'member', budget: 2, orders: 0.2, months: 12, relations: {zln: 2}, factions: {lewica: 3, centrum: -2}},
    takeover: {mode: 'member', budget: 3, orders: 0.3, months: 12, relations: {zln: -5}, factions: {lewica: -4, centrum: 2}, cells: {workers: 2}},
    let_fail: {mode: 'member', budget: 0, orders: -0.15, months: 6, relations: {zln: 3}, factions: {lewica: 5, centrum: -1}, cells: {workers: -2}},
    back_rescue: {mode: 'support', orders: 0.2, months: 12, relation: 2, factions: {lewica: 3, pilsudczycy: -2}},
    back_no_cuts: {mode: 'support', orders: 0.2, months: 12, relation: -1, factions: {lewica: -1}, cells: {unemployed: 2}},
    vote_against: {mode: 'support', relation: -4, factions: {lewica: -3, pilsudczycy: 3}},
    people: {mode: 'opposition', relation: -1, relations: {zln: -2}, factions: {lewica: -3}, cells: {unemployed: 2, workers: 1}},
    protest: {mode: 'opposition', relation: -3, factions: {lewica: -2, pilsudczycy: 2}, trust: 3, cells: {workers: 1}},
    nothing: {mode: 'opposition', factions: {centrum: -2, lewica: 2}},
  });
  const financeList = S => (c3Record(S).finance = c3Record(S).finance || []);
  const financeMode = S => (ppsMode(S) === 'member' ? 'member' : ppsMode(S) === 'external_support' ? 'support' : 'opposition');
  function financeDue(Q) {
    const S = Q.S;
    if (!thirdChapter(S) || S.chapter.status !== 'active' || !c3Record(S) || !S.chapter_three.opening_seen || !S.cabinet || government.formationPending(Q)) return false;
    const list = financeList(S);
    if (list.length >= FINANCE_MAX) return false;
    if (!list.length) return Q.time >= FINANCE_FIRST;
    // The budget of the state moves only with our ministries, so without our ministers the falling output is enough.
    return Q.time >= list[list.length - 1].t + FINANCE_GAP && (S.economy.last_growth || 0) < 0 && (S.economy.budget < 0 || ppsMode(S) !== 'member');
  }
  function financeStatus(Q, choice) {
    const spec = FINANCE[choice];
    if (!financeDue(Q) || !spec || spec.mode !== financeMode(Q.S)) return no('');
    return OK;
  }
  // Whether the camp needs our votes for the rescue.
  const financeNeedsUs = S => !government.majorityWithoutPPS(S);
  function financeView(Q) {
    const S = Q.S, second = financeList(S).length > 0, mode = financeMode(S);
    Q.pl_c3f_mode = mode;
    Q.pl_c3f_intro = (second ? L('The crisis deepens again: the output falls, and the state budget has run out of money. More plants fail, and their owners ask the cabinet for help.',
      'Kryzys znów się pogłębia: produkcja spada, a w budżecie państwa brakuje pieniędzy. Kolejne zakłady upadają, a ich właściciele proszą rząd o pomoc.') :
      L('After the crash of the banks in Austria and Germany people take their savings out of the Polish banks too, and more plants fail and dismiss their workers. The cabinet defends the złoty and cuts the spending of the state, and the owners of the failing plants ask for help from the budget.',
        'Po krachu banków w Austrii i w Niemczech ludzie wycofują oszczędności także z polskich banków, a kolejne zakłady upadają i zwalniają robotników. Rząd broni złotego i tnie wydatki państwa, a właściciele upadających zakładów proszą o pomoc z budżetu.')) + ' ' +
      (mode === 'member' ? L('Our ministers decide with the cabinet what to do with the failing plants.', 'Nasi ministrowie decydują razem z rządem, co zrobić z upadającymi zakładami.') :
        mode === 'support' ? (financeNeedsUs(S) ? L('The cabinet wants to rescue the plants from the budget and to cut the benefits, and it needs our votes for it.',
          'Rząd chce ratować zakłady z budżetu i ciąć zasiłki, a potrzebuje do tego naszych głosów.') :
          L('The cabinet wants to rescue the plants from the budget and to cut the benefits, and it has a majority without us as well.',
            'Rząd chce ratować zakłady z budżetu i ciąć zasiłki, a ma do tego większość także bez nas.')) :
          L('PPS is in opposition, so it can only speak up and call on the unions.', 'PPS jest w opozycji, więc może tylko zabrać głos i wezwać związki.'));
  }
  function financeChoose(Q, choice) {
    if (!financeStatus(Q, choice).available) throw new Error('financeChoose: ' + choice);
    const S = Q.S, t = Q.time, cause = 'chapter_three:finance:' + choice + ':t' + t, needs = financeNeedsUs(S);
    let spec = FINANCE[choice];
    // A vote against stops the rescue only when the cabinet needs us; otherwise the rescue passes without us.
    if (choice === 'vote_against') spec = Object.assign({}, spec, needs ? {orders: -0.15, months: 6} : {orders: 0.2, months: 12});
    // Without our votes the cabinet does not take our condition: the rescue passes, the benefits are cut.
    if (choice === 'back_no_cuts' && !needs) spec = Object.assign({}, spec, {cells: null});
    react(Q, {relation: spec.relation, relations: spec.relations, factions: spec.factions}, cause);
    if (spec.budget) S.economy.budget = round(S.economy.budget - spec.budget, 2);
    if (spec.trust) unionsTrust(S, spec.trust);
    const electorate = globalThis.PolishElectorate;
    if (spec.cells && electorate && electorate.hasCells(S)) {
      for (const g of Object.keys(spec.cells)) electorate.changeCells(S, electorate.filterOfList([g]), {trust_pps: spec.cells[g]});
      electorate.writeClassMirrors(Q);
    }
    if (choice === 'takeover') rules.seedProfile(Q, 'unionism', 1, cause);
    const entry = {t: t, choice: choice, orders: spec.orders || 0, from: t + 1, until: t + 1 + (spec.months || 0)};
    financeList(S).push(entry);
    S.history.reasons.push({t: t, kind: 'finance_crisis', choice: choice, n: financeList(S).length});
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    Q.pl_c3f_result = ({
      rescue: L('The cabinet lends money from the budget to the failing plants. Most of them keep working, and the workers keep their jobs for now.',
        'Rząd pożycza upadającym zakładom pieniądze z budżetu. Większość z nich pracuje dalej, a robotnicy na razie zachowują pracę.'),
      takeover: L('The state takes over the failing plants and keeps them working. The owners and the national democrats speak of robbery, but the workers keep their jobs.',
        'Państwo przejmuje upadające zakłady i utrzymuje je w ruchu. Właściciele i narodowcy mówią o grabieży, ale robotnicy zachowują pracę.'),
      let_fail: L('The cabinet gives no money: the plants that cannot pay close. The budget is spared, but more workers lose their jobs.',
        'Rząd nie daje pieniędzy: zakłady, które nie mogą płacić, są zamykane. Budżet jest oszczędzony, ale kolejni robotnicy tracą pracę.'),
      back_rescue: L('PPS votes for the rescue of the plants, and the cuts of the benefits pass with it.', 'PPS głosuje za ratowaniem zakładów, a razem z nim przechodzą cięcia zasiłków.'),
      back_no_cuts: needs ? L('PPS votes for the rescue of the plants, and the cabinet drops the cuts of the benefits to keep our votes.',
        'PPS głosuje za ratowaniem zakładów, a rząd rezygnuje z cięć zasiłków, żeby zachować nasze głosy.') :
        L('PPS votes for the rescue of the plants, but the cabinet has a majority without us and cuts the benefits anyway.',
          'PPS głosuje za ratowaniem zakładów, ale rząd ma większość bez nas i i tak tnie zasiłki.'),
      vote_against: needs ? L('PPS votes against, and without our votes the rescue falls: the failing plants close.',
        'PPS głosuje przeciw, a bez naszych głosów ratunek upada: upadające zakłady są zamykane.') :
        L('PPS votes against, but the cabinet passes the rescue and the cuts without us.', 'PPS głosuje przeciw, ale rząd przeprowadza ratunek i cięcia bez nas.'),
      people: L('PPS demands that the money go to the unemployed and the dismissed, not to the owners of the plants. The unemployed and the workers listen to us.',
        'PPS żąda, żeby pieniądze szły do bezrobotnych i zwolnionych, a nie do właścicieli zakładów. Bezrobotni i robotnicy nas słuchają.'),
      protest: L('The unions call meetings and short strikes against the cuts. The workers trust them more, and the cabinet is angry.',
        'Związki zwołują wiece i krótkie strajki przeciw cięciom. Robotnicy bardziej im ufają, a rząd jest zły.'),
      nothing: L('PPS waits for the crisis to pass.', 'PPS czeka, aż kryzys minie.'),
    })[choice];
    return entry;
  }
  // The output of the plants rescued, taken over or let go (chapterThreeInputs).
  function financeInputs(S, t, inputs) {
    const record = c3Record(S);
    for (const e of (record && record.finance) || []) if (e.orders && t >= e.from && t < e.until) inputs.orders_output_pp = (inputs.orders_output_pp || 0) + e.orders;
  }

  // ---- Z — 1.99 (stage 3; the user's note of 18 XII 2026): the reform of the schools as an option of the card „Polityka oświatowa” ----------
  // Only while PPS holds Education in chapter III, from 1932 (the law of 11 III 1932 on the system of schools), once. Our minister sees to it
  // that the village schools also have seven classes and lead to the gymnasium [A]; the month's action and 2 budget units. Game values (P).
  const SCHOOL_REFORM = Object.freeze({from: rules.timeOf(1932, 1), price: 2, cells: {rural: 3, workers: 2}, relation: 2, factions: {pilsudczycy: -2}});
  const schoolReformShown = Q => thirdChapter(Q.S) && !!c3Record(Q.S) && Q.time >= SCHOOL_REFORM.from && !c3Record(Q.S).school_reform &&
    projects.cardAvailable(Q, 'education_program');
  function schoolReformStatus(Q) {
    if (!schoolReformShown(Q)) return no('');
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    if (Q.S.economy.budget - SCHOOL_REFORM.price < -3 - 1e-9) return no(L('There is no money left for it: the budget would fall too deep below the line.',
      'Na to nie ma już pieniędzy: budżet spadłby za głęboko pod kreskę.'));
    return OK;
  }
  function schoolReformView(Q) {
    const camp = !!Q.S.cabinet && !!Q.S.cabinet.sanacja;
    Q.pl_c3r_line = L('Cost: 2 budget units. ', 'Koszt: 2 jednostki budżetu. ') +
      (camp ? L('The camp reforms the schools, and our minister sees to it that the village schools also have seven classes and lead to the gymnasium. ',
        'Sanacja reformuje szkoły, a nasz minister pilnuje, żeby także szkoły wiejskie miały siedem klas i prowadziły do gimnazjum. ') :
        L('We reform the schools so that the village schools also have seven classes and lead to the gymnasium. ',
          'Reformujemy szkoły tak, żeby także szkoły wiejskie miały siedem klas i prowadziły do gimnazjum. ')) +
      L('The peasants (+3) and the workers (+2) trust us more', 'Chłopi (+3) i robotnicy (+2) bardziej nam ufają') +
      (camp ? L(', our relations with Piłsudski improve (+2) and the Piłsudczycy are pleased (−2).', ', stosunki z Piłsudskim się poprawiają (+2), a piłsudczycy są zadowoleni (−2).') : '.');
    Q.pl_c3r_why = schoolReformStatus(Q).reason || '';
  }
  function schoolReformChoose(Q) {
    const status = schoolReformStatus(Q);
    if (!status.available) throw new Error('schoolReformChoose: ' + status.reason);
    const S = Q.S, t = Q.time, cause = 'chapter_three:school_reform:t' + t, camp = !!S.cabinet && !!S.cabinet.sanacja;
    rules.commitMainAction(Q, 'government.education_program.school_reform', {card: 'education_program'});
    rules.seedProfile(Q, 'reformism', 1, cause);
    globalThis.PolishEconomy.changePool(S, -SCHOOL_REFORM.price, t, cause, 'The reform of the schools', 'Reforma szkół');
    if (camp) react(Q, {relation: SCHOOL_REFORM.relation, factions: SCHOOL_REFORM.factions}, cause);
    const electorate = globalThis.PolishElectorate;
    if (electorate && electorate.hasCells(S)) {
      for (const g of Object.keys(SCHOOL_REFORM.cells)) electorate.changeCells(S, electorate.filterOfList([g]), {trust_pps: SCHOOL_REFORM.cells[g]});
      electorate.writeClassMirrors(Q);
    }
    c3Record(S).school_reform = {t: t, camp: camp};
    S.history.reasons.push({t: t, kind: 'school_reform', camp: camp});
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    Q.pl_gc_result = L('The new law sets up a seven-class school, and at our demand the village schools have all seven classes too, so a child from a village can go on to the gymnasium.',
      'Nowa ustawa wprowadza siedmioklasową szkołę, a na nasze żądanie także szkoły wiejskie mają wszystkie siedem klas, więc dziecko ze wsi może pójść dalej do gimnazjum.');
    return c3Record(S).school_reform;
  }

  // ---- Z — 2.00 (the path with the minorities; the user's decisions of 18 XII 2026) -----------------------------------------------------
  // The squads at the universities, XI 1931 (PL-CARDS-2.00: the riots at the university of Wilno, their peak on 10 XI 1931, one student killed
  // and 37 injured): once, under any cabinet (N5A). The joint self-defence with the Bund needs good relations with the Bund (trust 55) or with
  // the Jewish deputies (60) and a line of cooperation, not the whole path with the minorities (the user's answer of 18 XII 2026); the
  // questioning in the Sejm is not an option (the user's answer). Both active options cost one resource and not the decision of the month.
  const SQUADS_AT = rules.timeOf(1931, 11);
  // The joint self-defence needs good relations with the Bund (its trust starts at 50) or with the Jewish deputies.
  const SQUADS_BUND = 55, SQUADS_JEWISH = 60;
  const SQUADS_EFFECTS = Object.freeze({
    defence: {cost: 1, relations: {jewish_rep: 3, zln: -5}, factions: {centrum: 2}, impulse: 1.5, right: 5, militia: 0.95, seed: 2, bund: 'success'},
    rally: {cost: 1, relations: {jewish_rep: 3, zln: -3}, impulse: 1, right: 2, seed: 1, bund: 'success'},
    silence: {cost: 0, relations: {jewish_rep: -3}, factions: {centrum: -2}, bund_trust: -5},
  });
  function squadsDue(Q) {
    const S = Q.S;
    if (!thirdChapter(S) || S.chapter.status !== 'active' || !c3Record(S) || !S.chapter_three.opening_seen || !S.cabinet || government.formationPending(Q)) return false;
    return Q.time >= SQUADS_AT && Q.time <= SQUADS_AT + 2 && !c3Record(S).squads;
  }
  function squadsStatus(Q, choice) {
    const S = Q.S, e = SQUADS_EFFECTS[choice];
    if (!squadsDue(Q) || !e) return no('');
    if (choice === 'defence') {
      // Z — 2.00 (the user's answer of 18 XII 2026): good relations with the Bund or the Jews are enough, not the whole path.
      if ((S.actors.pps.strategy || {}).jewish_cooperation === 'none') return no(L('Not with the line of no cooperation with the Jewish organisations.', 'Nie przy linii „Bez współpracy” z organizacjami żydowskimi.'));
      if (!((S.actors.bund ? S.actors.bund.trust : 0) >= SQUADS_BUND || (S.actors.relations.jewish_rep || 0) >= SQUADS_JEWISH)) {
        return no(L('Needs good relations with the Bund or with the Jewish deputies.', 'Wymaga dobrych stosunków z Bundem albo z posłami żydowskimi.'));
      }
      if (!S.militia || S.militia.banned || !(S.militia.strength > 0)) return no(L('Only with the Milicja of PPS.', 'Tylko gdy PPS ma Milicję.'));
    }
    if (S.party_orgs.cash + 1e-9 < e.cost) return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
    return OK;
  }
  function squadsView(Q) {
    Q.pl_c3u_defence_why = squadsStatus(Q, 'defence').reason || '';
    Q.pl_c3u_rally_why = squadsStatus(Q, 'rally').reason || '';
  }
  function squadsChoose(Q, choice) {
    if (!squadsStatus(Q, choice).available) throw new Error('squadsChoose: ' + choice);
    const S = Q.S, t = Q.time, e = SQUADS_EFFECTS[choice], cause = 'chapter_three:squads:' + choice, electorate = globalThis.PolishElectorate;
    if (e.cost) S.party_orgs.cash = round(Math.max(0, S.party_orgs.cash - e.cost), 2);
    react(Q, {relations: e.relations, factions: e.factions}, cause);
    if (e.impulse && electorate && electorate.hasCells(S)) {
      party.impulse(Q, cell => cell.identity_id === 'jewish' && cell.class_id === 'workers', e.impulse);
      electorate.writeClassMirrors(Q);
    }
    if (e.right && politics.rightMobilise) politics.rightMobilise(Q, e.right, cause);
    if (e.militia && S.militia) S.militia.strength = Math.round(S.militia.strength * e.militia);
    if (e.seed) rules.seedProfile(Q, 'federalism', e.seed, cause);
    const strategy = S.actors.pps.strategy || {};
    if (e.bund && S.actors.bund && strategy.jewish_cooperation !== 'none') party.bundJointAction(Q, {id: cause, result: e.bund});
    if (e.bund_trust && S.actors.bund) S.actors.bund.trust = clip(S.actors.bund.trust + e.bund_trust, 0, 100);
    c3Record(S).squads = {choice: choice, t: t};
    S.history.reasons.push({t: t, kind: 'university_squads', choice: choice});
    party.writeMirrors(Q);
    Q.pl_c3u_result = ({
      defence: L('Squads of the Milicja and of the Bund stand at the gates of the universities and in the Jewish streets. The attacks stop where they stand, but in the clashes some of our men are hurt and arrested, and the national press writes of a Jewish-socialist militia.',
        'Oddziały Milicji i Bundu stoją przy bramach uczelni i na ulicach żydowskich. Tam, gdzie stoją, napaści ustają, ale w starciach część naszych ludzi zostaje rannych i aresztowanych, a prasa narodowa pisze o żydowsko-socjalistycznej bojówce.'),
      rally: L('PPS and the Jewish organisations hold a rally against the violence at the universities. The Jewish workers see that PPS stands by them, and the national press attacks us.',
        'PPS i organizacje żydowskie zwołują wiec przeciw przemocy na uczelniach. Robotnicy żydowscy widzą, że PPS stoi po ich stronie, a prasa narodowa nas atakuje.'),
      silence: L('PPS does not take part in the dispute at the universities. The Centre of PPS is calmer, but the Jewish workers and the Bund note that we stayed silent.',
        'PPS nie zabiera głosu w sporze na uczelniach. Centrum PPS jest spokojniejsze, ale robotnicy żydowscy i Bund zauważają, że milczeliśmy.'),
    })[choice];
    return c3Record(S).squads;
  }

  // The joint list with the Bund and the worker and peasant parties of the minorities (N4A, D3A): never all the minorities and never the whole
  // Jewish club (the user's answer D2). From chapter III on, while the path with the minorities is open and the relation with the club of the
  // other minorities is at least 70. The Bund and these parties have no club in the game, so the list moves to PPS a fifth of the voters of the
  // minorities among the Jewish workers and among the workers and peasants of the other minorities, and its deputies sit in the club of PPS;
  // a part of the Polish voters leaves PPS and the right is stirred (P). It works at the first election with party lists of chapter IV.
  const MINORITY_LIST = Object.freeze({relation: 70, share: 0.2, polish_loss: 0.04, right: 5, relations: {zln: -5}, factions: {centrum: 3},
    name: 'PPS, the Bund and the worker and peasant parties of the minorities', name_pl: 'PPS, Bund i robotniczo-chłopskie partie mniejszości'});
  const minorityListCell = cell => (cell.identity_id === 'jewish' && cell.class_id === 'workers') ||
    (cell.identity_id === 'other_minorities' && (cell.class_id === 'workers' || cell.class_id === 'rural'));
  const minorityListShown = Q => !!Q.S && rules.chapterNumber(Q.S) >= 3 && rules.profileActive(Q.S, 'federalism');
  function minorityListStatus(Q) {
    const S = Q.S, w = campListWindow(Q);
    if (!minorityListShown(Q) || !w.open) return no('');
    if (hasList(S, w)) return no(L('PPS already has its list for this election.', 'PPS ma już swoją listę na te wybory.'));
    const path = party.minorityPath(S);
    if (!path.open) return no(path.reason);
    if ((S.actors.relations.other_minorities_rep || 0) < MINORITY_LIST.relation) {
      return no(L('Needs a relation of at least 70 with the club of the other minorities.', 'Wymaga stosunków co najmniej 70 z klubem pozostałych mniejszości.'));
    }
    return OK;
  }
  function minorityListChoose(Q) {
    const status = minorityListStatus(Q);
    if (!status.available) throw new Error('minorityListChoose: ' + status.reason);
    const S = Q.S, t = Q.time, w = campListWindow(Q), cause = 'chapter_three:minority_list:' + w.election_id, electorate = globalThis.PolishElectorate;
    let gained = 0, lost = 0;
    if (electorate && electorate.hasCells(S)) {
      const parties = S.society.parties, right = ['zln', 'pschd'].filter(p => parties.indexOf(p) >= 0);
      for (const cell of S.society.cells) {
        if (minorityListCell(cell)) gained += cell.mass * electorate.transfer(cell, 'minorities_bloc', 'pps', (cell.propensity.minorities_bloc || 0) * MINORITY_LIST.share);
        else if (cell.identity_id === 'polish') lost += cell.mass * electorate.lossForPps(cell, cell.propensity.pps * MINORITY_LIST.polish_loss, parties, right);
      }
      electorate.writeClassMirrors(Q);
    }
    react(Q, {relations: MINORITY_LIST.relations, factions: MINORITY_LIST.factions}, cause);
    if (politics.rightMobilise) politics.rightMobilise(Q, MINORITY_LIST.right, cause);
    rules.seedProfile(Q, 'federalism', 2, cause);
    S.parliament.alliances.push({id: 'minority_left_' + w.election_id, election_id: w.election_id, name: MINORITY_LIST.name, name_pl: MINORITY_LIST.name_pl,
      members: ['pps'], accepted_by: [], nomination_terms: 'proportional_to_votes', valid_until: w.vote_time, withdrawal_rules: 'closed_when_lists_close',
      status: 'accepted', option_id: 'minority_left', signed_at: t, profile: '', programme: {}});
    S.history.negotiations.push({id: 'neg-' + (S.history.negotiations.length + 1) + '-t' + t, kind: 'electoral_list', option_id: 'minority_left',
      election_id: w.election_id, t: t, cost_t: 0, profile_id: 'minority_list_v1', evaluations: [], accepted: true, snapshot: ''});
    S.history.reasons.push({t: t, kind: 'minority_list', election_id: w.election_id, gained: round(gained, 4), lost: round(lost, 4)});
    party.writeMirrors(Q);
    Q.pl_list_camp_result = L('PPS stands on a joint list with the Bund and the worker and peasant parties of the minorities, whose deputies will sit in our club. ' +
      'The Jewish workers and the workers and peasants of the minorities vote for it far more readily, but a part of the Polish voters leaves us for the right, ' +
      'the national democrats move away and the discontent of the Centre of PPS rises (+3).',
      'PPS idzie do wyborów na wspólnej liście z Bundem i robotniczo-chłopskimi partiami mniejszości, których posłowie zasiądą w naszym klubie. ' +
      'Robotnicy żydowscy oraz robotnicy i chłopi z mniejszości głosują na nią dużo chętniej, ale część polskich wyborców odchodzi od nas na prawicę, ' +
      'endecja się oddala, a niezadowolenie Centrum PPS wzrasta (+3).');
    return S.parliament.alliances[S.parliament.alliances.length - 1];
  }

  // ---- The end: the death of Piłsudski on 12 V 1935, as the leader of the governing camp, in seclusion, or in opposition ------------------
  function chapterThreeDeathVersion(S) {
    if (S.chapter_two && S.chapter_two.pilsudski === 'house_arrest') return 'isolation';
    // Z — 2.08 (U5A): after a win of the czyn rewolucyjny he lives in Sulejówek, far from power.
    if (S.chapter_three && S.chapter_three.pilsudski_retired) return 'isolation';
    if (S.cabinet && S.cabinet.sanacja) return 'leader';
    if (Array.isArray(S.society && S.society.parties) && S.society.parties.indexOf('bbwr') >= 0) return 'opposition';
    return 'isolation';
  }
  function chapterThreeDeathText(S, version) {
    return ({leader: L('Józef Piłsudski died on 12 May 1935 as the master of the state. His camp governs on, but it has no leader whom all its men obey.',
        'Józef Piłsudski zmarł 12 maja 1935 roku jako władca państwa. Sanacja rządzi dalej, ale nie ma przywódcy, którego wszyscy by słuchali.'),
      isolation: L('Józef Piłsudski died on 12 May 1935, far from power and in seclusion. His followers have lost the man who held them together.',
        'Józef Piłsudski zmarł 12 maja 1935 roku, z dala od władzy i w odosobnieniu. Jego zwolennicy stracili człowieka, który trzymał ich razem.'),
      opposition: L('Józef Piłsudski died on 12 May 1935 as the leader of the opposition to the government. His camp has lost its leader before it could return to power.',
        'Józef Piłsudski zmarł 12 maja 1935 roku jako przywódca opozycji wobec rządu. Sanacja straciła przywódcę, zanim zdążyła wrócić do władzy.')})[version];
  }
  // The balance compared with the start of chapter III: unemployment, the support of PPS and of the communists, and democracy.
  // Z — 2.10: the balance of chapter IV compared with the end of chapter III, the same way.
  function chapterThreeComparison(Q) {
    const S = Q.S, closed = fourthChapter(S) ? S.chapter_three_closed : S.chapter_two_closed, electorate = globalThis.PolishElectorate;
    const start = closed && closed.report ? closed.report.state : null;
    if (!start || !electorate) return '';
    const poll = electorate.poll(S), pps = 100 * (poll.pps || 0), kpp = 100 * (poll.kpp || 0);
    const u0 = start.economy ? start.economy.unemployment : null, u1 = S.economy.unemployment;
    const parts = [];
    if (u0 !== null) parts.push(L('unemployment ' + u0.toFixed(0) + '% → ' + u1.toFixed(0) + '%', 'bezrobocie ' + u0.toFixed(0) + '% → ' + u1.toFixed(0) + '%'));
    parts.push(L('PPS in the polls ' + pps.toFixed(1) + '%', 'PPS w sondażach ' + pps.toFixed(1).replace('.', ',') + '%'));
    parts.push(L('the communists ' + kpp.toFixed(1) + '%', 'komuniści ' + kpp.toFixed(1).replace('.', ',') + '%'));
    if (start.politics) parts.push(L('attachment to democracy ' + Math.round(start.politics.democracy) + ' → ' + Math.round(S.politics.democracy),
      'przywiązanie do demokracji ' + Math.round(start.politics.democracy) + ' → ' + Math.round(S.politics.democracy)));
    const text = parts.join('; ');
    return text.charAt(0).toUpperCase() + text.slice(1) + '.';
  }

  // ---- Z — 1.98 (stage 2 of chapter III; the user's decisions of 17 XII 2026): the plan of PPS on the crisis --------------------------------
  // The card „Odpowiedź na kryzys” in the deck „Sprawy partii” comes from April 1931 and is chosen once, for the rest of the chapter, with the
  // decision of the month: four plans, each with the reactions of the factions of docs/POLISH_CHAPTER3_4_OUTLINE.md §4; it cannot be put off
  // (the user's word of 17 XII 2026). In opposition the plan makes one campaign stronger, as much as the direction of the party does (×1.25,
  // with it); in government it opens three steps on the cards of our ministries, each four months after the previous one, permanent, paid
  // from the budget at once and without a vote of the Sejm, and their monthly effects are not cut by a deficit. The worker-peasant agreement
  // works at half strength without a peasant party in the cabinet (decision 1B). The numbers are game values (P; PL-CARDS-1.98).
  const C3_PLAN_FROM = rules.timeOf(1931, 4);
  const C3_PLAN_GAP = 4;
  const C3_PLAN_LINE = 1.25;
  const C3_PLANS = Object.freeze(['savings', 'work', 'alliance', 'planned']);
  const C3_PEASANTS = Object.freeze(['psl_wyzwolenie', 'psl_piast', 'sl']);
  const C3_PLAN = Object.freeze({
    savings: Object.freeze({name: ['We save and wait out the crisis', 'Oszczędzamy i przeczekujemy kryzys'], campaigns: ['republic'],
      factions: {lewica: 8, centrum: -3, zwiazkowcy: 8}, kpp: 1.5}),
    work: Object.freeze({name: ['Work for the unemployed', 'Praca dla bezrobotnych'], campaigns: ['unemployed'], factions: {centrum: 5, zwiazkowcy: -5}}),
    alliance: Object.freeze({name: ['The worker-peasant agreement', 'Układ robotniczo-chłopski'], campaigns: ['land', 'land_peasants'], factions: {},
      relations: {psl_wyzwolenie: 5}}),
    planned: Object.freeze({name: ['The planned economy', 'Gospodarka planowa'], campaigns: ['work_wages'], factions: {lewica: -5, centrum: 10}, business: 10}),
  });
  // The steps: the card, its price in units of the budget (paid at once and kept as a lasting change of the budget, `pool`), the monthly
  // effects for the rest of the chapter (works: units of public works, −0.25 point of unemployment each; orders: points of the growth of
  // output; credit: support of credit; prices: points of the monthly rise of prices) and the effects at once.
  const C3_STEPS = Object.freeze({
    savings: Object.freeze([
      Object.freeze({card: 'finance_package', price: 0, pool: 2, orders: -0.15, relations: {psl_piast: 3, pschd: 3}, factions: {lewica: 3},
        name: ['We cut the spending of the state, but not the benefits', 'Tniemy wydatki państwa, ale nie zasiłki']}),
      Object.freeze({card: 'finance_package', price: 0, pool: 1, credit: 6, factions: {lewica: 2},
        name: ['A foreign loan to defend the złoty', 'Pożyczka zagraniczna na obronę złotego']}),
      Object.freeze({card: 'social_welfare', price: 1, pool: -1, cells: {unemployed: 3},
        name: ['Help for the poorest only', 'Pomoc tylko dla najbiedniejszych']}),
    ]),
    work: Object.freeze([
      Object.freeze({card: 'public_works', price: 2, pool: -2, works: 12, works_pp: 0.1, prices: 0.4,
        name: ['Public works on credit', 'Roboty publiczne na kredyt']}),
      Object.freeze({card: 'economic_democracy', price: 1, pool: -1, orders: 0.25, business: 15, relations: {zln: -5},
        name: ['The crews take over the closed factories', 'Załogi przejmują zamknięte fabryki']}),
      Object.freeze({card: 'investment_fund', price: 2, pool: -2, credit: 10, orders: 0.15, prices: 0.3,
        name: ['Cheap credit until the end of the crisis', 'Tani kredyt do końca kryzysu']}),
    ]),
    alliance: Object.freeze([
      Object.freeze({card: 'land_program', price: 2, pool: -2, agrarian: -10, cells: {rural: 3}, relations: {psl_wyzwolenie: 5, psl_piast: 3},
        name: ['Debt relief for the countryside', 'Oddłużenie wsi']}),
      Object.freeze({card: 'social_welfare', price: 2, pool: -2, works: 8, cells: {unemployed: 2},
        name: ['Benefits and works in the towns', 'Zasiłki i roboty w miastach']}),
      Object.freeze({card: 'agriculture_development', price: 1, pool: -1, orders: 0.15, prices: 0.3, cells: {rural: 2},
        name: ['Minimum prices for grain', 'Ceny minimalne na zboże']}),
    ]),
    planned: Object.freeze([
      Object.freeze({card: 'finance_package', price: 0, pool: 0, credit: 15, business: 45, disruption: {orders: -1, months: 12}, relations: {zln: -8, bbwr: -5}, factions: {centrum: 4},
        name: ['We take over the banks', 'Przejmujemy banki']}),
      Object.freeze({card: 'industrial_policy', price: 2, pool: -2, orders: 0.6,
        name: ['We take over big industry', 'Przejmujemy wielki przemysł']}),
      Object.freeze({card: 'economic_democracy', price: 0, pool: 0, orders: 0.4, cells: {workers: 3}, factions: {lewica: -3},
        name: ['Workers’ councils in the plants taken over', 'Rady robotnicze w przejętych zakładach']}),
    ]),
  });
  const c3Plan = S => { const r = c3Record(S); return r && r.plan ? r.plan : null; };
  const factionHere = (S, id) => { const f = S.actors && S.actors.pps && S.actors.pps.factions && S.actors.pps.factions[id]; return !!f && !f.spent; };
  const ppsGoverns = S => !!S.cabinet && (S.cabinet.pps_mode === 'member' || S.cabinet.pps_mode === 'external_support');
  const peasantsInCabinet = S => !!S.cabinet && C3_PEASANTS.some(p => S.cabinet.party === p || (S.cabinet.partner_ids || []).indexOf(p) >= 0);
  const signed = v => (v > 0 ? '+' : '−') + Math.abs(v);
  const units = n => L(n === 1 ? '1 budget unit' : n + ' budget units', n === 1 ? '1 jednostkę budżetu' : n + ' jednostki budżetu');
  const unitsNom = n => L(n === 1 ? '1 budget unit' : n + ' budget units', n === 1 ? '1 jednostka budżetu' : n + ' jednostki budżetu');
  const capital = text => text.charAt(0).toUpperCase() + text.slice(1);
  // „1 punkt”, „2 punkty”, „5 punktów”, „1,5 punktu”.
  function pointsPl(v) {
    const r = Math.round(v * 10) / 10;
    if (r !== Math.round(r)) return String(r).replace('.', ',') + ' punktu';
    const n = Math.abs(r), tail = n % 10, teen = n % 100 >= 12 && n % 100 <= 14;
    return r + (n === 1 ? ' punkt' : tail >= 2 && tail <= 4 && !teen ? ' punkty' : ' punktów');
  }

  function crisisPlanAvailable(Q) {
    const S = Q && Q.S, record = c3Record(S);
    return !!record && thirdChapter(S) && S.chapter.status === 'active' && !!record.opening_seen && Q.time >= C3_PLAN_FROM && !record.plan &&
      !government.formationPending(Q);
  }
  function crisisPlanStatus(Q, plan) {
    if (C3_PLANS.indexOf(plan) < 0) return no(L('Unknown plan.', 'Nieznany plan.'));
    if (!crisisPlanAvailable(Q)) return no(L('The party has already chosen its plan.', 'Partia wybrała już swój plan.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    return OK;
  }
  // The faction sentences of a plan: who protests, who is pleased.
  // „niezadowolenie Centrum PPS wzrasta (+5)”, „niezadowolenie Lewicy PPS (+8) i związkowców (+8) wzrasta”; „związkowcy są zadowoleni (−5)”.
  const FACTION_GEN = Object.freeze({centrum: ['the Centre of PPS', 'Centrum PPS'], lewica: ['the Left of PPS', 'Lewicy PPS'], zwiazkowcy: ['the trade unionists', 'związkowców'],
    pilsudczycy: ['the Piłsudczycy', 'piłsudczyków'], chlopi: ['the peasants of PPS', 'chłopów z PPS']});
  const FACTION_PLEASED = Object.freeze({centrum: ['the Centre of PPS is pleased', 'Centrum PPS jest zadowolone'], lewica: ['the Left of PPS is pleased', 'Lewica PPS jest zadowolona'],
    zwiazkowcy: ['the trade unionists are pleased', 'związkowcy są zadowoleni'], pilsudczycy: ['the Piłsudczycy are pleased', 'piłsudczycy są zadowoleni'],
    chlopi: ['the peasants of PPS are pleased', 'chłopi z PPS są zadowoleni']});
  const FACTION_NOM = Object.freeze({centrum: ['the Centre of PPS', 'Centrum PPS'], lewica: ['the Left of PPS', 'Lewica PPS'], zwiazkowcy: ['the trade unionists', 'związkowcy'],
    pilsudczycy: ['the Piłsudczycy', 'piłsudczycy'], chlopi: ['the peasants of PPS', 'chłopi z PPS']});
  function planFactionWords(S, changes) {
    const up = [], down = [];
    for (const id of Object.keys(changes || {})) {
      if (!factionHere(S, id) || !changes[id]) continue;
      (changes[id] > 0 ? up : down).push(id);
    }
    const join = list => list.length > 1 ? list.slice(0, -1).join(', ') + L(' and ', ' i ') + list[list.length - 1] : list[0];
    const n = id => ' (' + signed(changes[id]) + ')';
    const out = {up: [], down: []};
    if (up.length === 1) out.up.push(L('the discontent of ' + FACTION_GEN[up[0]][0] + ' rises', 'niezadowolenie ' + FACTION_GEN[up[0]][1] + ' wzrasta') + n(up[0]));
    else if (up.length) out.up.push(L('the discontent of ' + join(up.map(id => FACTION_GEN[id][0] + n(id))) + ' rises',
      'niezadowolenie ' + join(up.map(id => FACTION_GEN[id][1] + n(id))) + ' wzrasta'));
    if (down.length === 1) out.down.push(L(FACTION_PLEASED[down[0]][0], FACTION_PLEASED[down[0]][1]) + n(down[0]));
    else if (down.length) out.down.push(L(join(down.map(id => FACTION_NOM[id][0] + n(id))) + ' are pleased', join(down.map(id => FACTION_NOM[id][1] + n(id))) + ' są zadowoleni'));
    return out;
  }
  function crisisPlanView(Q) {
    const S = Q.S, u = S.economy.unemployment;
    Q.pl_c3p_intro = L('Unemployment already stands at ' + u.toFixed(0) + '%, and the factories still dismiss people. The party must adopt a plan on the crisis and will not change it until the end of the chapter.',
      'Bezrobocie wynosi już ' + u.toFixed(0) + '%, a fabryki wciąż zwalniają ludzi. Partia musi przyjąć plan na kryzys i nie zmieni go aż do końca rozdziału.');
    const cost = L('Cost: 0 resources. ', 'Koszt: 0 jednostek środków. ');
    const uni = factionHere(S, 'zwiazkowcy');
    Q.pl_c3p_savings_line = cost + L('We defend the złoty and a budget without a deficit, and help only the poorest. The campaign „In defence of the Republic” works more strongly, the discontent of the Left of PPS (+8)' +
      (uni ? ' and of the trade unionists (+8)' : '') + ' rises, and some workers leave for the communists faster.',
      'Bronimy złotego i budżetu bez deficytu, a pomoc dajemy tylko najbiedniejszym. Kampania „W obronie Republiki” działa mocniej, niezadowolenie Lewicy PPS (+8)' +
      (uni ? ' i związkowców (+8)' : '') + ' wzrasta, a część robotników szybciej odchodzi do komunistów.');
    Q.pl_c3p_work_line = cost + L('Public works on credit, and the closed factories are taken over by their crews as cooperatives. The campaign „Work and benefit for the unemployed” works more strongly, and the discontent of the Centre of PPS rises (+5)' +
      (uni ? ', while the trade unionists are pleased (−5)' : '') + '.',
      'Roboty publiczne na kredyt, a zamknięte fabryki przejmują ich załogi jako spółdzielnie. Kampania „Praca i zasiłek dla bezrobotnych” działa mocniej, a niezadowolenie Centrum PPS wzrasta (+5)' +
      (uni ? ', za to związkowcy są zadowoleni (−5)' : '') + '.');
    Q.pl_c3p_alliance_line = cost + L('Debt relief for the countryside and minimum prices for grain in exchange for benefits and works in the towns. The campaign „Land for the peasants” works more strongly and our relations with Wyzwolenie improve (+5); in government the plan works at half strength without a peasant party in the cabinet.',
      'Oddłużenie wsi i ceny minimalne na zboże w zamian za zasiłki i roboty w miastach. Kampania „Ziemia dla chłopów” działa mocniej, a stosunki z „Wyzwoleniem” się poprawiają (+5); w rządzie bez partii ludowej plan działa o połowę słabiej.');
    Q.pl_c3p_planned_line = cost + L('The state takes over the banks and big industry and directs the investments itself. The campaign „Work and wages” works more strongly, the Left of PPS is pleased (−5), and the discontent of the Centre of PPS (+10) and of the industrialists rises.',
      'Państwo przejmuje banki i wielki przemysł i samo kieruje inwestycjami. Kampania „Praca i płace” działa mocniej, Lewica PPS jest zadowolona (−5), a niezadowolenie Centrum PPS (+10) i przemysłowców wzrasta.');
    for (const plan of C3_PLANS) Q['pl_c3p_' + plan + '_why'] = crisisPlanStatus(Q, plan).reason;
  }
  function crisisPlanChoose(Q, plan) {
    const status = crisisPlanStatus(Q, plan);
    if (!status.available) throw new Error('crisisPlanChoose: ' + plan + ': ' + status.reason);
    const S = Q.S, t = Q.time, spec = C3_PLAN[plan], cause = 'chapter_three:plan:' + plan + ':t' + t;
    rules.commitMainAction(Q, 'party.crisis_plan', {plan: plan});
    S.chapter_three.plan = {id: plan, t: t, steps: []};
    const fw = planFactionWords(S, spec.factions), words = fw.up.concat(fw.down);
    for (const id of Object.keys(spec.factions)) {
      if (factionHere(S, id) && spec.factions[id]) party.factionReaction(Q, id, {dissent: spec.factions[id]}, {id: cause + ':' + id, kind: 'crisis_plan', reverse: null});
    }
    for (const id of Object.keys(spec.relations || {})) government.changeRelation(Q, id, spec.relations[id], cause);
    if (spec.business) globalThis.PolishEconomy.changeBusinessPressure(S, spec.business, cause, t, 'crisis_plan');
    S.history.reasons.push({t: t, kind: 'crisis_plan', plan: plan});
    party.writeMirrors(Q);
    const campaign = {savings: L('„In defence of the Republic”', '„W obronie Republiki”'), work: L('„Work and benefit for the unemployed”', '„Praca i zasiłek dla bezrobotnych”'),
      alliance: L('„Land for the peasants”', '„Ziemia dla chłopów”'), planned: L('„Work and wages”', '„Praca i płace”')}[plan];
    const first = C3_STEPS[plan][0];
    Q.pl_c3p_result = L('PPS adopts the plan „' + spec.name[0] + '” and keeps it until the end of the chapter.', 'PPS przyjmuje plan „' + spec.name[1] + '” i zostaje przy nim do końca rozdziału.') +
      (words.length ? ' ' + capital(words.join(L(', and ', ', a '))) + '.' : '') +
      (plan === 'alliance' ? L(' Our relations with Wyzwolenie improve (+5).', ' Stosunki z „Wyzwoleniem” się poprawiają (+5).') : '') +
      (plan === 'planned' ? L(' The industrialists fear for their property.', ' Przemysłowcy boją się o swoją własność.') : '') +
      (plan === 'savings' ? L(' More workers will leave us for the communists.', ' Więcej robotników będzie odchodzić od nas do komunistów.') : '') +
      ' ' + L('While PPS is in opposition, the campaign ' + campaign + ' works more strongly. When PPS holds the ministries, their cards offer the three steps of the plan one after another; the first is „' + first.name[0] + '”.',
        'Dopóki PPS jest w opozycji, kampania ' + campaign + ' działa mocniej. Gdy PPS ma ministerstwa, na ich kartach pojawią się po kolei trzy kroki planu; pierwszy to „' + first.name[1] + '”.');
    return Q.pl_c3p_result;
  }
  // The campaign of the plan works ×1.25 while PPS is in opposition (PolishParty.issueFactor).
  function crisisPlanCampaign(S, issueId) {
    const plan = c3Plan(S);
    if (!plan || !lateChapter(S) || ppsGoverns(S)) return 1;
    return C3_PLAN[plan.id].campaigns.indexOf(issueId) >= 0 ? C3_PLAN_LINE : 1;
  }
  const crisisPlanName = S => { const plan = c3Plan(S); return plan ? L(C3_PLAN[plan.id].name[0], C3_PLAN[plan.id].name[1]) : ''; };

  // The next step of the plan, its card and whether it is due.
  function nextStep(S) {
    const plan = c3Plan(S);
    if (!plan || plan.steps.length >= C3_STEPS[plan.id].length) return null;
    const n = plan.steps.length, last = n ? plan.steps[n - 1].t : null;
    return {plan: plan, n: n, spec: C3_STEPS[plan.id][n], due: last === null ? plan.t : last + C3_PLAN_GAP};
  }
  const stepScale = (S, planId) => (planId === 'alliance' && !peasantsInCabinet(S) ? 0.5 : 1);
  // Due on its card, whatever else the card offers now (PolishProjects.cardAvailable keeps the card „Kapitał na inwestycje” in the hand for it).
  function crisisStepDue(Q, cardId) {
    const S = Q && Q.S, next = S && lateOpen(S) ? nextStep(S) : null;
    return !!next && next.spec.card === cardId && Q.time >= next.due;
  }
  const crisisStepShown = (Q, cardId) => crisisStepDue(Q, cardId) && projects.cardAvailable(Q, cardId);
  function crisisStepStatus(Q, cardId) {
    if (!crisisStepShown(Q, cardId)) return no(L('No step of our plan on this card now.', 'Na tej karcie nie ma teraz kroku naszego planu.'));
    const S = Q.S, next = nextStep(S), price = Math.round(next.spec.price * stepScale(S, next.plan.id));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    if (price && S.economy.budget - price < -3 - 1e-9) return no(L('There is no money left for it: the budget would fall too deep below the line.', 'Na to nie ma już pieniędzy: budżet spadłby za głęboko pod kreskę.'));
    return OK;
  }
  // What a step does, in the words of its option.
  function stepWords(S, spec, scale) {
    const k = v => Math.round(v * scale * 100) / 100, parts = [];
    const pool = k(spec.pool || 0), works = k(spec.works || 0);
    if (works) parts.push(L('unemployment falls by ' + fmt(works / 4) + ' points, and the works go on in a deficit too', 'bezrobocie spada o ' + pointsPl(works / 4) + ', a roboty idą dalej także przy deficycie'));
    if ((spec.orders || 0) > 0) parts.push(L('output grows and unemployment slowly falls', 'produkcja rośnie, a bezrobocie powoli spada'));
    if ((spec.orders || 0) < 0) parts.push(L('the state orders less and output falls', 'państwo mniej zamawia, więc produkcja spada'));
    if (spec.credit) parts.push(L('credit is easier to get', 'łatwiej o kredyt'));
    if (spec.agrarian) parts.push(L('the countryside suffers less', 'wieś mniej cierpi'));
    for (const g of Object.keys(spec.cells || {})) parts.push(L({unemployed: 'the unemployed', rural: 'the peasants', workers: 'the workers'}[g] + ' trust us more (+' + fmt(k(spec.cells[g])) + ')',
      {unemployed: 'bezrobotni', rural: 'chłopi', workers: 'robotnicy'}[g] + ' bardziej nam ufają (+' + fmt(k(spec.cells[g])).replace('.', ',') + ')'));
    for (const p of Object.keys(spec.relations || {})) parts.push(government.partyWords(p) + ' (' + signed(Math.round(k(spec.relations[p]))) + ')');
    const costs = [];
    if (pool > 0) parts.push(L('the budget gains ' + unitsNom(pool) + ' for good', 'budżet zyskuje na stałe ' + unitsNom(pool)));
    if (pool < 0) costs.push(L('the budget loses ' + unitsNom(-pool) + ' for good', 'budżet traci na stałe ' + unitsNom(-pool)));
    if (spec.prices) costs.push(L('prices rise faster', 'ceny rosną szybciej'));
    if (spec.business) costs.push(L('the industrialists are angry and capital flees abroad', 'przemysłowcy są oburzeni, a kapitał ucieka za granicę'));
    if (spec.disruption) costs.push(L('for a year output falls before it grows', 'przez rok produkcja spada, zanim zacznie rosnąć'));
    const fw = planFactionWords(S, spec.factions);
    parts.push(...fw.down);
    costs.push(...fw.up);
    return {gains: parts, costs: costs};
  }
  function stepLine(S, next) {
    const scale = stepScale(S, next.plan.id), w = stepWords(S, next.spec, scale), price = Math.round(next.spec.price * scale);
    const join = list => list.join(', ');
    return (price ? L('Cost: ' + units(price) + '. ', 'Koszt: ' + units(price) + '. ') : L('Cost: 0 budget units. ', 'Koszt: 0 jednostek budżetu. ')) +
      L('Step ' + (next.n + 1) + ' of 3 of our plan: ', 'Krok ' + (next.n + 1) + ' z 3 naszego planu: ') + join(w.gains) +
      (w.costs.length ? L(', but ', ', ale ') + join(w.costs) : '') + '.' +
      (scale < 1 ? L(' Without a peasant party in the cabinet the step works at half strength.', ' Bez partii ludowej w rządzie krok działa o połowę słabiej.') : '');
  }
  function crisisStepView(Q, cardId) {
    Q.pl_c3s_title = ''; Q.pl_c3s_line = ''; Q.pl_c3s_why = '';
    if (!crisisStepShown(Q, cardId)) return;
    const S = Q.S, next = nextStep(S);
    Q.pl_c3s_title = L(next.spec.name[0], next.spec.name[1]);
    Q.pl_c3s_line = stepLine(S, next) + vetoWarning(S, next);
    Q.pl_c3s_why = crisisStepStatus(Q, cardId).reason;
  }
  function crisisStepChoose(Q, cardId) {
    const status = crisisStepStatus(Q, cardId);
    if (!status.available) throw new Error('crisisStepChoose: ' + cardId + ': ' + status.reason);
    const S = Q.S, t = Q.time, next = nextStep(S);
    rules.commitMainAction(Q, 'government.' + cardId + '.crisis_step', {card: cardId, plan: next.plan.id, step: next.n + 1});
    // Z — 2.02 (decisions 1A and 2B of 20 XII 2026): a partner in the cabinet that rejects the step stops it, and the page
    // „Koalicjant mówi nie” follows (the scene goes there when Q.pl_c3v_due is set).
    Q.pl_c3v_due = 0;
    const veto = vetoFor(S, next);
    if (veto) {
      c3Record(S).veto = {partner: veto.partner, others: veto.others, kinds: veto.kinds, plan: next.plan.id, n: next.n + 1, card: cardId, t: t, status: 'open'};
      S.history.reasons.push({t: t, kind: 'crisis_step_veto', plan: next.plan.id, step: next.n + 1, partner: veto.partner});
      Q.pl_c3v_due = 1;
      return null;
    }
    return executeStep(Q, cardId, next, '');
  }
  // The step itself, after the partners agreed or gave way; `lead` opens the result page (the answer of the page „Koalicjant mówi nie”).
  function executeStep(Q, cardId, next, lead) {
    const S = Q.S, t = Q.time, spec = next.spec, scale = stepScale(S, next.plan.id);
    const cause = 'chapter_three:step:' + next.plan.id + ':' + (next.n + 1) + ':t' + t, k = v => (v || 0) * scale;
    rules.seedProfile(Q, 'reformism', 1, cause);
    const words = stepWords(S, spec, scale);
    const pool = Math.round(k(spec.pool) * 100) / 100;
    if (pool) globalThis.PolishEconomy.changePool(S, pool, t, cause, 'Our plan on the crisis: ' + spec.name[0], 'Nasz plan na kryzys: ' + spec.name[1]);
    for (const id of Object.keys(spec.factions || {})) if (factionHere(S, id)) party.factionReaction(Q, id, {dissent: spec.factions[id]}, {id: cause + ':' + id, kind: 'crisis_plan', reverse: null});
    for (const id of Object.keys(spec.relations || {})) government.changeRelation(Q, id, Math.round(k(spec.relations[id])), cause);
    if (spec.business) globalThis.PolishEconomy.changeBusinessPressure(S, k(spec.business), cause, t, 'crisis_plan');
    if (spec.agrarian) S.society.agrarian_pressure = clip(S.society.agrarian_pressure + k(spec.agrarian), 0, 100);
    const electorate = globalThis.PolishElectorate;
    if (spec.cells && electorate && electorate.hasCells(S)) {
      for (const g of Object.keys(spec.cells)) electorate.changeCells(S, electorate.filterOfList([g]), {trust_pps: k(spec.cells[g])});
      electorate.writeClassMirrors(Q);
    }
    next.plan.steps.push({n: next.n + 1, card: cardId, t: t, scale: scale});
    S.history.reasons.push({t: t, kind: 'crisis_step', plan: next.plan.id, step: next.n + 1, scale: scale});
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    Q.pl_gc_result = (lead ? lead + ' ' : '') + L('Our plan, step ' + (next.n + 1) + ': ' + spec.name[0].charAt(0).toLowerCase() + spec.name[0].slice(1) + '. ', 'Nasz plan, krok ' + (next.n + 1) + ': ' +
      spec.name[1].charAt(0).toLowerCase() + spec.name[1].slice(1) + '. ') + capital(words.gains.join(', ')) + (words.costs.length ? L(', but ', ', ale ') + words.costs.join(', ') : '') + '.' +
      ' ' + afterStepText(S);
    return Q.pl_gc_result;
  }
  function afterStepText(S) {
    const after = nextStep(S);
    return after ? L('The next step, „' + after.spec.name[0] + '”, can come in ' + rules.monthYear(after.due, 'loc') + '.',
      'Następny krok, „' + after.spec.name[1] + '”, może przyjść w ' + rules.monthYear(after.due, 'loc') + '.') :
      L('This was the last step of the plan.', 'To był ostatni krok planu.');
  }

  // ---- Z — 2.02 (stage 4 of chapter III, our rule; the user's decisions 1A, 2B and 3B of 20 XII 2026): „Koalicjant mówi nie” ---------
  // A partner in our cabinet rejects a step of our plan. The positions are game values (P), not documented stances of the parties: PSL
  // „Piast” and the Christian Democrats reject taking property over, the workers' councils and the credit that raises prices; the NPR rejects
  // the workers' councils and the banks of the state; PSL „Wyzwolenie” rejects the cuts. At the peak of the crisis (unemployment of 25% or
  // more) „Piast” and the Christian Democrats accept the credit and give way to a threat more readily (the user's note on 1A). The strongest
  // partner against speaks for all. Four answers (2B): something for its voters (the countryside, the Church or the unions of the NPR), a
  // threat to leave the cabinet, leaving it — with a dissolution of the Sejm when PPS holds the premiership and the amendment of 1926 is in
  // force (3B) — or giving the step up. A step that falls lapses: the plan goes on without it, and for a year the voters leave us faster.
  const VETO_KINDS = Object.freeze({
    savings: [['cuts'], [], ['cuts']],
    work: [['credit'], ['property'], ['credit']],
    alliance: [[], [], []],
    planned: [['property', 'banks'], ['property'], ['councils']],
  });
  const VETO_PARTIES = Object.freeze({psl_piast: ['property', 'credit', 'councils'], pschd: ['property', 'credit', 'councils'],
    npr: ['councils', 'banks'], psl_wyzwolenie: ['cuts']});
  const VETO_SOFT = Object.freeze(['psl_piast', 'pschd']);
  const VETO = Object.freeze({peak: 25, gift_price: 1, gift_relation: 3, gift_church: 3, gift_lewica: 3, threat_chance: 0.35, threat_peak: 0.6,
    threat_won: -4, threat_lost: -8, leave_relation: -6, leave_lewica: -3, give_up_relation: 2, give_up_centrum: -2, give_up_lewica: 3,
    drain: 1.5, drain_months: 12});
  const VETO_REASONS = Object.freeze({
    property: ['will not agree to taking the banks and the plants from their owners', 'nie zgodzi się na odbieranie właścicielom banków i zakładów'],
    credit: ['fears that works and credit on borrowed money will drive the prices up as in 1923', 'boi się, że roboty i kredyt na pożyczone pieniądze podniosą ceny jak w 1923 roku'],
    councils: ['does not want workers’ councils in the plants', 'nie chce rad robotniczych w zakładach'],
    banks: ['does not want the state to take over the banks', 'nie chce, żeby państwo przejęło banki'],
    cuts: ['will not agree to cuts that strike at the poor', 'nie zgodzi się na cięcia, które uderzą w biednych'],
  });
  // Z — 2.02 (the user's note of 20 XII 2026): the option names what we give, not „something for”.
  const VILLAGE_GIFT = Object.freeze({kind: 'village', title: ['Cheaper credit for the peasant farms', 'Tańszy kredyt dla gospodarstw chłopskich'],
    what: ['cheaper credit for the peasant farms', 'chłopom tańszy kredyt na gospodarstwa', 'tańszy kredyt dla gospodarstw chłopskich']});
  const VETO_GIFTS = Object.freeze({
    psl_piast: VILLAGE_GIFT,
    psl_wyzwolenie: VILLAGE_GIFT,
    pschd: {kind: 'church', title: ['Money for the Catholic schools and charities', 'Pieniądze na katolickie szkoły i dobroczynność'],
      what: ['money for the Catholic schools and charities', 'pieniądze na katolickie szkoły i dobroczynność', 'pieniądze na katolickie szkoły i dobroczynność']},
    npr: {kind: 'unions', title: ['Money and posts for the unions of the NPR', 'Pieniądze i posady dla związków NPR'],
      what: ['money and posts for the trade unions that go with it', 'pieniądze i posady związkom zawodowym, które idą z NPR', 'pieniądze i posady dla swoich związków zawodowych']},
  });
  const VETO_GIFT_OTHER = Object.freeze({title: ['Money for the voters of the partner', 'Pieniądze dla wyborców partnera'],
    what: ['money for its voters', 'pieniądze jego wyborcom', 'pieniądze dla swoich wyborców']});
  const atPeak = S => !!S.economy && (S.economy.unemployment || 0) >= VETO.peak;
  const cabinetPartners = S => (S.cabinet ? [S.cabinet.party].concat(S.cabinet.partner_ids || []) : []).filter((p, i, a) => p && p !== 'pps' && a.indexOf(p) === i);
  // The partner that rejects the next step, or null; only while PPS sits in a cabinet that is not of the camp.
  function vetoFor(S, next) {
    const c = S.cabinet;
    if (!c || c.sanacja || c.pps_mode !== 'member' || !next) return null;
    const kinds = (VETO_KINDS[next.plan.id] || [])[next.n] || [];
    if (!kinds.length) return null;
    const against = [];
    for (const p of cabinetPartners(S)) {
      const own = (VETO_PARTIES[p] || []).filter(k => kinds.indexOf(k) >= 0 && !(k === 'credit' && VETO_SOFT.indexOf(p) >= 0 && atPeak(S)));
      if (own.length) against.push({party: p, kinds: own, seats: clubOf(S, p)});
    }
    if (!against.length) return null;
    against.sort((a, b) => b.seats - a.seats);
    return {partner: against[0].party, kinds: against[0].kinds, others: against.slice(1).map(a => a.party)};
  }
  const vetoOpen = S => { const r = c3Record(S); return !!r && !!r.veto && r.veto.status === 'open'; };
  // PPS can dissolve the Sejm when it holds the premiership and the amendment of 1926 lets the President dissolve it on a motion of the cabinet.
  const amendmentDissolution = S => !!(S.chapter_two && S.chapter_two.amendment && S.chapter_two.amendment.dissolution);
  const canDissolve = (Q, S) => !!S.cabinet && S.cabinet.party === 'pps' && amendmentDissolution(S) && !Q.sejm_election_in_progress &&
    !(S.parliament.next_election && S.parliament.next_election.time - Q.time <= 4);
  const threatChance = S => (VETO_SOFT.indexOf(c3Record(S).veto.partner) >= 0 && atPeak(S) ? VETO.threat_peak : VETO.threat_chance);
  // The step that waits for the answer: the next step of the plan, as when it was stopped.
  function vetoStep(S) {
    const r = c3Record(S), next = nextStep(S);
    return vetoOpen(S) && next && next.n + 1 === r.veto.n ? next : null;
  }
  // The words of the warning on the option of the step, while a partner would stop it.
  function vetoWarning(S, next) {
    const v = vetoFor(S, next);
    if (!v) return '';
    return L(' ' + capital(government.partyWords(v.partner)) + ' is against this step.', ' ' + capital(government.partyWords(v.partner)) + ' jest przeciw temu krokowi.');
  }
  function vetoStatus(Q, choice) {
    const S = Q.S, next = vetoStep(S);
    if (!next) return no('');
    if (choice === 'gift') {
      const price = Math.round(next.spec.price * stepScale(S, next.plan.id)) + VETO.gift_price;
      if (S.economy.budget - price < -3 - 1e-9) return no(L('There is no money left for it: the budget would fall too deep below the line.', 'Na to nie ma już pieniędzy: budżet spadłby za głęboko pod kreskę.'));
      return OK;
    }
    if (choice === 'threat' || choice === 'leave' || choice === 'give_up') return OK;
    return no('');
  }
  function vetoView(Q) {
    const S = Q.S, r = c3Record(S), v = r.veto, next = vetoStep(S);
    if (!next) return;
    const who = capital(government.partyWords(v.partner)), gift = VETO_GIFTS[v.partner] || VETO_GIFT_OTHER, n = VETO;
    const reasons = v.kinds.map(k => L(VETO_REASONS[k][0], VETO_REASONS[k][1]));
    const alone = !government.majorityWithoutPPS(S), many = v.others.length > 1;
    Q.pl_c3v_intro = L(who + ' rejects the step of our plan „' + next.spec.name[0] + '”: it ' + reasons.join(' and ') + '.',
      who + ' sprzeciwia się krokowi naszego planu „' + next.spec.name[1] + '”: ' + reasons.join(' i ') + '.') +
      (v.others.length ? L(' ' + capital(v.others.map(p => government.partyWords(p)).join(' and ')) + (many ? ' say' : ' says') + ' the same.',
        ' To samo ' + (many ? 'mówią ' : 'mówi ') + v.others.map(p => government.partyWords(p)).join(' i ') + '.') : '') + ' ' +
      (alone ? L('Without our MPs this cabinet has no majority in the Sejm.', 'Bez naszych posłów ten rząd nie ma większości w Sejmie.') :
        L('This cabinet would have a majority in the Sejm even without us.', 'Ten rząd miałby większość w Sejmie także bez nas.'));
    const price = Math.round(next.spec.price * stepScale(S, next.plan.id)) + n.gift_price;
    Q.pl_c3v_gift_title = L(gift.title[0], gift.title[1]);
    Q.pl_c3v_gift_line = L('Cost: ' + units(price) + ', 1 more than the step itself. In return for its consent to the step we give ' + gift.what[0] + '. Our relations with ' +
      government.partyWords(v.partner) + ' improve (+' + n.gift_relation + ')' + (gift.kind === 'church' ? ' and with the Church (+' + n.gift_church + '), but the discontent of the Left of PPS rises (+' + n.gift_lewica + ').' : '.'),
      'Koszt: ' + units(price) + ', o 1 więcej niż sam krok. W zamian za zgodę na krok dajemy ' + gift.what[1] + '. Stosunki z ' + (PARTY_WITH[v.partner] || government.partyWords(v.partner)) +
      ' się poprawiają (+' + n.gift_relation + ')' + (gift.kind === 'church' ? ', z Kościołem także (+' + n.gift_church + '), ale niezadowolenie Lewicy PPS wzrasta (+' + n.gift_lewica + ').' : '.'));
    Q.pl_c3v_threat_line = L('Cost: 0 resources. ', 'Koszt: 0 jednostek środków. ') + (alone ?
      L(who + ' cannot govern without us, so it gives way and the step goes ahead, but our relations get worse (−' + -n.threat_won + ').',
        who + ' nie może rządzić bez nas, więc ustąpi i krok pójdzie naprzód, ale stosunki się pogorszą (−' + -n.threat_won + ').') :
      L(who + ' may give way, and then our relations get worse (−' + -n.threat_won + '); if it does not, the step lapses and our relations get much worse (−' + -n.threat_lost + ').',
        who + ' może ustąpić, a wtedy stosunki się pogorszą (−' + -n.threat_won + '); jeśli nie ustąpi, krok przepada, a stosunki wyraźnie się psują (−' + -n.threat_lost + ').'));
    const dissolve = canDissolve(Q, S);
    Q.pl_c3v_leave_title = dissolve ? L('We dissolve the Sejm and go to the election', 'Rozwiązujemy Sejm i idziemy do wyborów') : L('We leave the cabinet', 'Wychodzimy z rządu');
    Q.pl_c3v_leave_line = L('Cost: 0 resources. ', 'Koszt: 0 jednostek środków. ') + (dissolve ?
      L('Our premier asks the President to dissolve the Sejm; the election comes within 90 days, and the voters judge our plan. The step lapses, and the Left of PPS is pleased (−' + -n.leave_lewica + ').',
        'Nasz premier prosi Prezydenta o rozwiązanie Sejmu; wybory odbędą się w ciągu 90 dni, a wyborcy ocenią nasz plan. Krok przepada, a Lewica PPS jest zadowolona (−' + -n.leave_lewica + ').') :
      L('Our ministers leave, and PPS goes into opposition; ' + (S.cabinet.party === 'pps' ? 'our premier resigns, so the cabinet falls.' : alone ? 'without us the cabinet falls.' : 'the cabinet governs on without us.') +
        ' The step lapses, and the Left of PPS is pleased (−' + -n.leave_lewica + ').',
        'Nasi ministrowie odchodzą, a PPS przechodzi do opozycji; ' + (S.cabinet.party === 'pps' ? 'nasz premier się podaje do dymisji, więc rząd upada.' : alone ? 'bez nas rząd upada.' : 'rząd rządzi dalej bez nas.') +
        ' Krok przepada, a Lewica PPS jest zadowolona (−' + -n.leave_lewica + ').'));
    Q.pl_c3v_give_up_line = L('Cost: 0 resources. The step lapses, and the plan goes on without it. The coalition is calm and the Centre of PPS is pleased (−' + -n.give_up_centrum +
      '), but the discontent of the Left of PPS rises (+' + n.give_up_lewica + '), and for a year the voters leave us faster.',
      'Koszt: 0 jednostek środków. Krok przepada, a plan idzie dalej bez niego. Koalicja jest spokojna, a Centrum PPS zadowolone (−' + -n.give_up_centrum +
      '), ale niezadowolenie Lewicy PPS wzrasta (+' + n.give_up_lewica + '), a przez rok wyborcy szybciej od nas odchodzą.');
    Q.pl_c3v_gift_why = vetoStatus(Q, 'gift').reason;
  }
  // A step that lapses: kept in the plan with no effect, so that the next step follows.
  function lapseStep(Q, next, by, drain) {
    const S = Q.S, t = Q.time;
    next.plan.steps.push({n: next.n + 1, card: c3Record(S).veto.card, t: t, scale: 0, lapsed: true, by: by});
    if (drain) c3Record(S).veto_drain_until = t + VETO.drain_months;
    S.history.reasons.push({t: t, kind: 'crisis_step_lapsed', plan: next.plan.id, step: next.n + 1, by: by});
  }
  function vetoChoose(Q, choice) {
    const status = vetoStatus(Q, choice);
    if (!status.available) throw new Error('vetoChoose: ' + choice + ': ' + status.reason);
    const S = Q.S, t = Q.time, r = c3Record(S), v = r.veto, next = vetoStep(S), who = capital(government.partyWords(v.partner));
    const cause = 'chapter_three:veto:' + choice + ':t' + t;
    const faction = (id, dissent) => { if (factionHere(S, id)) party.factionReaction(Q, id, {dissent: dissent}, {id: cause + ':' + id, kind: 'crisis_plan', reverse: null}); };
    v.status = 'answered';
    v.choice = choice;
    let text;
    if (choice === 'gift') {
      const gift = VETO_GIFTS[v.partner] || VETO_GIFT_OTHER;
      globalThis.PolishEconomy.changePool(S, -VETO.gift_price, t, cause, 'Something for the voters of a partner', 'Coś dla wyborców koalicjanta');
      government.changeRelation(Q, v.partner, VETO.gift_relation, cause);
      if (gift.kind === 'church') { government.changeRelation(Q, 'church', VETO.gift_church, cause); faction('lewica', VETO.gift_lewica); }
      text = executeStep(Q, v.card, next, L(who + ' agrees to the step in return for ' + gift.what[0] + '.', who + ' zgadza się na krok w zamian za ' + gift.what[2] + '.'));
    } else if (choice === 'threat') {
      const won = !government.majorityWithoutPPS(S) || rules.roll(S, 'chapter_three:veto_threat:' + v.plan + ':' + v.n) < threatChance(S);
      v.won = won;
      if (won) {
        government.changeRelation(Q, v.partner, VETO.threat_won, cause);
        text = executeStep(Q, v.card, next, L(who + ' gives way to our threat, but it will remember it.', who + ' ustępuje przed naszą groźbą, ale to zapamięta.'));
      } else {
        government.changeRelation(Q, v.partner, VETO.threat_lost, cause);
        lapseStep(Q, next, v.partner, true);
        text = L(who + ' does not give way: the step „' + next.spec.name[0] + '” lapses, and the plan goes on without it. For a year the voters leave us faster.',
          who + ' nie ustępuje: krok „' + next.spec.name[1] + '” przepada, a plan idzie dalej bez niego. Przez rok wyborcy szybciej od nas odchodzą.') + ' ' + afterStepText(S);
      }
    } else if (choice === 'leave') {
      const dissolve = canDissolve(Q, S);
      lapseStep(Q, next, v.partner, false);
      government.changeRelation(Q, v.partner, VETO.leave_relation, cause);
      faction('lewica', VETO.leave_lewica);
      if (dissolve) {
        const institutions = globalThis.PolishInstitutions, day = isoDay(t);
        const record = institutions.scheduleElection({kind: 'dissolution', dissolved_at: day, announced_at: day, basis: 'cabinet_motion_1926'});
        S.parliament.next_election = record;
        r.dissolution = {t: t, vote_date: record.vote_date, by: 'pps'};
        S.history.reasons.push({t: t, kind: 'pps_dissolution', vote_date: record.vote_date});
        text = L('Our premier asks the President to dissolve the Sejm, and the President does so; the election is held on ' + record.vote_date + '. Until then our cabinet governs on.',
          'Nasz premier prosi Prezydenta o rozwiązanie Sejmu, a Prezydent je rozwiązuje; wybory odbędą się ' + rules.dateText(record.vote_date) + '. Do tego czasu nasz rząd rządzi dalej.');
      } else {
        const out = government.breakCoalition(Q, 'crisis_plan_veto');
        text = L('Our ministers leave the cabinet, and PPS goes into opposition.', 'Nasi ministrowie odchodzą z rządu, a PPS przechodzi do opozycji.') +
          (out && out.fell ? L(' The cabinet has fallen; a new cabinet is being formed.', ' Rząd upadł; trwa tworzenie nowego rządu.') : '');
      }
    } else {
      lapseStep(Q, next, v.partner, true);
      government.changeRelation(Q, v.partner, VETO.give_up_relation, cause);
      faction('centrum', VETO.give_up_centrum);
      faction('lewica', VETO.give_up_lewica);
      text = L('We give up the step „' + next.spec.name[0] + '”: the plan goes on without it, and the coalition is calm.', 'Rezygnujemy z kroku „' + next.spec.name[1] + '”: plan idzie dalej bez niego, a koalicja jest spokojna.') +
        ' ' + afterStepText(S);
    }
    r.vetoes = (r.vetoes || []).concat([{partner: v.partner, plan: v.plan, n: v.n, t: v.t, choice: choice, won: v.won === undefined ? null : v.won}]);
    S.history.reasons.push({t: t, kind: 'crisis_step_veto_answer', choice: choice, partner: v.partner});
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    Q.pl_c3v_result = text;
    return v;
  }
  // For a year after a step lapsed, the voters of PPS in the cabinet leave half as fast again (chapterThreeVoters).
  const vetoDrain = (S, t) => { const r = c3Record(S); return r && r.veto_drain_until && t < r.veto_drain_until ? VETO.drain : 1; };
  // The monthly effects of the steps, added to the inputs of the economy after the projects (PolishSecurity.chapterThreeInputs).
  function planInputs(S, t, inputs) {
    const plan = c3Plan(S);
    if (!plan) return;
    plan.steps.forEach(step => {
      if (t < step.t) return;
      const spec = C3_STEPS[plan.id][step.n - 1], k = step.scale;
      if (spec.works) { inputs.works_units += spec.works * k; inputs.works_output_pp = (inputs.works_output_pp || 0) + (spec.works_pp || 0) * k; }
      if (spec.orders) inputs.orders_output_pp += spec.orders * k;
      // The first year of the planned economy: the banks and the plants change hands, and the output falls before it grows.
      if (spec.disruption && t < step.t + spec.disruption.months) inputs.orders_output_pp += spec.disruption.orders * k;
      if (spec.credit) inputs.credit_support = (inputs.credit_support || 0) + spec.credit * k;
      if (spec.prices) inputs.price_shock = (inputs.price_shock || 0) + spec.prices * k;
    });
  }
  // The share of the workers of PPS who leave for the KPP: ×1.5 under the plan of savings, halved for a year after „Zaostrzamy kurs”.
  function ppsToKpp(S, t) {
    const record = c3Record(S);
    if (!record) return 1;
    let x = record.plan && C3_PLAN[record.plan.id].kpp ? C3_PLAN[record.plan.id].kpp : 1;
    if (record.members && record.members.harder_until !== undefined && t < record.members.harder_until) x *= 0.5;
    return x;
  }

  // ---- Z — 1.98 (stage 2 of chapter III): the party and the unions in the crisis --------------------------------------------------------
  // The unemployed stop paying their dues and leave the party (PolishParty.memberTarget: the target falls with unemployment above 12%), and
  // they leave the unions too: above 15% of unemployment each branch loses 2% of its reach a month (3% above 25%); under the camp the
  // pro-government union centre takes another 1% in industry and on the railways, less the stronger our trade unionists are. After a clear
  // fall (10 points since the start of the chapter or since the last card) come the cards „Tracimy członków” and „Związki słabną”, each at
  // most twice and until the end of 1933. The trade unionists form when the unions are strong again in two branches, and the Left grows in
  // the crisis: above 20% of unemployment +0.25 of strength a month, twice as fast under the plan „Układ robotniczo-chłopski”. The numbers are
  // game values (P; PL-CARDS-1.98).
  const C3_ORG = Object.freeze({fall: 10, last: rules.timeOf(1933, 12), shown: 2, unions_from: 15, unions_deep: 25, unions_rate: 0.02,
    unions_deep_rate: 0.03, camp_rate: 0.01, camp_branches: ['industry', 'rail'], unionists_full: 25, year: 12,
    harder: {centrum: 5, unemployed: 2, radicalism: 2}, members_nothing: {centrum: -3},
    sharing: {works: 4, wage: -4, lewica: 5}, unions_nothing: {lewica: -3}, left_from: 20, left_rate: 0.25});
  const C3_BRANCHES = Object.freeze(['industry', 'rail', 'farm_labour']);
  function orgRecord(S) {
    const record = c3Record(S);
    if (!record) return null;
    if (!record.members) {
      const m = S.party_orgs.apparatus.member_index;
      record.members = {start: m, ref: m, shown: 0, open: false, harder_until: null, answers: []};
    }
    if (!record.unions) {
      const reach = {};
      for (const b of C3_BRANCHES) reach[b] = S.unions[b].reach;
      record.unions = {start: Object.assign({}, reach), ref: Object.assign({}, reach), shown: 0, open: null, sharing_until: null, answers: []};
    }
    return record;
  }
  // Once a month before the economy: the erosion of the unions and the cards that become due.
  function settleCrisisOrganisations(Q, t) {
    const S = Q.S, record = orgRecord(S), E = S.economy;
    if (!record || !S.unions) return;
    const u = E.unemployment || 0, sharing = record.unions.sharing_until !== null && t < record.unions.sharing_until;
    if (u > C3_ORG.unions_from) {
      const unionists = factionHere(S, 'zwiazkowcy') ? S.actors.pps.factions.zwiazkowcy.strength : 0;
      for (const b of C3_BRANCHES) {
        let rate = u > C3_ORG.unions_deep ? C3_ORG.unions_deep_rate : C3_ORG.unions_rate;
        if (chapterThreeRegime(S) === 'camp' && C3_ORG.camp_branches.indexOf(b) >= 0) rate += C3_ORG.camp_rate * (1 - Math.min(1, unionists / C3_ORG.unionists_full));
        if (sharing) rate *= 0.5;
        S.unions[b].reach = clip(S.unions[b].reach * (1 - rate), 0, 100);
      }
    }
    if (party.unionistsDue(S) && party.createUnionists(Q)) {
      record.unionists_at = t + 1;
      record.notices = (record.notices || []).concat([{t: t + 1, text: UNIONISTS_TEXT.slice()}]);
    }
    if (u > C3_ORG.left_from) party.factionDrift(Q, 'lewica', C3_ORG.left_rate * (c3Plan(S) && c3Plan(S).id === 'alliance' ? 2 : 1), 'crisis');
    if (t > C3_ORG.last) return;
    const M = record.members;
    if (!M.open && M.shown < C3_ORG.shown && S.party_orgs.apparatus.member_index <= M.ref - C3_ORG.fall) M.open = true;
    const U = record.unions;
    if (!U.open && U.shown < C3_ORG.shown) {
      const fallen = C3_BRANCHES.filter(b => S.unions[b].reach <= U.ref[b] - C3_ORG.fall)
        .sort((a, b) => (S.unions[a].reach - U.ref[a]) - (S.unions[b].reach - U.ref[b]));
      if (fallen.length) U.open = fallen[0];
    }
  }
  function unionInputs(S, t, inputs) {
    const record = c3Record(S);
    if (record && record.unions && record.unions.sharing_until !== null && t < record.unions.sharing_until) inputs.works_units += C3_ORG.sharing.works;
  }

  // The card „Tracimy członków”.
  const membersCardAvailable = Q => !!Q && !!Q.S && thirdChapter(Q.S) && Q.S.chapter.status === 'active' && !!c3Record(Q.S) &&
    !!Q.S.chapter_three.members && !!Q.S.chapter_three.members.open && !government.formationPending(Q);
  function membersCardStatus(Q, option) {
    if (['harder', 'nothing'].indexOf(option) < 0) return no(L('Unknown option.', 'Nieznana opcja.'));
    if (!membersCardAvailable(Q)) return no(L('The card is closed.', 'Karta jest zamknięta.'));
    if (option === 'harder' && !rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    return OK;
  }
  function membersCardView(Q) {
    for (const option of ['harder', 'nothing']) Q['pl_c3m_' + option + '_why'] = membersCardStatus(Q, option).reason;
  }
  function membersCardChoose(Q, option) {
    const status = membersCardStatus(Q, option);
    if (!status.available) throw new Error('membersCardChoose: ' + option + ': ' + status.reason);
    const S = Q.S, t = Q.time, M = S.chapter_three.members, cause = 'chapter_three:members:' + option + ':t' + t;
    if (option === 'harder') {
      const V = C3_ORG.harder, electorate = globalThis.PolishElectorate;
      rules.commitMainAction(Q, 'party.crisis_members', {option: option});
      M.harder_until = t + C3_ORG.year;
      rules.seedProfile(Q, 'radicalism', V.radicalism, cause);
      party.factionReaction(Q, 'centrum', {dissent: V.centrum}, {id: cause + ':centrum', kind: 'crisis_members', reverse: null});
      if (electorate && electorate.hasCells(S)) {
        electorate.changeCells(S, electorate.filterOfList(['unemployed']), {trust_pps: V.unemployed});
        electorate.writeClassMirrors(Q);
      }
      Q.pl_c3m_result = L('The party speaks more sharply against the government and capital. The frustrated unemployed trust it more (+' + V.unemployed +
        '), and for a year fewer of them leave for the communists. The radicalism of the party grows, and so does the discontent of the Centre of PPS (+' + V.centrum + ').',
        'Partia mówi ostrzej o rządzie i kapitale. Sfrustrowani bezrobotni bardziej jej ufają (+' + V.unemployed + '), a przez rok mniej z nich odchodzi do komunistów. ' +
        'Radykalizm partii wzrasta, jak i niezadowolenie Centrum PPS (+' + V.centrum + ').');
    } else {
      party.factionReaction(Q, 'centrum', {dissent: C3_ORG.members_nothing.centrum}, {id: cause + ':centrum', kind: 'crisis_members', reverse: null});
      Q.pl_c3m_result = L('We keep our course, and the Centre of PPS is pleased (' + signed(C3_ORG.members_nothing.centrum) + '). The membership keeps falling.',
        'Nie zmieniamy kursu, z czego Centrum PPS jest zadowolone (' + signed(C3_ORG.members_nothing.centrum) + '). Członków dalej ubywa.');
    }
    M.open = false;
    M.shown += 1;
    M.ref = S.party_orgs.apparatus.member_index;
    M.answers.push({t: t, option: option});
    S.history.reasons.push({t: t, kind: 'crisis_members', option: option});
    party.writeMirrors(Q);
    return Q.pl_c3m_result;
  }

  // The card „Związki słabną”.
  const UNION_WHERE = Object.freeze({industry: ['in industry', 'w przemyśle'], rail: ['on the railways', 'na kolei'], farm_labour: ['among the farm labourers', 'wśród robotników rolnych']});
  const unionsCardAvailable = Q => !!Q && !!Q.S && thirdChapter(Q.S) && Q.S.chapter.status === 'active' && !!c3Record(Q.S) &&
    !!Q.S.chapter_three.unions && !!Q.S.chapter_three.unions.open && !government.formationPending(Q);
  function unionsCardStatus(Q, option) {
    if (['nothing', 'sharing'].indexOf(option) < 0) return no(L('Unknown option.', 'Nieznana opcja.'));
    if (!unionsCardAvailable(Q)) return no(L('The card is closed.', 'Karta jest zamknięta.'));
    if (option === 'sharing' && !rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    return OK;
  }
  function unionsCardView(Q) {
    const S = Q.S, U = S.chapter_three && S.chapter_three.unions, where = U && U.open ? UNION_WHERE[U.open] : UNION_WHERE.industry;
    Q.pl_c3u_where = L(where[0], where[1]);
    for (const option of ['nothing', 'sharing']) Q['pl_c3u_' + option + '_why'] = unionsCardStatus(Q, option).reason;
  }
  function unionsCardChoose(Q, option) {
    const status = unionsCardStatus(Q, option);
    if (!status.available) throw new Error('unionsCardChoose: ' + option + ': ' + status.reason);
    const S = Q.S, t = Q.time, U = S.chapter_three.unions, cause = 'chapter_three:unions:' + option + ':t' + t;
    if (option === 'sharing') {
      const V = C3_ORG.sharing;
      rules.commitMainAction(Q, 'party.crisis_unions', {option: option});
      U.sharing_until = t + C3_ORG.year;
      S.economy.real_wage = Math.max(1, S.economy.real_wage + V.wage);
      party.factionReaction(Q, 'lewica', {dissent: V.lewica}, {id: cause + ':lewica', kind: 'crisis_unions', reverse: null});
      Q.pl_c3u_result = L('The unions agree to a shorter working week. For a year the factory owners keep more people and fewer workers leave the unions, but the wages fall and the discontent of the Left of PPS rises (+' + V.lewica + ').',
        'Związki zgadzają się na krótszy tydzień pracy. Przez rok fabrykanci utrzymują więcej ludzi i mniej robotników odchodzi ze związków, ale płace robotników spadają, a niezadowolenie Lewicy PPS wzrasta (+' + V.lewica + ').');
    } else {
      party.factionReaction(Q, 'lewica', {dissent: C3_ORG.unions_nothing.lewica}, {id: cause + ':lewica', kind: 'crisis_unions', reverse: null});
      Q.pl_c3u_result = L('The unions accept neither a shorter week nor lower wages, and the Left of PPS is pleased (' + signed(C3_ORG.unions_nothing.lewica) + '). The reach of the unions keeps falling.',
        'Związki nie zgadzają się ani na krótszy tydzień pracy, ani na niższe płace, z czego Lewica PPS jest zadowolona (' + signed(C3_ORG.unions_nothing.lewica) + '). Zasięg związków dalej spada.');
    }
    U.answers.push({t: t, option: option, branch: U.open});
    U.open = null;
    U.shown += 1;
    for (const b of C3_BRANCHES) U.ref[b] = S.unions[b].reach;
    S.history.reasons.push({t: t, kind: 'crisis_unions', option: option});
    party.writeMirrors(Q);
    return Q.pl_c3u_result;
  }

  // ---- Z — 2.04 (stage 5 of chapter III, the nationalist coup; the user's decisions of 20 XII 2026: 1A, 3A, 4A, 5A with the President, 6A, 8A,
  // 10A, 11B, 12A and 13A; PL-CARDS-2.04) ------------------------------------------------------------------------------------------------------
  // Alternate history: no such coup took place. While a cabinet that is neither of the right nor of a strong camp governs, the crisis stirs the
  // right (polish_politics.crisisRight, 10A), and its violence grows with it: the news of the month from 10, the card „Prawicowa przemoc
  // rośnie” from 15, the card „Bojówki napadają na nasze wiece” from 22 (12A), and from 30, not before I 1932, the squads of the national
  // democrats and some officers prepare a coup for the next month (1A). Only a PPS in the cabinet hears of it a month before, and only when the
  // police trust it at least moderately; then it may arrest the leaders, which works only with a high trust (11B). The coup uses the engine of
  // May 1926 (resolveCoup, K3): the share of the army each side moves, a hidden turnout, the Milicja and the strike of the railway workers. A PPS
  // in the cabinet sends all its organisations to the side of the government (10b); otherwise it decides on two pages (4A). The values are game
  // values (P).
  const NAT = Object.freeze({notice: 10, violence: 15, rallies: 22, plot: 30, gap: 6, cards: 2, from: rules.timeOf(1932, 1)});
  const NAT_SCENES = Object.freeze({violence: 'polish_event_right_violence', rallies: 'polish_event_right_rallies', plot: 'polish_event_national_plot'});
  const unitWord = n => rules.plural(n, 'jednostka', 'jednostki', 'jednostek');
  const costLine = n => L('Cost: ' + n + (n === 1 ? ' resource. ' : ' resources. '), 'Koszt: ' + n + ' ' + unitWord(n) + ' środków. ');
  const cashWhy = n => L('Needs ' + n + (n === 1 ? ' resource.' : ' resources.'), 'Wymaga ' + n + ' ' + (n === 1 ? 'jednostki' : 'jednostek') + ' środków.');

  // 8A: the trust of the police is their lawful compliance (16.3), 0–100 from 50 and hidden: low below 45, medium from 45, high from 60. Our
  // decisions move it only from chapter III, where it decides the arrest of the plotters and the protection of our rallies.
  const POLICE_TRUST = Object.freeze({medium: 45, high: 60});
  const policeTrust = S => (S && S.security && S.security.police ? S.security.police.lawful_compliance : 50);
  const policeLevel = S => (policeTrust(S) >= POLICE_TRUST.high ? 'high' : policeTrust(S) >= POLICE_TRUST.medium ? 'medium' : 'low');
  const policeTrustCounts = S => !!S && rules.chapterNumber(S) >= 3;
  function changePoliceTrust(Q, delta, cause) {
    const S = Q && Q.S;
    if (!delta || !policeTrustCounts(S) || !S.security || !S.security.police) return 0;
    const police = S.security.police, before = police.lawful_compliance;
    police.lawful_compliance = clip(before + delta, 0, 100);
    S.history.reasons.push({t: Q.time, kind: 'police_trust', delta: round(police.lawful_compliance - before, 2), cause: cause || ''});
    return police.lawful_compliance - before;
  }
  const policeWords = n => (n > 0 ? L('the police trust us more (+' + n + ')', 'policja bardziej nam ufa (+' + n + ')') :
    L('the police trust us less (−' + Math.abs(n) + ')', 'policja mniej nam ufa (−' + Math.abs(n) + ')'));
  const policeSentence = n => { const w = policeWords(n); return w.charAt(0).toUpperCase() + w.slice(1) + '.'; };

  // 10A: the crisis stirs the right under every cabinet but its own and a strong camp.
  function nationalClimate(S) {
    const r = c3Record(S);
    if (!lateOpen(S) || !r || !S.cabinet) return false;
    const regime = chapterThreeRegime(S);
    return regime !== 'right' && !(regime === 'camp' && campStrong(S));
  }
  const natOf = S => { const r = c3Record(S); return r && r.nat ? r.nat : null; };
  function natRecord(S) {
    const r = c3Record(S);
    if (!r) return null;
    if (!r.nat) r.nat = {notice_at: null, violence: {n: 0, last: null, due: null, answers: []}, rallies: {n: 0, last: null, due: null, answers: []},
      plot: null, plots: 0, foiled: [], coup: null};
    return r.nat;
  }
  const ppsMember = S => !!S.cabinet && S.cabinet.status === 'active' && S.cabinet.pps_mode === 'member';
  const ppsInterior = S => ppsMember(S) && !!S.cabinet.portfolios && S.cabinet.portfolios.interior === 'pps';
  const membersLeave = (S, factor) => { S.party_orgs.apparatus.member_index = round(S.party_orgs.apparatus.member_index * factor, 4); };

  // The month: the news, the two cards and the plot. A plot whose cabinet changed to one of the right or of a strong camp is dropped.
  function nationalSettle(Q, t) {
    const S = Q.S, r = c3Record(S);
    if (!r || !lateChapter(S)) return null;
    const climate = nationalClimate(S), old = natOf(S);
    if (!climate) {
      if (old && old.plot && !old.coup) { old.dropped = (old.dropped || []).concat([{n: old.plot.n, t: t}]); old.plot = null; }
      return null;
    }
    const N = natRecord(S), mob = politics.rightState(S).mobilisation, next = t + 1;
    if (mob >= NAT.notice && (N.notice_at === null || next - N.notice_at >= NAT.gap)) {
      N.notice_at = next;
      notice(S, next, 'The national democrats hold ever larger rallies against the government, and their squads accost passers-by and activists of the left.',
        'Narodowcy zwołują coraz liczniejsze wiece przeciw rządowi, a ich bojówki zaczepiają przechodniów i działaczy lewicy.');
    }
    let scheduled = false;
    for (const kind of ['violence', 'rallies']) {
      const C = N[kind];
      if (scheduled || C.due || C.n >= NAT.cards || mob < NAT[kind] || (C.last !== null && next - C.last < NAT.gap)) continue;
      // Not beside the card of the squads at the universities (XI 1931 – I 1932).
      if (kind === 'violence' && !r.squads && next >= SQUADS_AT && next <= SQUADS_AT + 2) continue;
      C.due = kind + ':' + (C.n + 1);
      S.politics.due = S.politics.due || {};
      S.politics.due[NAT_SCENES[kind]] = C.due;
      scheduled = true;
    }
    if (!N.plot && !N.coup && next >= NAT.from && mob >= NAT.plot) {
      N.plots += 1;
      N.plot = {n: N.plots, planned_at: t, warn_at: next, strike_at: next + 1, arrest: null};
      S.politics.due = S.politics.due || {};
      S.politics.due[NAT_SCENES.plot] = 'plot:' + N.plots;
      S.history.reasons.push({t: t, kind: 'national_plot', n: N.plots});
    }
    if (N.plot && !N.coup && next >= N.plot.strike_at) {
      N.coup = {n: N.plot.n, t: next, stance: null, commitment: null, resolution: null, outcome: null, closed: false};
      S.history.reasons.push({t: next, kind: 'national_coup', n: N.plot.n});
    }
    return N;
  }

  // 12A: the two cards of the growing violence, each at most twice in the chapter and half a year apart.
  function natCardDue(Q, kind) {
    const S = Q.S, N = natOf(S);
    return !!N && !!N[kind].due && nationalClimate(S) && !government.formationPending(Q) && !!S.politics.due && S.politics.due[NAT_SCENES[kind]] === N[kind].due;
  }
  function closeNatCard(Q, kind, choice) {
    const C = natRecord(Q.S)[kind];
    C.n += 1;
    C.last = Q.time;
    C.answers.push({t: Q.time, choice: choice});
    C.due = null;
    Q.S.history.reasons.push({t: Q.time, kind: 'right_' + kind, choice: choice});
  }

  // „Prawicowa przemoc rośnie” (from 15): the Milicja guards the Jewish quarters, the police pursue the attackers (only with PPS in the
  // cabinet), or we condemn the violence.
  const VIOLENCE = Object.freeze({
    militia: {cost: 1, relations: {jewish_rep: 3}, right: 2},
    police: {cost: 0, relations: {zln: -2}, right: -3, police: 2},
    condemn: {cost: 0, relations: {jewish_rep: 1}},
  });
  const violenceDue = Q => natCardDue(Q, 'violence');
  function violenceStatus(Q, choice) {
    const S = Q.S, e = VIOLENCE[choice];
    if (!e || !violenceDue(Q)) return no('');
    if (choice === 'militia' && !militiaAlive(S)) return no(L('Only with the Milicja of PPS.', 'Tylko gdy PPS ma Milicję.'));
    if (choice === 'police' && !ppsMember(S)) return no(L('Only while PPS sits in the cabinet.', 'Tylko gdy PPS jest w rządzie.'));
    if (S.party_orgs.cash + 1e-9 < e.cost) return no(cashWhy(e.cost));
    return OK;
  }
  function violenceView(Q) {
    Q.pl_nv_intro = L('The squads of the national democrats attack Jewish students and smash the stalls of Jewish traders at the markets, and fear grows in the Jewish quarters. The crisis and the government stir the right more and more.',
      'Bojówki narodowców napadają na studentów Żydów i rozbijają kramy żydowskich kupców na targach, a w żydowskich dzielnicach rośnie strach. Kryzys i rząd coraz bardziej wzburzają prawicę.');
    Q.pl_nv_militia_line = costLine(1) + L('Squads of the Milicja guard the streets and the markets. The Jewish deputies are closer to us (+3), but the right grows more agitated (+2).',
      'Oddziały Milicji pilnują ulic i targów. Posłowie żydowscy są nam bliżsi (+3), ale wzburzenie prawicy wzrasta (+2).');
    Q.pl_nv_police_line = costLine(0) + L('The police arrest the attackers. The right grows less agitated (−3) and the police trust us more (+2), but our relations with the national democrats worsen (−2).',
      'Policja zatrzymuje napastników. Wzburzenie prawicy spada (−3), a policja bardziej nam ufa (+2), ale stosunki z endecją się pogarszają (−2).');
    Q.pl_nv_condemn_line = costLine(0) + L('We speak against the violence in the Sejm and in „Robotnik”. The Jewish deputies are a little closer to us (+1).',
      'Występujemy przeciw przemocy w Sejmie i w „Robotniku”. Posłowie żydowscy są nam trochę bliżsi (+1).');
    for (const c of ['militia', 'police']) Q['pl_nv_' + c + '_why'] = violenceStatus(Q, c).reason;
  }
  function violenceChoose(Q, choice) {
    const status = violenceStatus(Q, choice);
    if (!status.available) throw new Error('violenceChoose: ' + choice + (status.reason ? ': ' + status.reason : ''));
    const S = Q.S, e = VIOLENCE[choice], cause = 'chapter_three:right_violence:' + choice + ':t' + Q.time;
    payCash(S, e.cost);
    react(Q, {relations: e.relations}, cause);
    rightMove(Q, e.right || 0, cause);
    if (e.police) changePoliceTrust(Q, e.police, cause);
    closeNatCard(Q, 'violence', choice);
    party.writeMirrors(Q);
    Q.pl_nv_result = ({
      militia: L('Squads of the Milicja guard the Jewish streets and the markets, and the attacks stop where they stand. The national press writes of a socialist militia protecting the Jews.',
        'Oddziały Milicji pilnują żydowskich ulic i targów, a tam, gdzie stoją, napaści ustają. Prasa narodowa pisze o socjalistycznej bojówce w obronie Żydów.'),
      police: L('The police arrest the attackers and bring them to court. The right is less agitated and the police trust us more, but the national democrats accuse the government of persecuting patriots.',
        'Policja zatrzymuje napastników i stawia ich przed sądem. Wzburzenie prawicy słabnie, a policja bardziej nam ufa, ale endecja oskarża rząd o prześladowanie patriotów.'),
      condemn: L('PPS speaks against the violence in the Sejm and in „Robotnik”. The Jewish deputies thank us, but the squads go on.',
        'PPS występuje przeciw przemocy w Sejmie i w „Robotniku”. Posłowie żydowscy nam dziękują, ale bojówki działają dalej.'),
    })[choice];
    return choice;
  }

  // „Bojówki napadają na nasze wiece” (from 22): the Milicja guards them, the police guard them (only with PPS in the cabinet, and only when the
  // police trust us at least moderately), or we call them off.
  const RALLIES = Object.freeze({militia: {cost: 1, violence: 2}, police: {cost: 0, police: 3, members: 0.97}, cancel: {cost: 0, members: 0.97}});
  const ralliesDue = Q => natCardDue(Q, 'rallies');
  function ralliesStatus(Q, choice) {
    const S = Q.S, e = RALLIES[choice];
    if (!e || !ralliesDue(Q)) return no('');
    if (choice === 'militia' && !militiaAlive(S)) return no(L('Only with the Milicja of PPS.', 'Tylko gdy PPS ma Milicję.'));
    if (choice === 'police' && !ppsMember(S)) return no(L('Only while PPS sits in the cabinet.', 'Tylko gdy PPS jest w rządzie.'));
    if (S.party_orgs.cash + 1e-9 < e.cost) return no(cashWhy(e.cost));
    return OK;
  }
  function ralliesView(Q) {
    Q.pl_nr_intro = L('The squads of the national democrats break up our meetings and rallies, and several activists of PPS have ended up in hospital. Our members ask who will protect them.',
      'Bojówki narodowców rozbijają nasze zebrania i wiece, a kilku działaczy PPS trafiło do szpitala. Członkowie pytają, kto ich obroni.');
    Q.pl_nr_militia_line = costLine(1) + L('Our rallies go on under the protection of the Milicja and the members stay, but in the clashes there is more violence in the country (+2).',
      'Nasze wiece odbywają się pod ochroną Milicji i członkowie zostają, ale w starciach przemocy w kraju przybywa (+2).');
    Q.pl_nr_police_line = costLine(0) + L('If the police trust us, they will protect our rallies and trust us even more (+3). If not, they will come too late and some members will leave.',
      'Jeśli policja nam ufa, ochroni nasze wiece i zaufa nam jeszcze bardziej (+3). Jeśli nie, przyjdzie za późno, a część członków odejdzie.');
    Q.pl_nr_cancel_line = costLine(0) + L('Nobody will be beaten, but some members will leave the party.', 'Nikt nie zostanie pobity, ale część członków odejdzie z partii.');
    for (const c of ['militia', 'police']) Q['pl_nr_' + c + '_why'] = ralliesStatus(Q, c).reason;
  }
  function ralliesChoose(Q, choice) {
    const status = ralliesStatus(Q, choice);
    if (!status.available) throw new Error('ralliesChoose: ' + choice + (status.reason ? ': ' + status.reason : ''));
    const S = Q.S, e = RALLIES[choice], cause = 'chapter_three:right_rallies:' + choice + ':t' + Q.time;
    payCash(S, e.cost);
    let text;
    if (choice === 'militia') {
      politics.violenceEffect(Q, cause, e.violence, 'right_rallies');
      text = L('The Milicja guards our rallies. The members stay, but in the clashes with the squads there is more violence in the country (+2).',
        'Milicja ochrania nasze wiece. Członkowie zostają, ale w starciach z bojówkami przemocy w kraju przybywa (+2).');
    } else if (choice === 'police' && policeLevel(S) !== 'low') {
      changePoliceTrust(Q, e.police, cause);
      text = L('The police keep the squads apart, and our rallies go on in peace; the police trust us more (+3).',
        'Policja rozdziela bojówki i nasze wiece odbywają się spokojnie; policja bardziej nam ufa (+3).');
    } else if (choice === 'police') {
      membersLeave(S, e.members);
      text = L('The police come too late: several of our people are beaten, and some members leave the party.',
        'Policja przychodzi za późno: kilku naszych ludzi zostaje pobitych, a część członków odchodzi z partii.');
    } else {
      membersLeave(S, e.members);
      text = L('We call off our rallies. Nobody is beaten, but some members leave the party.', 'Odwołujemy wiece. Nikt nie zostaje pobity, ale część członków odchodzi z partii.');
    }
    closeNatCard(Q, 'rallies', choice);
    party.writeMirrors(Q);
    Q.pl_nr_result = text;
    return choice;
  }

  // 11B: „Spisek narodowców”, a month before the coup, only with PPS in the cabinet and a police that trusts us at least moderately. The arrest
  // works only with a high trust: the coup is foiled and the right less agitated (−10), and it may come again when the right reaches 30 once
  // more. Otherwise the plotters are warned and strike; „Nie ryzykujemy aresztowań” lets them strike without a pretext for the right.
  const PLOT = Object.freeze({zln: -4, right: -10});
  const plotOf = S => { const N = natOf(S); return N && N.plot ? N.plot : null; };
  function plotDue(Q) {
    const S = Q.S, p = plotOf(S);
    return !!p && !p.arrest && Q.time >= p.warn_at && Q.time < p.strike_at && nationalClimate(S) && ppsMember(S) && policeLevel(S) !== 'low' &&
      !government.formationPending(Q);
  }
  const plotStatus = (Q, choice) => (plotDue(Q) && (choice === 'arrest' || choice === 'wait') ? OK : no(''));
  function plotView(Q) {
    Q.pl_np_intro = L('The police report that the squads of the national democrats and some officers are preparing a coup against the government for next month. The plotters count on the army not defending a government in which PPS sits.',
      'Policja donosi, że bojówki narodowców i część oficerów szykują na przyszły miesiąc zamach na rząd. Spiskowcy liczą na to, że wojsko nie stanie w obronie rządu, w którym zasiada PPS.');
    Q.pl_np_arrest_line = costLine(0) + L('If the police are loyal to us, the coup is foiled and the right grows less agitated (−10); if not, the plotters are warned and strike. Either way our relations with the national democrats worsen (−4).',
      'Jeśli policja jest nam wierna, zamach zostanie udaremniony, a wzburzenie prawicy spadnie (−10); jeśli nie, spiskowcy zostaną ostrzeżeni i uderzą. Tak czy inaczej stosunki z endecją się pogorszą (−4).');
    Q.pl_np_wait_line = costLine(0) + L('We give the right no grounds to accuse us of a provocation. The plotters strike next month, and then our organisations stand by the government.',
      'Nie dajemy prawicy pretekstu do oskarżeń o prowokację. Spiskowcy uderzą w przyszłym miesiącu, a wtedy nasze organizacje staną po stronie rządu.');
  }
  function plotChoose(Q, choice) {
    if (!plotStatus(Q, choice).available) throw new Error('plotChoose: ' + choice);
    const S = Q.S, N = natRecord(S), p = N.plot, cause = 'chapter_three:national_plot:' + choice;
    if (choice === 'wait') {
      p.arrest = 'declined';
      Q.pl_np_result = L('We make no arrests and wait. If the plotters strike, our organisations will stand by the government.',
        'Nie aresztujemy nikogo i czekamy. Jeśli spiskowcy uderzą, nasze organizacje staną po stronie rządu.');
    } else {
      react(Q, {relations: {zln: PLOT.zln}}, cause);
      if (policeLevel(S) === 'high') {
        p.arrest = 'success';
        rightMove(Q, PLOT.right, cause);
        N.foiled.push({n: p.n, t: Q.time});
        N.plot = null;
        Q.pl_np_result = L('The police arrest the leaders of the plot before they can strike. The coup is foiled and the right grows less agitated (−10), but the national democrats accuse us of a provocation (−4).',
          'Policja aresztuje przywódców spisku, zanim zdążą uderzyć. Zamach zostaje udaremniony, a wzburzenie prawicy spada (−10), ale endecja oskarża nas o prowokację (−4).');
      } else {
        p.arrest = 'failed';
        Q.pl_np_result = L('Someone in the police warns the plotters, and their leaders disappear before the officers come for them. The coup is coming, and the national democrats accuse us of a provocation (−4).',
          'Ktoś w policji ostrzega spiskowców i ich przywódcy znikają, zanim przychodzą po nich funkcjonariusze. Zamach nadchodzi, a endecja oskarża nas o prowokację (−4).');
      }
    }
    S.history.reasons.push({t: Q.time, kind: 'national_plot_answer', choice: choice, arrest: p.arrest});
    party.writeMirrors(Q);
    return p.arrest;
  }

  // 3A: the shares of the army that each side moves. The plotters move 0.30 of it, less when PPS itself dissolved their organisations (the Camp
  // of Great Poland ×0.85, the National Radical Camp ×0.9; the dissolution of the OWP by the camp in 1933 is the historical baseline and does
  // not count) and under the civilian control of the army (×0.85); the government 0.34, more with an army more loyal to the legal authorities
  // than in 1926. Calibrated on the hidden turnout of 1926: without our organisations the plotters win about one in three, with a strong strike
  // of the railway workers about one in eleven, with Akcja Socjalistyczna of 600 people about one in eight and with both almost never.
  const NAT_ARMY = Object.freeze({rebels: 0.30, government: 0.34, legal: 0.6, legal_base: 0.37, owp: 0.85, onr: 0.9, oversight: 0.85, min: 0.15, max: 0.65});
  const ourBan = rec => !!rec && rec.ours === true && rec.banned === true;
  function natShares(S) {
    const army = forceOf(S, ARMY), r = c3Record(S) || {};
    let rebels = NAT_ARMY.rebels;
    if (ourBan(r.owp)) rebels *= NAT_ARMY.owp;
    if (ourBan(r.onr)) rebels *= NAT_ARMY.onr;
    if (controlSteps(S).indexOf('oversight') >= 0) rebels *= NAT_ARMY.oversight;
    const legal = army ? army.loyalty_legal : NAT_ARMY.legal_base;
    const government = clip(NAT_ARMY.government + NAT_ARMY.legal * (legal - NAT_ARMY.legal_base), NAT_ARMY.min, NAT_ARMY.max);
    return {rebels: round(rebels, 6), government: round(government, 6)};
  }
  const natCoupOf = S => { const N = natOf(S); return N && N.coup ? N.coup : null; };
  const natCoupDue = Q => { const C = natCoupOf(Q.S); return !!C && !C.closed && lateChapter(Q.S); };
  const natAutomatic = S => { const C = natCoupOf(S); return C && C.stance ? C.stance === 'auto' : ppsMember(S); };
  // The parties of the attacked cabinet, PPS aside.
  function natCabinetParties(S) {
    const c = S.cabinet;
    if (!c) return [];
    const ids = [c.party].concat(c.partner_ids || [], c.supporter_ids || [], c.sanacja ? ['bbwr'] : []);
    return ids.filter((p, i) => p && p !== 'pps' && ids.indexOf(p) === i && S.actors.relations[p] !== undefined);
  }
  const NAT_EFFECTS = Object.freeze({
    win: {democracy: -15, violence: 10, militia: 0.3, defended_zln: -5},
    defeat: {right: -30, violence: 5, violence_long: 10, democracy: -2, democracy_long: -4, militia: 0.9, militia_long: 0.8},
    defend: {credibility: 3, decisive: 5, relation: 3},
    aside: {camp: -5, government: -3},
  });
  function natCoupView(Q) {
    const S = Q.S, C = natCoupOf(S);
    if (!C) return;
    const auto = natAutomatic(S), shares = natShares(S), free = militiaPeopleFree(S) > 0;
    Q.pl_ncp_auto = auto ? 1 : 0;
    Q.pl_ncp_intro = L('The squads of the national democrats and the units of the officers who joined them occupy offices and railway stations in several towns and march on Warsaw, demanding that the government step down; the government refuses. ',
      'Bojówki narodowców i oddziały oficerów, którzy do nich przystali, zajmują urzędy i dworce w kilku miastach i maszerują na Warszawę, żądając ustąpienia rządu; rząd odmawia. ') +
      (shares.government >= 1.25 * shares.rebels ? L('Most of the officers who leave their barracks stand by the government.', 'Większość oficerów, którzy wychodzą z koszar, staje po stronie rządu.') :
        L('The army is divided, and nobody knows who will prevail.', 'Wojsko jest podzielone i nie wiadomo, kto przeważy.')) +
      (auto ? ' ' + L('PPS sits in the cabinet, so all our organisations stand by it: the railway workers strike and hold back the trains with the troops of the plotters' +
        (free ? ', and the Milicja fights beside the army loyal to the government.' : '.'), 'PPS jest w rządzie, więc wszystkie nasze organizacje stają po jego stronie: kolejarze strajkują i zatrzymują pociągi z oddziałami zamachowców' +
        (free ? ', a Milicja walczy u boku wojska wiernego rządowi.' : '.')) : '');
    const camp = chapterThreeRegime(S) === 'camp';
    Q.pl_ncp_stance_text = L('It is not our cabinet, but a coup of the national democrats threatens us too. If we defend the government, our organisations may help the army loyal to it.',
      'To nie jest nasz rząd, ale zamach narodowców zagraża także nam. Jeśli bronimy rządu, nasze organizacje mogą wesprzeć wierne mu wojsko.');
    Q.pl_ncp_defend_line = costLine(0) + L('If the coup fails, our credibility grows (+3) and the parties of the government remember that we stood by them (+3); if the national democrats win, they will not forget it (−5).',
      'Jeśli zamach upadnie, wzrośnie nasza wiarygodność (+3), a partie rządu zapamiętają, że stanęliśmy przy nich (+3); jeśli wygrają narodowcy, tego nie zapomną (−5).');
    Q.pl_ncp_aside_line = costLine(0) + L('Our organisations stay at home. ', 'Nasze organizacje zostają w domu. ') + (camp ?
      (fourthChapter(Q.S) ? L('If the coup fails, the sanacja will not forget that we stood aside (−5).', 'Jeśli zamach upadnie, sanacja nie zapomni, że staliśmy z boku (−5).') :
        L('If the coup fails, the camp and Piłsudski will not forget that we stood aside (−5).', 'Jeśli zamach upadnie, sanacja i Piłsudski nie zapomną, że staliśmy z boku (−5).')) :
      L('If the coup fails, the parties of the government will not forget that we stood aside (−3).', 'Jeśli zamach upadnie, partie rządu nie zapomną, że staliśmy z boku (−3).'));
    const militia = militiaCall(S, 'defend_legal'), rail = railCall(S, 'defend_legal');
    Q.pl_ncp_orgs_text = (militia.available > 0 ? L('The Milicja has ' + militia.available + ' people at hand.', 'Milicja ma do dyspozycji ' + people(militia.available) + '.') :
      L('The Milicja has no free people.', 'Milicja nie ma wolnych ludzi.')) + ' ' +
      (rail.base >= 30 ? L('The railway workers are well organised and ready to strike.', 'Kolejarze są dobrze zorganizowani i gotowi do strajku.') :
        rail.base >= 15 ? L('Part of the railway workers will follow the call.', 'Część kolejarzy pójdzie za wezwaniem.') :
          L('Few railway workers will answer the call.', 'Niewielu kolejarzy odpowie na wezwanie.')) + ' ' +
      L('A strike of the railway workers holds back the trains with the troops of the plotters, and the Milicja fights beside the army loyal to the government. A declaration alone, without the railway workers or the Milicja, does not change the course of the fighting.',
        'Strajk kolejarzy zatrzymuje pociągi z oddziałami zamachowców, a Milicja walczy u boku wojska wiernego rządowi. Sama deklaracja, bez kolejarzy albo Milicji, nie zmienia przebiegu walk.');
    for (const c of COMMITMENTS) Q['pl_ncp_' + c + '_why'] = natCommitStatus(Q, c).reason;
    Q.pl_ncp_outcome = C.outcome === 'nationalists' ? L('The national democrats take power', 'Narodowcy przejmują władzę') :
      C.outcome === 'government' ? L('The coup of the national democrats fails', 'Zamach narodowców upada') : '';
    Q.pl_ncp_story = C.story || '';
    Q.pl_ncp_effects = C.effects_text || '';
  }
  function natStanceStatus(Q, stance) {
    const S = Q.S, C = natCoupOf(S);
    if (!natCoupDue(Q) || !C || C.stance || ['auto', 'defend', 'aside'].indexOf(stance) < 0) return no('');
    if ((stance === 'auto') !== ppsMember(S)) return no('');
    return OK;
  }
  function natCoupStance(Q, stance) {
    if (!natStanceStatus(Q, stance).available) throw new Error('natCoupStance: ' + stance);
    const S = Q.S, C = natCoupOf(S);
    C.stance = stance;
    S.history.actions.push({t: Q.time, action_id: 'national_coup.stance.' + stance, cost_t: 0});
    if (stance === 'auto') return natResolve(Q, militiaPeopleFree(S) > 0 ? 'both' : 'rail');
    if (stance === 'aside') return natResolve(Q, 'none');
    return C;
  }
  function natCommitStatus(Q, commitment) {
    const S = Q.S, C = natCoupOf(S);
    if (!C || C.stance !== 'defend' || C.resolution || COMMITMENTS.indexOf(commitment) < 0) return no('');
    if ((commitment === 'militia' || commitment === 'both') && militiaPeopleFree(S) <= 0) {
      return no(L('The Milicja has no free people: it is banned, empty or already assigned to another matter.', 'Milicja nie ma wolnych ludzi: jest objęta zakazem, pusta albo już przydzielona do innej sprawy.'));
    }
    return OK;
  }
  function natCoupCommit(Q, commitment) {
    const status = natCommitStatus(Q, commitment);
    if (!status.available) throw new Error('natCoupCommit: ' + commitment + (status.reason ? ': ' + status.reason : ''));
    Q.S.history.actions.push({t: Q.time, action_id: 'national_coup.commitment.' + commitment, cost_t: 0});
    return natResolve(Q, commitment);
  }
  // The one comparison of the forces (resolveCoup): no settlement, the stronger side wins after a long fight when neither prevails clearly.
  function natResolve(Q, commitment) {
    const S = Q.S, C = natCoupOf(S), t = Q.time, army = forceOf(S, ARMY);
    const side = C.stance === 'aside' ? 'neutral' : 'legal';
    const useRail = side === 'legal' && (commitment === 'rail' || commitment === 'both');
    const useMilitia = side === 'legal' && (commitment === 'militia' || commitment === 'both') && militiaPeopleFree(S) > 0;
    const militia = useMilitia ? militiaCall(S, 'defend_legal') : null, rail = useRail ? railCall(S, 'defend_legal') : null;
    if (useMilitia) rules.seedProfile(Q, 'militarism', 2, 'national_coup_militia');
    const turnout = {};
    for (const s of ['pils', 'legal']) turnout[s] = round(COUP_TURNOUT.low + COUP_TURNOUT.span * rules.roll(S, 'national_coup:' + C.n + ':' + s + ':turnout'), 6);
    const shares = natShares(S);
    const cfg = {strength: Math.max(0, army.base_strength_F - army.losses_F), readiness: readinessOf(army, t), command: army.command,
      loyalty: {pils: shares.rebels, legal: shares.government}, turnout: turnout, stance: side,
      militia_F: militia && militiaStrong(S) ? militia.force * rules.profileFactor(S, 'militarism') * workersGuard(S, militia, rail) : 0,
      rail_base: rail ? rail.base * workersGuard(S, militia, rail) : 0, rail_strong: !!rail && railStrong(S),
      settlement: false, offers: [], sejm_defence: 1, objective: {pils: true, legal: true}};
    C.commitment = commitment;
    C.shares = shares;
    C.cfg = cfg;
    C.organisations = {militia: militia, rail: rail};
    C.resolution = resolveCoup(cfg);
    C.contribution = contributionOf(C.resolution, resolveCoup(Object.assign({}, cfg, {no_pps: true})));
    C.outcome = C.resolution.outcome === 'pils_victory' ? 'nationalists' : 'government';
    C.regime = chapterThreeRegime(S);
    natApply(Q);
    return C;
  }
  // 5A with the user's note: a President of the right stays and gives the power to the national democrats; any other resigns, and the National
  // Assembly elects the candidate of the right (Bniński, or Dmowski when the national democrats hold a third of the Assembly).
  function natPresident(Q) {
    const head = presidentHolder(Q), c = openPresidentCandidates(Q);
    const rightId = id => id === DMOWSKI.id || id === PRESIDENT_CANDIDATES.right.id || PERSON_PARTY[id] === 'zln';
    if (head && head.holder_id && rightId(head.holder_id)) return {kept: true, name: head.holder_name};
    const right = c.right;
    Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: right.id, holder_name: right.name, status: 'incumbent', since: isoDay(Q.time)};
    Q.head_of_state_name = right.name;
    Q.polish_presidency.elections.push({id: 'president_national_coup', date: isoDay(Q.time), body: 'national_assembly', method: 'national_coup_v1', rounds: [],
      final_ballot: [], winner_id: right.id, winner_name: right.name, status: 'elected', pps_candidate: '', effects_applied: []});
    return {kept: false, previous: head ? head.holder_name : '', name: right.name, id: right.id};
  }
  // The cabinet of the victors governs until the end of the chapter and answers to no Sejm (government.cabinetFalls keeps it).
  const NAT_CABINET = Object.freeze({pm: 'national_coup', name: ['the National Government', 'Rząd Narodowy'], partners: ['zln', 'pschd']});
  function natApply(Q) {
    const S = Q.S, C = natCoupOf(S), res = C.resolution, t = Q.time, cause = 'chapter_three:national_coup:' + C.outcome;
    const defended = C.stance !== 'aside', out = [], sign = n => (n > 0 ? '+' : '−') + Math.abs(n);
    const story = [res.long ? L('The fighting lasted several weeks and cost over a thousand victims, soldiers and civilians alike.',
      'Walki trwały kilka tygodni i pochłonęły ponad tysiąc ofiar, zarówno wojskowych, jak i cywilnych.') :
      L('The fighting lasted several days and cost hundreds of victims, soldiers and civilians alike.',
        'Walki trwały kilka dni i pochłonęły setki ofiar, zarówno wojskowych, jak i cywilnych.')];
    const fought = !!(C.organisations.militia && C.organisations.militia.executing > 0);
    if (C.outcome === 'government') {
      const E = NAT_EFFECTS.defeat, r = c3Record(S);
      story.push(L('The units loyal to the government broke the plotters, and the government dissolved the organisations of the national democrats.',
        'Oddziały wierne rządowi rozbiły zamachowców, a rząd rozwiązał organizacje narodowców.'));
      rightMove(Q, E.right, cause);
      if (!r.owp) r.owp = {choice: 'national_coup', t: t, banned: true};
      C.dissolved = true;
      const violence = res.long ? E.violence_long : E.violence, democracy = res.long ? E.democracy_long : E.democracy;
      politics.violenceEffect(Q, cause + ':violence', violence, 'national_coup');
      react(Q, {democracy: democracy}, cause);
      out.push(L('the right grows much less agitated (−30)', 'wzburzenie prawicy wyraźnie spada (−30)'));
      out.push(L('democracy weakens (' + sign(democracy) + ')', 'demokracja słabnie (' + sign(democracy) + ')'));
      out.push(L('there is more violence in the country (+' + violence + ')', 'w kraju jest więcej przemocy (+' + violence + ')'));
      if (defended) {
        const credibility = C.contribution === 'decisive' ? NAT_EFFECTS.defend.decisive : NAT_EFFECTS.defend.credibility, relations = {};
        for (const p of natCabinetParties(S)) relations[p] = NAT_EFFECTS.defend.relation;
        react(Q, {relations: relations, credibility: credibility}, cause + ':defend');
        out.push(L('our credibility grows (+' + credibility + ')', 'nasza wiarygodność rośnie (+' + credibility + ')'));
        if (Object.keys(relations).length) out.push(L('the parties of the government are closer to us (+' + NAT_EFFECTS.defend.relation + ')', 'partie rządu są nam bliższe (+' + NAT_EFFECTS.defend.relation + ')'));
      } else if (C.regime === 'camp') {
        react(Q, {relation: NAT_EFFECTS.aside.camp, relations: {bbwr: NAT_EFFECTS.aside.camp}}, cause + ':aside');
        out.push(fourthChapter(Q.S) ? L('relations with the sanacja worsen (' + sign(NAT_EFFECTS.aside.camp) + ')', 'stosunki z sanacją się pogarszają (' + sign(NAT_EFFECTS.aside.camp) + ')') :
          L('relations with the camp and with Piłsudski worsen (' + sign(NAT_EFFECTS.aside.camp) + ')', 'stosunki z sanacją i z Piłsudskim się pogarszają (' + sign(NAT_EFFECTS.aside.camp) + ')'));
      } else {
        const relations = {};
        for (const p of natCabinetParties(S)) relations[p] = NAT_EFFECTS.aside.government;
        react(Q, {relations: relations}, cause + ':aside');
        if (Object.keys(relations).length) out.push(L('the parties of the government turn from us (' + sign(NAT_EFFECTS.aside.government) + ')', 'partie rządu odwracają się od nas (' + sign(NAT_EFFECTS.aside.government) + ')'));
      }
      if (fought && S.militia) {
        const before = S.militia.strength;
        S.militia.strength = Math.round(before * (res.long ? E.militia_long : E.militia));
        if (before > S.militia.strength) out.push(L('the Milicja lost ' + (before - S.militia.strength) + ' people', 'Milicja straciła ' + people(before - S.militia.strength)));
      }
    } else {
      const E = NAT_EFFECTS.win, head = natPresident(Q);
      story.push(head.kept ? L('President ' + head.name + ' did not step down and entrusted the power to the national democrats.', 'Prezydent ' + head.name + ' nie ustąpił i powierzył władzę narodowcom.') :
        L((head.previous ? 'President ' + head.previous + ' stepped down, and the' : 'The') + ' National Assembly, surrounded by the squads, elected ' + head.name + ' President.',
          (head.previous ? 'Prezydent ' + head.previous + ' ustąpił, a Zgromadzenie' : 'Zgromadzenie') + ' Narodowe, otoczone przez bojówki, wybrało prezydentem ' + personGen(head.id, head.name) + '.'));
      story.push(L('The national democrats form the cabinet with the Christian democrats and will govern without the Sejm until the end of the chapter; PPS is in opposition.',
        'Rząd tworzą narodowcy z chadecją i do końca rozdziału będą rządzić bez oglądania się na Sejm; PPS jest w opozycji.'));
      government.historicalCabinet(Q, {id: 'national', pm: NAT_CABINET.pm, pm_name: NAT_CABINET.name[0], pps_mode: 'opposition', supporters: [], basis: 'coup', end_reason: 'national_coup'});
      Object.assign(S.cabinet, {party: 'zln', partner_ids: NAT_CABINET.partners.slice(), imposed: 'national_coup', pm_name_pl: NAT_CABINET.name[1]});
      for (const key of Object.keys(S.cabinet.portfolios)) S.cabinet.portfolios[key] = 'zln';
      c3Record(S).right_since = t;
      react(Q, {democracy: E.democracy}, cause);
      politics.violenceEffect(Q, cause + ':violence', E.violence, 'national_coup');
      out.push(L('democracy weakens (' + sign(E.democracy) + ')', 'demokracja słabnie (' + sign(E.democracy) + ')'));
      out.push(L('there is more violence in the country (+' + E.violence + ')', 'w kraju jest więcej przemocy (+' + E.violence + ')'));
      if (S.militia && (S.militia.strength > 0 || !S.militia.banned)) {
        S.militia.strength = Math.round((S.militia.strength || 0) * softerKeep(S, E.militia));
        S.militia.banned = true;
        out.push(L('the Milicja is broken and banned', 'Milicja zostaje rozbita i zdelegalizowana'));
      }
      if (defended) {
        react(Q, {relations: {zln: E.defended_zln}}, cause + ':defend');
        out.push(L('the national democrats will not forget our defence of the government (' + sign(E.defended_zln) + ')', 'narodowcy nie zapomną nam obrony rządu (' + sign(E.defended_zln) + ')'));
      }
    }
    story.push(natOrganisationsSentence(C, res));
    C.story = story.join(' ');
    C.effects_text = L('What follows: ', 'Skutki: ') + out.join('; ') + '.';
    C.resolved_at = t;
    S.history.reasons.push({t: t, kind: 'national_coup_resolved', outcome: C.outcome, stance: C.stance, commitment: C.commitment, contribution: C.contribution, long: !!res.long});
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    return C;
  }
  function natOrganisationsSentence(C, res) {
    if (C.stance === 'aside') return L('PPS backed neither side.', 'PPS nie poparła żadnej ze stron.');
    if (C.contribution === 'decisive') return L('It was our organisations that tipped the balance in favour of the government.', 'To nasze organizacje przechyliły szalę na korzyść rządu.');
    const o = C.organisations, rail = !!o.rail && o.rail.base > 0, militia = !!o.militia && o.militia.executing > 0;
    if (!rail && !militia) return L('PPS backed the government only in words, without the railway workers and the Milicja.', 'PPS poparła rząd tylko słowami, bez kolejarzy i Milicji.');
    if (res.strike >= 0.10 || res.militia_F > 0) return L('Our organisations helped the government, but the army decided the outcome.', 'Nasze organizacje wsparły rząd, ale o wyniku przesądziło wojsko.');
    return L('Our organisations proved too weak to give the government real help.', 'Nasze organizacje okazały się zbyt słabe, żeby skutecznie wesprzeć rząd.');
  }
  function natCoupClose(Q) {
    const C = natCoupOf(Q.S);
    if (C) C.closed = true;
    return C;
  }

  // 13A: „Związek zawodowy policjantów”, a card of the Party deck in chapter III until a union is founded; after „Nie ruszamy tej sprawy” it rests a
  // year. With our Interior PPS allows the union (+10); otherwise our unions help to found it (+4 for 1 resource), also outside the cabinet (the
  // user's note of 20 XII 2026). History: on 12 XII 1918 the officers of the city militia of Warsaw founded the Trade Union of Militiamen, which
  // the Ministry of the Interior had dissolved in I 1919; the police authorities called it a union plague, and no union of the police came again
  // before 1981 (Majer 2021). The stance of PPS on such a union is TBD — historical research required; the card is alternate history.
  const POLICE_UNION = Object.freeze({allow: {police: 10, right: 3}, help: {police: 4, right: 1, cost: 1}, leave: {centrum: -2}, rest: 12});
  function policeUnionAvailable(Q) {
    const S = Q && Q.S, r = c3Record(S);
    if (!S || !lateOpen(S) || !r || government.formationPending(Q)) return false;
    const U = r.police_union;
    return !U || (!U.founded && Q.time >= (U.rest_until || 0));
  }
  function policeUnionStatus(Q, option) {
    if (!POLICE_UNION[option] || option === 'rest') return no(L('Unknown option.', 'Nieznana opcja.'));
    if (!policeUnionAvailable(Q)) return no(L('The card is closed.', 'Karta jest zamknięta.'));
    const S = Q.S;
    if (option === 'allow' && !ppsInterior(S)) return no(L('Only while PPS holds the Interior.', 'Tylko gdy PPS ma Sprawy Wewnętrzne.'));
    if (option === 'help' && ppsInterior(S)) return no(L('With the Interior in our hands we can simply allow it.', 'Mając Sprawy Wewnętrzne, możemy po prostu na to pozwolić.'));
    if (option === 'help' && S.party_orgs.cash + 1e-9 < POLICE_UNION.help.cost) return no(cashWhy(POLICE_UNION.help.cost));
    if (option !== 'leave' && !rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    return OK;
  }
  function policeUnionView(Q) {
    Q.pl_pu_allow_line = costLine(0) + L('The policemen may found their own trade union. The police clearly trust us more (+10), but the commanders protest and the right grows more agitated (+3).',
      'Policjanci mogą założyć własny związek zawodowy. Policja wyraźnie bardziej nam ufa (+10), ale komendanci protestują, a wzburzenie prawicy wzrasta (+3).');
    Q.pl_pu_help_line = costLine(1) + L('Our trade unions help the policemen to found their own union. The police trust us a little more (+4), and the right grows a little more agitated (+1).',
      'Nasze związki zawodowe pomagają policjantom założyć własny związek. Policja trochę bardziej nam ufa (+4), a wzburzenie prawicy nieco wzrasta (+1).');
    Q.pl_pu_leave_line = costLine(0) + L('The commanders of the police stay calm, and the Centre of PPS is pleased (−2). We come back to the matter in a year at the earliest.',
      'Komendanci policji są spokojni, a Centrum PPS jest zadowolone (−2). Wrócimy do tej sprawy najwcześniej za rok.');
    for (const o of ['allow', 'help', 'leave']) Q['pl_pu_' + o + '_why'] = policeUnionStatus(Q, o).reason;
  }
  function policeUnionChoose(Q, option) {
    const status = policeUnionStatus(Q, option);
    if (!status.available) throw new Error('policeUnionChoose: ' + option + (status.reason ? ': ' + status.reason : ''));
    const S = Q.S, r = c3Record(S), t = Q.time, cause = 'chapter_three:police_union:' + option + ':t' + t, e = POLICE_UNION[option];
    if (option === 'leave') {
      party.factionReaction(Q, 'centrum', {dissent: e.centrum}, {id: cause + ':centrum', kind: 'police_union', reverse: null});
      r.police_union = {founded: false, rest_until: t + POLICE_UNION.rest, answers: ((r.police_union || {}).answers || []).concat([{t: t, option: option}])};
      Q.pl_pu_result = L('We leave the matter for now. The commanders of the police stay calm, and the Centre of PPS is pleased (−2).',
        'Na razie zostawiamy tę sprawę. Komendanci policji są spokojni, a Centrum PPS jest zadowolone (−2).');
    } else {
      rules.commitMainAction(Q, 'party.police_union', {option: option});
      payCash(S, e.cost || 0);
      changePoliceTrust(Q, e.police, cause);
      rightMove(Q, e.right, cause);
      r.police_union = {founded: option, t: t, answers: ((r.police_union || {}).answers || []).concat([{t: t, option: option}])};
      Q.pl_pu_result = option === 'allow' ? L('The policemen found their own trade union. The police clearly trust us more (+10), but the commanders protest and the right grows more agitated (+3).',
        'Policjanci zakładają własny związek zawodowy. Policja wyraźnie bardziej nam ufa (+10), ale komendanci protestują, a wzburzenie prawicy wzrasta (+3).') :
        L('With the help of our unions the policemen found their own trade union. The police trust us a little more (+4), and the right grows a little more agitated (+1).',
          'Z pomocą naszych związków policjanci zakładają własny związek zawodowy. Policja trochę bardziej nam ufa (+4), a wzburzenie prawicy nieco wzrasta (+1).');
    }
    S.history.reasons.push({t: t, kind: 'police_union', option: option});
    party.writeMirrors(Q);
    return Q.pl_pu_result;
  }

  // ---- Z — 2.05 (stage 6 of chapter III, „Pieniądze z Moskwy”; the user's decisions of 20 XII 2026: 2A, 3B, 5, 6a A, the press card in the
  // user's design, 14A and 15A) ------------------------------------------------------------------------------------------------------------
  // Alternate history: PPS took no money from Moscow. From I 1932, while the contact with the KPP is open, our relations with the communists
  // are at least 40 and PPS does not condemn the Soviet model (14A), the KPP tips us off that Moscow would secretly give the party money for
  // cooperation with the communists: three offers, each larger, with a larger demand (3B). Each accepted payment may reach the press, with a
  // chance from its risk (6a A); the press card comes two to four months later. The values are game values (P).
  const MOSCOW = Object.freeze({from: rules.timeOf(1932, 1), kpp: 40, gap: 6, refuse_rest: 12, refuse: {centrum: -2, kpp: -3},
    offers: Object.freeze([
      {n: 1, cash: 2, centrum: 4, kpp: 5},
      {n: 2, cash: 3, centrum: 5, kpp: 5, credibility: -2},
      {n: 3, cash: 5, centrum: 6, kpp: 5, militia: 100},
    ]),
    // 6a A: the chance that the press finds out, by the level of the risk.
    leak: Object.freeze({small: 0.10, medium: 1 / 3, large: 2 / 3}), press_delay: [2, 4], press_credibility: -3});
  const MOSCOW_SCENES = Object.freeze({offer: 'polish_event_moscow_money', press: 'polish_event_moscow_press'});
  function moscowRecord(S) {
    const r = c3Record(S);
    if (!r) return null;
    if (!r.moscow) r.moscow = {accepted: [], refused: [], pending: null, leaks: [], training: null};
    return r.moscow;
  }
  const moscowOf = S => { const r = c3Record(S); return r && r.moscow ? r.moscow : null; };
  const moscowPaid = S => { const M = moscowOf(S); return !!M && M.accepted.length > 0; };
  const kppContactOpen = S => !!(S.actors.kpp_channel && S.actors.kpp_channel.contact_open);
  const ussrCondemned = S => ((S.actors.pps.strategy || {}).ussr_stance) === 'critical';
  // The next offer: the first not yet accepted, if the conditions hold (the third needs a Milicja that can take in the squads of the KPP).
  function moscowNext(S, t) {
    const r = c3Record(S), M = moscowOf(S) || {accepted: [], refused: []};
    if (!S.chapter || !lateOpen(S) || !r || t < MOSCOW.from) return null;
    if (!kppContactOpen(S) || S.actors.relations.kpp < MOSCOW.kpp || ussrCondemned(S)) return null;
    const offer = MOSCOW.offers[M.accepted.length];
    if (!offer || (offer.militia && !militiaAlive(S))) return null;
    const lastAccepted = M.accepted[M.accepted.length - 1], lastRefused = M.refused.filter(x => x.n === offer.n).slice(-1)[0];
    if (lastAccepted && t - lastAccepted.t < MOSCOW.gap) return null;
    if (lastRefused && t - lastRefused.t < MOSCOW.refuse_rest) return null;
    return offer;
  }
  // The risk that the press finds out (the user's decisions 5 and 6, without the cooperative and the dues): each earlier payment, a Milicja
  // expanded in the last half year, a cabinet of the right or a strong camp (their police watch us), and our fighters trained in the USSR.
  function moscowRiskPoints(S, t, extra) {
    const M = moscowOf(S) || {accepted: [], training: null};
    const expanded = (S.history.actions || []).some(a => a.action_id === 'militia.expand' && a.time >= t - 6);
    const regime = chapterThreeRegime(S);
    return M.accepted.length + (expanded ? 1 : 0) + (regime === 'right' || (regime === 'camp' && campStrong(S)) ? 1 : 0) + (M.training && M.training.sent ? 1 : 0) + (extra || 0);
  }
  const moscowRiskLevel = points => (points <= 0 ? 'small' : points <= 2 ? 'medium' : 'large');
  const moscowRiskLine = level => L('The risk that the press finds out is ' + level + '.',
    'Ryzyko, że prasa się o tym dowie, jest ' + ({small: 'małe', medium: 'średnie', large: 'duże'})[level] + '.');
  // One roll for each payment: if the press finds out, its card comes two to four months later.
  function moscowLeak(Q, source, points) {
    const S = Q.S, M = moscowRecord(S), level = moscowRiskLevel(points), t = Q.time;
    const leaked = rules.roll(S, 'moscow_leak:' + source) < MOSCOW.leak[level];
    const entry = {source: source, t: t, level: level, leaked: leaked, due_at: null, answer: null};
    if (leaked) entry.due_at = t + MOSCOW.press_delay[0] + Math.floor(rules.roll(S, 'moscow_leak_delay:' + source) * (MOSCOW.press_delay[1] - MOSCOW.press_delay[0] + 1));
    M.leaks.push(entry);
    S.history.reasons.push({t: t, kind: 'moscow_leak_roll', source: source, level: level, leaked: leaked});
    return entry;
  }
  // The month: the next offer is scheduled for the next month, the press card when its month comes.
  function moscowSettle(Q, t) {
    const S = Q.S, r = c3Record(S);
    if (!r || !lateChapter(S)) return null;
    const next = t + 1, M = moscowOf(S);
    if (M && M.pending && !moscowNext(S, next)) M.pending = null;
    const offer = moscowNext(S, next);
    if (offer && !(M && M.pending)) {
      const R = moscowRecord(S);
      R.pending = {n: offer.n, from: next, key: 'offer:' + offer.n + ':' + (R.accepted.length + R.refused.length + 1)};
      S.politics.due = S.politics.due || {};
      S.politics.due[MOSCOW_SCENES.offer] = R.pending.key;
    }
    const press = M && M.leaks.filter(x => x.leaked && !x.answer && x.due_at <= next)[0];
    if (press && !press.key) {
      press.key = 'press:' + press.source;
      S.politics.due = S.politics.due || {};
      S.politics.due[MOSCOW_SCENES.press] = press.key;
    }
    return M;
  }
  function moscowOfferDue(Q) {
    const S = Q.S, M = moscowOf(S);
    return !!M && !!M.pending && Q.time >= M.pending.from && !!moscowNext(S, Q.time) && !government.formationPending(Q) &&
      !!S.politics.due && S.politics.due[MOSCOW_SCENES.offer] === M.pending.key;
  }
  const moscowOfferStatus = (Q, choice) => (moscowOfferDue(Q) && (choice === 'accept' || choice === 'refuse') ? OK : no(''));
  function moscowOfferView(Q) {
    const S = Q.S, M = moscowOf(S), offer = M && M.pending ? MOSCOW.offers[M.pending.n - 1] : MOSCOW.offers[0];
    Q.pl_mo_n = offer.n;
    Q.pl_mo_intro = [
      L('We get a tip from the KPP that Moscow is willing to give us secretly large sums of money in exchange for cooperation with the communists at rallies and in the party press.',
        'Dostajemy cynk z KPP, że Moskwa jest chętna przekazać nam potajemnie pokaźne sumy pieniędzy w zamian za współpracę z komunistami na wiecach oraz w mediach partyjnych.'),
      L('We get another tip from the KPP: Moscow will secretly give us even more money if „Robotnik” stops criticising the Soviet Union.',
        'Dostajemy kolejny cynk z KPP: Moskwa przekaże nam potajemnie jeszcze więcej pieniędzy, jeśli „Robotnik” przestanie krytykować Związek Radziecki.'),
      L('The KPP tips us off that Moscow will secretly give us the largest sum so far if our Milicja forms joint squads with the fighters of the KPP.',
        'KPP daje nam cynk, że Moskwa przekaże nam potajemnie największą dotąd sumę, jeśli nasza Milicja utworzy wspólne oddziały z bojówkami KPP.'),
    ][offer.n - 1];
    const level = moscowRiskLevel(moscowRiskPoints(S, Q.time));
    Q.pl_mo_accept_line = costLine(0) + [
      L('We get 2 resources and organise joint rallies against unemployment; our relations with the KPP improve (+5), and the Centre of PPS protests (+4). ',
        'Dostajemy 2 jednostki i organizujemy wspólne wiece przeciwko bezrobociu; nasze stosunki z KPP się poprawiają (+5), a Centrum PPS protestuje (+4). '),
      L('We get 3 resources, and „Robotnik” stops criticising the Soviet Union; our relations with the KPP improve (+5), the Centre of PPS protests (+5), and our credibility falls a little (−2). ',
        'Dostajemy 3 jednostki, a „Robotnik” przestaje krytykować Związek Radziecki; nasze stosunki z KPP się poprawiają (+5), Centrum PPS protestuje (+5), a nasza wiarygodność nieco spada (−2). '),
      L('We get 5 resources, and 100 fighters of the KPP join the Milicja; our relations with the KPP improve (+5), and the Centre of PPS protests (+6). ',
        'Dostajemy 5 jednostek, a do Milicji dołącza 100 członków oddziałów KPP; nasze stosunki z KPP się poprawiają (+5), a Centrum PPS protestuje (+6). '),
    ][offer.n - 1] + moscowRiskLine(level);
    Q.pl_mo_refuse_line = costLine(0) + L('The Centre is pleased (−2), and our relations with the KPP worsen (−3).', 'Niezadowolenie Centrum spada (−2), a nasze stosunki z KPP się pogarszają (−3).');
  }
  function moscowOfferChoose(Q, choice) {
    if (!moscowOfferStatus(Q, choice).available) throw new Error('moscowOfferChoose: ' + choice);
    const S = Q.S, M = moscowRecord(S), offer = MOSCOW.offers[M.pending.n - 1], t = Q.time, cause = 'chapter_three:moscow:' + offer.n + ':' + choice;
    if (choice === 'refuse') {
      M.refused.push({n: offer.n, t: t});
      party.factionReaction(Q, 'centrum', {dissent: MOSCOW.refuse.centrum}, {id: cause + ':centrum', kind: 'moscow', reverse: null});
      government.changeRelation(Q, 'kpp', MOSCOW.refuse.kpp, cause);
      Q.pl_mo_result = L('We refuse the money from Moscow. The Centre of the party is pleased, and the communists are offended.',
        'Odmawiamy przyjęcia pieniędzy z Moskwy. Centrum partii jest zadowolone, a komuniści się obrażają.');
    } else {
      const points = moscowRiskPoints(S, t);
      S.party_orgs.cash += offer.cash;
      party.factionReaction(Q, 'centrum', {dissent: offer.centrum}, {id: cause + ':centrum', kind: 'moscow', reverse: null});
      government.changeRelation(Q, 'kpp', offer.kpp, cause);
      if (offer.credibility) government.changeCredibility(Q, cause, offer.credibility, 'moscow');
      if (offer.militia && S.militia) S.militia.strength += offer.militia;
      M.accepted.push({n: offer.n, t: t});
      moscowLeak(Q, 'offer' + offer.n, points);
      Q.pl_mo_result = [
        L('The money from Moscow reaches the party cash secretly, and our activists hold joint rallies against unemployment with the communists. The Centre of PPS protests.',
          'Pieniądze z Moskwy potajemnie trafiają do kasy partii, a nasi działacze organizują z komunistami wspólne wiece przeciwko bezrobociu. Centrum PPS protestuje.'),
        L('The money reaches the party cash, and „Robotnik” stops criticising the Soviet Union. The Centre of PPS protests, and some readers wonder why.',
          'Pieniądze trafiają do kasy partii, a „Robotnik” przestaje krytykować Związek Radziecki. Centrum PPS protestuje, a część czytelników zastanawia się, dlaczego.'),
        L('The money reaches the party cash, and 100 fighters of the KPP join our Milicja in joint squads. The Centre of PPS protests.',
          'Pieniądze trafiają do kasy partii, a do naszej Milicji dołącza 100 członków oddziałów KPP, którzy walczą razem z naszymi ludźmi. Centrum PPS protestuje.'),
      ][offer.n - 1];
    }
    S.history.reasons.push({t: t, kind: 'moscow_offer', n: offer.n, choice: choice});
    M.pending = null;
    party.writeMirrors(Q);
    return choice;
  }
  // The press card (the user's design of 20 XII 2026): with PPS in the cabinet the police always cover the traces; otherwise, or by choice,
  // PPS accuses the reactionary press of lies, which always costs a little credibility.
  const pressOf = S => { const M = moscowOf(S); return M ? M.leaks.filter(x => x.leaked && !x.answer && x.key)[0] || null : null; };
  function moscowPressDue(Q) {
    const S = Q.S, p = pressOf(S);
    return !!p && lateOpen(S) && Q.time >= p.due_at && !government.formationPending(Q) &&
      !!S.politics.due && S.politics.due[MOSCOW_SCENES.press] === p.key;
  }
  function moscowPressStatus(Q, choice) {
    if (!moscowPressDue(Q)) return no('');
    if (choice === 'police') return ppsMember(Q.S) ? OK : no(L('Only while PPS sits in the cabinet.', 'Tylko gdy PPS jest w rządzie.'));
    return choice === 'deny' ? OK : no('');
  }
  function moscowPressView(Q) {
    Q.pl_mp_gov = ppsMember(Q.S) ? 1 : 0;
    Q.pl_mp_intro = L('The press writes that PPS has money from unclear sources and asks where the party got it in a time of crisis.',
      'Prasa pisze, że PPS ma pieniądze z niejasnych źródeł, i pyta, skąd partia wzięła je w czasach kryzysu.');
    Q.pl_mp_police_line = costLine(0) + L('The police secure the documents, and the matter dies down.', 'Policja zabezpiecza dokumenty i sprawa cichnie.');
    Q.pl_mp_deny_line = costLine(0) + L('Not everyone believes us, and our credibility falls a little (−3).', 'Nie wszyscy nam wierzą, a nasza wiarygodność nieco spada (−3).');
  }
  function moscowPressChoose(Q, choice) {
    if (!moscowPressStatus(Q, choice).available) throw new Error('moscowPressChoose: ' + choice);
    const S = Q.S, p = pressOf(S), cause = 'chapter_three:moscow_press:' + p.source;
    p.answer = choice;
    p.answered_at = Q.time;
    if (choice === 'deny') government.changeCredibility(Q, cause, MOSCOW.press_credibility, 'moscow_press');
    // Z — 2.07 (M4A): the socialists of Europe hear that the press found out about the money from Moscow.
    lsiCommunist(Q, LSI.moscow_press, cause);
    Q.pl_mp_result = choice === 'police' ?
      L('The police quietly secure the documents, and without evidence the press drops the matter.', 'Policja po cichu zabezpiecza dokumenty, a bez dowodów prasa porzuca sprawę.') :
      L('PPS accuses the reactionary press of lies. The matter dies down, but not everyone believes us, and our credibility falls a little.',
        'PPS zarzuca kłamstwa reakcyjnej prasie. Sprawa cichnie, ale nie wszyscy nam wierzą, a nasza wiarygodność nieco spada.');
    S.history.reasons.push({t: Q.time, kind: 'moscow_press', source: p.source, choice: choice});
    party.writeMirrors(Q);
    return choice;
  }

  // 15A: „Szkolenie Milicji w ZSRR”, a card of the Party deck once in the chapter after we took money from Moscow, while we have a
  // Milicja; after „Nie wysyłamy” it comes back in a year. The trained Milicja fights half as well again in every clash (MILITIA_TRAINED), and
  // the training is one more thing the press may find out (polish_party.js, militiaForce).
  const TRAINING = Object.freeze({centrum: 4, rest: 12});
  function trainingAvailable(Q) {
    const S = Q && Q.S, r = c3Record(S), M = moscowOf(S);
    if (!S || !lateOpen(S) || !r || government.formationPending(Q)) return false;
    if (!M || !M.accepted.length || !militiaAlive(S)) return false;
    return !M.training || (!M.training.sent && Q.time >= (M.training.rest_until || 0));
  }
  function trainingStatus(Q, option) {
    if (!trainingAvailable(Q)) return no(L('The card is closed.', 'Karta jest zamknięta.'));
    if (option === 'send') return rules.mainActionAvailable(Q) ? OK : no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    return option === 'stay' ? OK : no(L('Unknown option.', 'Nieznana opcja.'));
  }
  function trainingView(Q) {
    const level = moscowRiskLevel(moscowRiskPoints(Q.S, Q.time, 1));
    Q.pl_tr_send_line = costLine(0) + L('Moscow pays for it. The Milicja will fight more effectively in every clash; the Centre of PPS protests (+4). ',
      'Płaci Moskwa. Milicja będzie walczyć skuteczniej w każdym starciu; Centrum PPS protestuje (+4). ') + moscowRiskLine(level);
    Q.pl_tr_stay_line = costLine(0) + L('Nothing changes. We may come back to it in a year.', 'Nic się nie zmienia. Możemy wrócić do tego za rok.');
    Q.pl_tr_send_why = trainingStatus(Q, 'send').reason;
  }
  function trainingChoose(Q, option) {
    const status = trainingStatus(Q, option);
    if (!status.available) throw new Error('trainingChoose: ' + option + (status.reason ? ': ' + status.reason : ''));
    const S = Q.S, M = moscowRecord(S), t = Q.time, cause = 'chapter_three:militia_training:' + option + ':t' + t;
    if (option === 'stay') {
      M.training = {sent: false, rest_until: t + TRAINING.rest};
      Q.pl_tr_result = L('We send nobody. We may come back to it in a year.', 'Nikogo nie wysyłamy. Możemy wrócić do tego za rok.');
    } else {
      const points = moscowRiskPoints(S, t, 1);
      rules.commitMainAction(Q, 'party.militia_training', {});
      party.factionReaction(Q, 'centrum', {dissent: TRAINING.centrum}, {id: cause + ':centrum', kind: 'moscow', reverse: null});
      rules.seedProfile(Q, 'militarism', 2, 'militia_training');
      S.militia.trained = {t: t, chapter: rules.chapterNumber(S)};
      M.training = {sent: true, t: t};
      moscowLeak(Q, 'training', points);
      Q.pl_tr_result = L('A group of our fighters leaves secretly for the Soviet Union, where they learn to fight and to command. The Milicja will fight more effectively; the Centre of PPS protests.',
        'Grupa ludzi z naszej Milicji wyjeżdża potajemnie do Związku Radzieckiego, gdzie uczy się walki i dowodzenia. Milicja będzie walczyć skuteczniej; Centrum PPS protestuje.');
    }
    S.history.reasons.push({t: t, kind: 'militia_training', option: option});
    party.writeMirrors(Q);
    return Q.pl_tr_result;
  }


  // ---- Z — 2.06 (stage 6 of chapter III, „Rewolucja z komunistami”; the user's decisions of 20 XII 2026: 1A, 2A, 3A, 4A, 5B, 6B, 7A, 8B, 10,
  // 13B, W1, W2A, W4A, W5A, F1A, F2A, R A, M B, N4A) ---------------------------------------------------------------------------------------
  // Alternate history: no revolution took place in Poland in 1934–1935. When the police of a cabinet of the camp or of the right break up our
  // strike, from I 1934 and once in the chapter, the communists propose to turn it into a revolution, if PPS stays outside the cabinet, has
  // very good relations with them, a strong Milicja, a strong union of the railway workers or of industry, a working radicalism and does not
  // condemn the Soviet model. Unless the revolution is crushed in its first days, a civil war of three to nine months follows, led by the
  // Tymczasowy Rząd Ludowy (the name echoes the Lublin government of November 1918). All values are game values (PL-CARDS-2.06).
  const REV = Object.freeze({from: rules.timeOf(1934, 1), kpp: 70, industry: Object.freeze({reach: 60, readiness: 40}),
    stay: Object.freeze({kpp: -10, lewica: 5}),
    // W2A: the share of revolutions crushed in their first days.
    crush: Object.freeze({base: 1 / 3, moscow: 1 / 6, trained: 0.03, unions: 0.03, min: 0.10}),
    // The chance of a good month of the war; with the moves of the front calibrated so that a revolution wins about one time in eight
    // without Moscow and one in three with it (4A, measured in PL-CARDS-2.06).
    g: Object.freeze({base: 0.14, moscow: 0.19, trained: 0.04, unions: 0.03, unemployment: 0.03, democracy: 0.03, min: 0.05, max: 0.90,
      more_help: 0.06, refusal: -0.05}),
    // 3A: part of the army goes over to us when unemployment is above 20% and when attachment to democracy is below 40.
    defection: Object.freeze({unemployment: 20, democracy: 40}),
    even_move: 0.35, min_months: 3, max_months: 9, talks: 0.5,
    defeat: Object.freeze({members: 2 / 3, members_harsh: 1 / 2, members_mild: 3 / 4, unions: 20, democracy: -10, right: 10, press: 20}),
    truce: Object.freeze({militia: 0.5}),
    // Z — 2.08 (R3 and the user's note on Moscow of 21 XII 2026): the czyn rewolucyjny without the communists, alone or with the ludowcy,
    // who join by themselves from a relation of 60 (R1A); the crush of the first days and the chance of a good month are calibrated so that
    // it wins about one time in ten alone and one in eight with the ludowcy, and about one in four with the help of Moscow; its front moves
    // more slowly, so a truce comes about one time in six alone and one in five with the ludowcy (PL-CARDS-2.08).
    free: Object.freeze({ludowcy: 60, crush: Object.freeze({alone: 1 / 3, ludowcy: 0.28}), g: Object.freeze({alone: 0.09, ludowcy: 0.125}), moscow: 0.24,
      even_move: 0.23}),
    // D3A: a czyn against a cabinet that is neither of the sanacja nor of the right.
    democratic: Object.freeze({democracy: -5, lsi: -10}),
    // W2A: the squads of the KPP join the fight on the path without the communists.
    kpp_join: Object.freeze({g: 0.04, peasants: -0.02, kpp: 5, psl: -5, influence: 1, refuse_kpp: -5}),
    // W3A: the help of Moscow asked for in the third month; its condition is the squads of the KPP.
    ask: Object.freeze({influence: 1, psl: 3}),
    // M5, P2: the volunteers from Europe by the relations with the International (below 60 a small group, 60–84 a large one, from 85 a very
    // large one); with the help of Moscow they weaken the communists a little and the help a little.
    volunteers: Object.freeze({large: 60, very_large: 85, g: Object.freeze({small: 0.01, large: 0.02, very_large: 0.03}), influence: -0.5, help: -0.01,
      psl: -3, refuse_lsi: -3}),
    // U4A, P5A: after a win with a people's republic or with parliamentary democracy the chapter goes on with an election within 90 days.
    win: Object.freeze({democracy: 5, premier: 'czapinski', premier_name: 'Kazimierz Czapiński'}),
    // P6A: the people of the sanacja after a win over its cabinet; P7A: the ludowcy after a defeat.
    trial: Object.freeze({lewica: -3, bbwr: 0.5}), amnesty: Object.freeze({centrum: -3, democracy: 3}), ludowcy_defeat: 1 / 3});
  const REV_SCENES = Object.freeze({offer: 'polish_event_revolution', war: 'polish_event_civil_war', end: 'polish_event_civil_war_end',
    vision: 'polish_event_war_vision', factories: 'polish_event_war_factories', terror: 'polish_event_war_terror', moscow: 'polish_event_war_moscow',
    amnesty: 'polish_event_war_amnesty', hunger: 'polish_event_war_hunger', kpp_join: 'polish_event_war_kpp_join', ask_moscow: 'polish_event_war_ask_moscow',
    volunteers: 'polish_event_war_volunteers', sanacja_people: 'polish_event_sanacja_people'});
  const WAR_SCENE_IDS = Object.freeze(Object.keys(REV_SCENES).map(k => REV_SCENES[k]));
  // W1: the events of the war by the month of its card, one or two a month, each once.
  // Z — 2.08 (P3A): the volunteers come in the second month on both paths; without the communists the order is the vision, the communists
  // and the volunteers, Moscow and the factories, the terror and the amnesty, and hunger.
  const WAR_EVENTS = Object.freeze({1: ['vision'], 2: ['factories', 'terror', 'volunteers'], 3: ['moscow', 'amnesty'], 4: ['hunger']});
  const WAR_EVENTS_FREE = Object.freeze({1: ['vision'], 2: ['kpp_join', 'volunteers'], 3: ['ask_moscow', 'factories'], 4: ['terror', 'amnesty'], 5: ['hunger']});
  const warEventsOf = W => (W.kpp_path ? WAR_EVENTS : WAR_EVENTS_FREE);
  // The choices of the events: the change of the chance of a good month (g), the weight of the communists after a win (influence, 7A), the
  // sentences after a defeat, and the relations and factions they move.
  const WAR_CARDS = Object.freeze({
    vision: {councils: {g: -0.03, influence: 1, relations: {kpp: 5}}, people: {g: 0.03, influence: -1, relations: {kpp: -5, psl_wyzwolenie: 5}},
      // Z — 2.08 (W1B, P4A): the path without the communists has three answers.
      soviet: {g: -0.03, influence: 1, relations: {kpp: 5, psl_wyzwolenie: -5}, lsi: -10},
      democracy: {g: 0.03, lsi: 5, factions: {lewica: 3}},
      // The people's republic on the path without the communists does not anger them (P4A).
      people_free: {g: 0.03, relations: {psl_wyzwolenie: 5}}},
    kpp_join: {accept: {g: 0.04, influence: 1, relations: {kpp: 5, psl_wyzwolenie: -5}, kpp_join: true}, refuse: {relations: {kpp: -5}}},
    ask_moscow: {ask: {influence: 1, help: true, kpp_join: true}, alone: {relations: {psl_wyzwolenie: 3}}},
    volunteers: {accept: {relations: {psl_wyzwolenie: -3}, volunteers: true}, refuse: {lsi: -3}},
    factories: {takeover: {g: 0.03, relations: {psl_wyzwolenie: -3}}, control: {g: 0.01, factions: {lewica: 3}}},
    terror: {courts: {g: 0.03, sentences: 'harsh'}, prison: {g: 0.01}, ban: {g: -0.02, sentences: 'mild'}},
    moscow: {accept: {influence: 2, help: true}, refuse: {relations: {kpp: -10}}},
    amnesty: {counter: {g: 0.03}, threat: {g: 0.01}, silence: {g: -0.03}},
    hunger: {requisition: {g: 0.02, relations: {psl_wyzwolenie: -5}}, rations: {cost: 1}, moscow: {g: 0.02, influence: 1}},
  });
  // W1: the cards of the Party deck that stay during the war; the decks of the Government and of the Parliament are closed.
  const WAR_PARTY_CARDS = Object.freeze(['polish_party_dues', 'polish_party_unity', 'polish_party_union_investments', 'polish_party_militia_training']);
  // F1A: the three states of the front (M B: without places).
  const FRONT = Object.freeze({
    even: ['A balanced fight goes on', 'Toczy się wyrównana walka'],
    advantage: ['We are gaining the upper hand', 'Zyskujemy przewagę'],
    collapse: ['Our front has collapsed', 'Nasz front się załamał'],
  });
  const FRONT_SCENE = Object.freeze({
    even: ['The government’s army holds the barracks and the railway stations, and our fighters defend the factories and the workers’ districts.',
      'Wojsko rządu trzyma koszary i dworce, a żołnierze Gwardii Ludowej bronią fabryk i dzielnic robotniczych.'],
    advantage: ['Whole units of the army refuse to fight us, and the Gwardia Ludowa drives the government’s troops out of our districts.',
      'Całe oddziały wojska odmawiają walki z nami, a Gwardia Ludowa wypiera wojska rządu z naszych okręgów.'],
    collapse: ['The government’s army breaks into our districts, and many of our fighters lay down their arms.',
      'Wojsko rządu wdziera się do naszych okręgów, a wielu naszych żołnierzy składa broń.'],
  });
  const frontWords = state => L(FRONT[state][0], FRONT[state][1]);
  const revOf = S => { const r = c3Record(S); return r && r.revolution ? r.revolution : null; };
  const warActive = S => { const W = revOf(S); return !!W && W.status === 'war'; };
  // 6B: after a defeat our leaders stay in prison until the end of the chapter, and PPS can enter no cabinet.
  const leadersJailed = S => { const W = revOf(S); return !!W && W.outcome === 'defeat' && lateChapter(S); };
  const ppsBarred = S => warActive(S) || leadersJailed(S);
  const barredWhy = S => (warActive(S) ? L('PPS is fighting a civil war against the government.', 'PPS toczy wojnę domową z rządem.') :
    L('Our leaders are in prison.', 'Nasi przywódcy siedzą w więzieniu.'));
  const industryStrong = S => !!S.unions && !!S.unions.industry && S.unions.industry.reach >= REV.industry.reach && S.unions.industry.readiness >= REV.industry.readiness;
  const revUnionsStrong = S => railStrong(S) || industryStrong(S);
  const bothUnions = S => railStrong(S) && industryStrong(S);
  const authoritarian = S => { const g = chapterThreeRegime(S); return g === 'camp' || g === 'right'; };
  // Z — 2.08 (N1B with the user's note, N2B, N3A, R2A, D1A, D2A of 26 XII 2026): the card „Robotnicy chcą chwycić za broń” comes in the
  // month after we call a strike, once a strike, while it lasts or after the police broke it up, from I 1934, when PPS is not in the cabinet
  // (whoever governs), has a strong Milicja and a strong union of the railway workers or of industry, and radicalism or militarism works. Its
  // option with the communists needs the relations with the KPP of 2.06 and a party that does not condemn the Soviet model (7A, 13B).
  function revolutionReady(Q, t) {
    const S = Q.S, r = c3Record(S);
    if (!S.chapter || !lateOpen(S) || !r || t < REV.from) return false;
    if (r.revolution && r.revolution.status !== 'refused') return false;
    if (!S.cabinet || S.cabinet.status !== 'active' || ppsMember(S) || chapterThreeRegime(S) === 'pps') return false;
    if (!militiaAlive(S) || !militiaStrong(S) || !revUnionsStrong(S)) return false;
    return rules.profileActive(S, 'radicalism') || rules.profileActive(S, 'militarism');
  }
  const kppReady = S => S.actors.relations.kpp >= REV.kpp && !ussrCondemned(S);
  // Z — 2.09 (L4, F6A): with the Stronnictwo Ludowe the ludowcy join with relations of 70 or more; after „Wyzwolenie” joined PPS the countryside
  // follows our peasants always.
  const ludowcyJoin = S => wyzwolenieJoined(S) || (S.actors.relations.psl_wyzwolenie || 0) >= (slFormed(S) ? SL_JOIN : REV.free.ludowcy);
  // Which ludowcy fight with us: the Stronnictwo Ludowe, our own peasants or PSL „Wyzwolenie”.
  const ludowcyKind = S => (wyzwolenieJoined(S) ? 'ours' : slFormed(S) ? 'sl' : 'wyzwolenie');
  const LUDOWCY_SIDE = Object.freeze({wyzwolenie: ['The ludowcy of PSL Wyzwolenie stand by our side. ', 'Ludowcy z PSL „Wyzwolenie” stają po naszej stronie. '],
    sl: ['The ludowcy of the People’s Party stand by our side. ', 'Ludowcy ze Stronnictwa Ludowego stają po naszej stronie. '],
    ours: ['The peasants of our party bring the countryside to our side. ', 'Chłopi z naszej partii przyprowadzają na naszą stronę wieś. ']});
  // D1A: a strike of ours called in the month that ends, still going on or broken up by the police, not yet offered (an agreement ends it).
  const LIVE_STRIKE = Object.freeze(['prepared', 'negotiating', 'active', 'settlement_pending']);
  function calledStrike(S, t) {
    const r = c3Record(S), seen = (r && r.rev_seen) || [];
    return unions.records(S).filter(rec => rec.started_at === t && seen.indexOf(rec.id) < 0 &&
      (LIVE_STRIKE.indexOf(rec.status) >= 0 || (rec.status === 'ended' && !!rec.repression && rec.outcome !== 'agreement')))[0] || null;
  }
  function revolutionOfferDue(Q) {
    const S = Q.S, r = c3Record(S);
    return !!r && !!r.rev_pending && Q.time === r.rev_pending.from && revolutionReady(Q, Q.time) && !government.formationPending(Q) &&
      !!S.politics.due && S.politics.due[REV_SCENES.offer] === r.rev_pending.key;
  }
  function revolutionOfferStatus(Q, choice) {
    if (!revolutionOfferDue(Q) || ['kpp', 'alone', 'stay'].indexOf(choice) < 0) return no('');
    if (choice === 'kpp' && !kppReady(Q.S)) {
      return no(ussrCondemned(Q.S) ? L('PPS condemns the Soviet model, so the communists will not fight beside us.', 'PPS potępia model sowiecki, więc komuniści nie pójdą z nami.') :
        L('Our relations with the KPP are too weak for it.', 'Nasze stosunki z KPP są na to za słabe.'));
    }
    return OK;
  }
  const SLOGAN = () => L('Now or never, long live People’s Poland! ', 'Teraz albo nigdy, niech żyje Polska Ludowa! ');
  const democraticTarget = S => { const g = chapterThreeRegime(S); return g !== 'camp' && g !== 'right'; };
  function revolutionOfferView(Q) {
    const S = Q.S, rec = (unions.records(S).find(x => x.id === c3Record(S).rev_pending.strike_id) || null), broken = !!rec && !!rec.repression;
    const regime = chapterThreeRegime(S);
    const against = regime === 'camp' ? L('the government of the sanacja', 'rząd sanacji') : regime === 'right' ? L('the government of the right', 'rząd prawicy') : L('the government', 'rząd');
    // Z — 2.11 (the user's answer on Lwów): in the spring of 1936 the card begins with the bloody fighting in Lwów.
    Q.pl_rv_intro = (lwowFresh(S, Q.time) ? L('In Lwów the police fired at the workers walking behind the coffin of an unemployed man. ',
      'We Lwowie policja strzelała do robotników idących za trumną bezrobotnego. ') : '') +
      (broken ? L('The police have broken up our strike, and the workers are angry. ', 'Policja rozbiła nasz strajk, a robotnicy są wzburzeni. ') :
      L('Our strike goes on, and the workers are in the streets. ', 'Nasz strajk trwa, a robotnicy są na ulicach. ')) +
      L('Many of them say that wages are not enough and that the time has come to overthrow ' + against + '; the Milicja is ready to fight.',
        'Wielu z nich mówi, że płace to za mało i że czas obalić ' + against + '; Milicja jest gotowa do walki.') +
      (kppReady(S) ? ' ' + L('The communists call for a czyn rewolucyjny and want to fight beside us.', 'Komuniści wzywają do czynu rewolucyjnego i chcą walczyć razem z nami.') : '') +
      (democraticTarget(S) ? ' ' + L('This government rests on a majority of the Sejm, so many will see our czyn as a revolt against democracy.',
        'Ten rząd opiera się jednak na większości w Sejmie, więc wielu uzna nasz czyn za bunt przeciw demokracji.') : '');
    const centre = L('The Centre of PPS will not accept it and leaves the party.', 'Centrum PPS się na to nie godzi i odchodzi z partii.');
    const democracy = democraticTarget(S) ? ' ' + L('Democracy weakens (−5), and the socialists of Europe turn away from us.', 'Demokracja słabnie (−5), a socjaliści Europy się od nas odwracają.') : '';
    Q.pl_rv_kpp_line = SLOGAN() + costLine(0) + L('Together with the KPP we form the Tymczasowy Rząd Ludowy', 'Razem z KPP tworzymy Tymczasowy Rząd Ludowy') +
      (moscowPaid(S) ? L(', and Moscow sends weapons and instructors. ', ', a Moskwa przysyła broń i instruktorów. ') : '. ') + centre + democracy;
    Q.pl_rv_kpp_why = revolutionOfferStatus(Q, 'kpp').reason;
    Q.pl_rv_alone_line = SLOGAN() + costLine(0) + (ludowcyJoin(S) ? L(LUDOWCY_SIDE[ludowcyKind(S)][0], LUDOWCY_SIDE[ludowcyKind(S)][1]) :
      L('We fight alone, without the communists and the ludowcy. ', 'Walczymy sami, bez komunistów i ludowców. ')) + centre + democracy;
    Q.pl_rv_stay_line = costLine(0) + (kppReady(S) ? L('Our relations with the KPP worsen (−10), and the discontent of the Left grows (+5).',
      'Nasze stosunki z KPP się pogarszają (−10), a niezadowolenie Lewicy PPS wzrasta (+5).') :
      L('The discontent of the Left grows (+5).', 'Niezadowolenie Lewicy PPS wzrasta (+5).'));
  }
  // 3A: part of the army goes over to us in a deep crisis and when few believe in democracy.
  const defection = S => ((S.economy.unemployment || 0) > REV.defection.unemployment ? REV.g.unemployment : 0) +
    ((S.politics.democracy || 0) < REV.defection.democracy ? REV.g.democracy : 0);
  function warChance(S) {
    const W = revOf(S);
    const base = W.kpp_path ? REV.g.base : W.ludowcy ? REV.free.g.ludowcy : REV.free.g.alone;
    const help = W.help ? (W.kpp_path ? REV.g.moscow : REV.free.moscow) : 0;
    const g = base + help + (S.militia && S.militia.trained ? REV.g.trained : 0) + (bothUnions(S) ? REV.g.unions : 0) + defection(S) + (W.mods || 0);
    return clip(g, REV.g.min, REV.g.max);
  }
  // Who governs with us in the Tymczasowy Rząd Ludowy.
  const kppIn = W => !!W && (W.kpp_path || !!W.kpp_joined);
  function trlParties(W) {
    const names = [L('PPS', 'PPS')].concat(W.ludowcy ? [L('the ludowcy', 'ludowcy')] : [], kppIn(W) ? [L('the KPP', 'KPP')] : []);
    return names.length > 1 ? names.slice(0, -1).join(', ') + L(' and ', ' i ') + names[names.length - 1] : names[0];
  }
  function revolutionChoose(Q, choice) {
    if (!revolutionOfferStatus(Q, choice).available) throw new Error('revolutionChoose: ' + choice);
    const S = Q.S, r = c3Record(S), t = Q.time, cause = 'chapter_three:revolution:' + choice;
    const rec = unions.records(S).find(x => x.id === r.rev_pending.strike_id) || null;
    const calling = kppReady(S);
    r.rev_pending = null;
    if (choice === 'stay') {
      // D2A: the card may come again with our next strike.
      r.rev_refused = (r.rev_refused || []).concat([{t: t, strike_id: rec ? rec.id : null}]);
      if (calling) government.changeRelation(Q, 'kpp', REV.stay.kpp, cause);
      party.factionReaction(Q, 'lewica', {dissent: REV.stay.lewica}, {id: cause + ':lewica:t' + t, kind: 'revolution', reverse: null});
      S.history.reasons.push({t: t, kind: 'revolution_offer', choice: choice});
      Q.pl_rv_result = calling ? L('We do not take up arms, and the strike stays a strike. The KPP accuses us of betraying the workers (−10), and the discontent of the Left of the party grows (+5).',
        'Nie chwytamy za broń i strajk zostaje strajkiem. KPP oskarża nas o zdradę robotników (−10), a niezadowolenie Lewicy PPS wzrasta (+5).') :
        L('We do not take up arms, and the strike stays a strike. The discontent of the Left of the party grows (+5).',
          'Nie chwytamy za broń i strajk zostaje strajkiem. Niezadowolenie Lewicy PPS wzrasta (+5).');
      party.writeMirrors(Q);
      return choice;
    }
    // 5B: the Centre leaves the party at once, on every path.
    const split = party.factionSplit(Q, 'centrum', 'revolution', 'revolution:t' + t, {id: cause});
    const kpp = choice === 'kpp', regime = chapterThreeRegime(S), democratic = democraticTarget(S);
    // Z — 2.07 (M4A): the International does not accept a common front with the communists (before XI 1934).
    if (kpp) lsiCommunist(Q, LSI.revolution, cause);
    // D3A: a czyn against a cabinet that rests on the Sejm.
    if (democratic) {
      react(Q, {democracy: REV.democratic.democracy}, cause + ':democratic');
      lsiChange(Q, REV.democratic.lsi, cause + ':democratic');
    }
    const help = kpp && moscowPaid(S), ludowcy = !kpp && ludowcyJoin(S);
    const W = r.revolution = {status: 'war', t: t, started_at: t, strike_id: rec ? rec.id : null, help: help, kpp_path: kpp, ludowcy: ludowcy,
      ludowcy_kind: ludowcy ? ludowcyKind(S) : null, kpp_joined: false,
      target: regime, democratic: democratic, month: 0, front: 'even', history: [], mods: 0, influence: help ? 2 : 0, cards: {}, sentences: null, talks: [],
      volunteers: null, outcome: null, closed: false, end_text: null};
    if (rec && LIVE_STRIKE.indexOf(rec.status) >= 0) unions.endRecord(S, rec, 'revolution', t, Q);
    // W2A: the first days.
    const start = kpp ? (help ? REV.crush.moscow : REV.crush.base) : ludowcy ? REV.free.crush.ludowcy : REV.free.crush.alone;
    const crush = Math.max(REV.crush.min, start - (S.militia.trained ? REV.crush.trained : 0) - (bothUnions(S) ? REV.crush.unions : 0));
    const crushed = rules.roll(S, 'revolution:crush') < crush;
    W.crush_chance = round(crush, 4);
    S.history.reasons.push({t: t, kind: 'revolution_offer', choice: choice, crushed: crushed, help: help, ludowcy: ludowcy, democratic: democratic});
    const splitLine = split ? party.splitText(Q, 'centrum', split, !!(S.parliament && S.parliament.dissolved)) + ' ' : '';
    if (crushed) {
      W.status = 'ended';
      W.outcome = 'defeat';
      W.crushed = true;
      W.ended_at = t;
      W.closed = true;
      Q.pl_rv_result = splitLine + L('In its first days the army and the police crush the czyn rewolucyjny before it can spread. ',
        'W pierwszych dniach wojsko i policja tłumią czyn rewolucyjny, zanim zdąży się rozlać. ') + revolutionDefeat(Q, cause);
    } else {
      S.militia.people_army = true;
      Q.pl_rv_result = splitLine + L('The czyn rewolucyjny holds. In our districts the Tymczasowy Rząd Ludowy of ' + trlParties(W) + ' takes power, and the people of the Milicja form the Gwardia Ludowa. The government sends the army against us: the civil war begins.',
        'Czyn rewolucyjny się utrzymuje. W naszych okręgach władzę obejmuje Tymczasowy Rząd Ludowy' + (W.ludowcy || kppIn(W) ? ' (' + trlParties(W) + ')' : ' PPS') + ', a ludzie Milicji tworzą Gwardię Ludową. Rząd wysyła przeciw nam wojsko: zaczyna się wojna domowa.') +
        (defection(S) > 0 ? ' ' + L('Some soldiers go over to our side.', 'Część żołnierzy przechodzi na naszą stronę.') : '') +
        (help ? ' ' + L('Weapons and instructors from Moscow are on their way.', 'Broń i instruktorzy z Moskwy są już w drodze.') : '');
    }
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    return choice;
  }
  // 6B, W5A: the defeat. PPS stays legal but broken; its leaders stay in prison until the end of the chapter, and many are sentenced to death.
  function revolutionDefeat(Q, cause) {
    const S = Q.S, W = revOf(S), D = REV.defeat;
    if (S.militia) { S.militia.strength = 0; S.militia.banned = true; S.militia.people_army = false; S.militia.trained = null; }
    const keep = W.sentences === 'harsh' ? D.members_harsh : W.sentences === 'mild' ? D.members_mild : D.members;
    membersLeave(S, softerKeep(S, keep));
    for (const b of ['industry', 'rail', 'farm_labour']) {
      if (!S.unions[b]) continue;
      S.unions[b].reach = clip(S.unions[b].reach - D.unions, 0, 100);
      S.unions[b].readiness = clip(S.unions[b].readiness - D.unions, 0, 100);
    }
    react(Q, {democracy: D.democracy}, cause + ':defeat');
    rightMove(Q, D.right, cause + ':defeat');
    const lewica = (S.actors.pps.factions || {}).lewica;
    if (lewica && lewica.strength > 0) party.factionReaction(Q, 'lewica', {strength: -lewica.strength / 2}, {id: cause + ':sentences', kind: 'revolution', reverse: null});
    party.addPressRestriction(Q, {id: 'revolution:jailed', event_id: 'chapter_three:revolution', reach_penalty: D.press, expires_at: C3_END + 12});
    W.jailed_at = Q.time;
    // Z — 2.08 (U7A, P7A): the ludowcy who fought with us lose too: their leaders go to prison and the party loses a third of its voters.
    // Z — 2.09: the Stronnictwo Ludowe loses in both its parties; our own peasants share the fate of PPS.
    const losers = !W.ludowcy || W.ludowcy_kind === 'ours' ? [] : W.ludowcy_kind === 'sl' ? SL_PARTIES : ['psl_wyzwolenie'];
    const peasants = losers.reduce((n, id) => n + partyLoses(Q, id, REV.ludowcy_defeat), 0);
    S.history.reasons.push({t: Q.time, kind: 'revolution_defeat', sentences: W.sentences, members_kept: keep, ludowcy_lost: round(peasants, 4)});
    const share = W.sentences === 'harsh' ? L('half', 'połowa') : W.sentences === 'mild' ? L('a quarter', 'jedna czwarta') : L('a third', 'jedna trzecia');
    return L('The leaders of the revolution go to prison until the end of the chapter, and the courts sentence many of them to death. PPS stays legal but is broken: the Gwardia Ludowa is dissolved and banned, ',
      'Przywódcy rewolucji trafiają do więzień do końca rozdziału, a sądy skazują wielu z nich na śmierć. PPS pozostaje legalna, ale jest rozbita: Gwardia Ludowa zostaje rozwiązana i zakazana, ') +
      share + L(' of the members leave the party, the unions lose reach and readiness (−20), the Left loses half its strength, and „Robotnik” reaches fewer readers. While our leaders are in prison PPS can enter no cabinet. Democracy weakens (−10), and the agitation of the right grows (+10).',
        ' członków odchodzi z partii, związki tracą zasięg i gotowość do walki (−20), Lewica PPS traci połowę siły, a „Robotnik” dociera do mniejszej liczby czytelników. Dopóki nasi przywódcy siedzą w więzieniu, PPS nie może wejść do żadnego rządu. Demokracja słabnie (−10), a wzburzenie prawicy wzrasta (+10).') +
      (W.ludowcy && W.ludowcy_kind === 'sl' ? ' ' + L('The leaders of the People’s Party who fought beside us go to prison too, and their party loses a third of its voters.',
        'Przywódcy Stronnictwa Ludowego, którzy walczyli razem z nami, także trafiają do więzień, a ich partia traci jedną trzecią wyborców.') :
        W.ludowcy && W.ludowcy_kind !== 'ours' ? ' ' + L('The leaders of PSL Wyzwolenie who fought beside us go to prison too, and their party loses a third of its voters.',
        'Przywódcy PSL „Wyzwolenie”, którzy walczyli razem z nami, także trafiają do więzień, a ich partia traci jedną trzecią wyborców.') : '');
  }
  // 10, F2A: the truce. An amnesty and an early election within 90 days; the Gwardia Ludowa becomes the Milicja again with half its people.
  function revolutionTruce(Q, cause) {
    const S = Q.S, t = Q.time, institutions = globalThis.PolishInstitutions, day = isoDay(t);
    if (S.militia) { S.militia.strength = Math.round(S.militia.strength * REV.truce.militia); S.militia.people_army = false; }
    let vote = '';
    if (institutions && institutions.scheduleElection) {
      const record = institutions.scheduleElection({kind: 'dissolution', dissolved_at: day, announced_at: day, basis: 'civil_war_truce'});
      S.parliament.next_election = record;
      vote = record.vote_date;
    }
    S.history.reasons.push({t: t, kind: 'revolution_truce', vote_date: vote, cause: cause});
    return L('Both sides lay down their arms. The government announces an amnesty for all who fought, the Sejm is dissolved, and an early election is called' + (vote ? ' for ' + vote : '') +
      '. The Gwardia Ludowa becomes the Milicja again, with half of its people.',
      'Obie strony składają broń. Rząd ogłasza amnestię dla wszystkich walczących, Sejm zostaje rozwiązany, a przedterminowe wybory rozpisane' + (vote ? ' na ' + rules.dateText(vote) : '') +
      '. Gwardia Ludowa znów staje się Milicją, z połową ludzi.');
  }
  // 7A, E1, E5: who leads after a win.
  const kppLeads = W => kppIn(W) && W.influence >= 2;
  // Z — 2.08 (U4A): the chapter ends at once when the communists lead or Poland is to follow the Soviet model; otherwise it goes on, with a
  // people's republic under the Tymczasowy Rząd Ludowy or with a cabinet of PPS that restores parliamentary democracy.
  const winContinues = W => (kppLeads(W) || !W.cards.vision || W.cards.vision === 'councils' || W.cards.vision === 'soviet') ? null :
    W.cards.vision === 'democracy' ? 'democracy' : 'people';
  // A party loses the given share of its voters in every cell to the others, in proportion to their shares (P6A, P7A).
  function partyLoses(Q, partyId, share) {
    const S = Q.S, electorate = globalThis.PolishElectorate;
    if (!electorate || !S.society || !Array.isArray(S.society.cells) || !(share > 0)) return 0;
    let lost = 0, total = 0;
    for (const cell of S.society.cells) {
      total += cell.mass;
      const held = cell.propensity[partyId] || 0;
      const others = S.society.parties.filter(p => p !== partyId && cell.propensity[p] > 0);
      const pool = others.reduce((n, p) => n + cell.propensity[p], 0);
      if (!(held > 0) || !(pool > 0)) continue;
      const amount = held * share;
      for (const p of others) electorate.transfer(cell, partyId, p, amount * cell.propensity[p] / pool);
      lost += cell.mass * amount;
    }
    electorate.writeClassMirrors(Q);
    electorate.recomputeSupport(Q);
    return total > 0 ? lost / total : 0;
  }
  function revolutionWinText(S) {
    const W = revOf(S), vision = W.cards.vision, goes = winContinues(W);
    const head = goes === 'democracy' ? L('After months of fighting the government’s army falls apart, and the government leaves the country.',
      'Po miesiącach walk wojsko rządu się rozpada, a rząd opuszcza kraj.') :
      L('After months of fighting the government’s army falls apart, and the government and the President leave the country.',
        'Po miesiącach walk wojsko rządu się rozpada, a rząd i Prezydent opuszczają kraj.');
    const lead = !kppIn(W) ? (W.ludowcy ? L('PPS leads it together with the ludowcy.', 'Kieruje nim PPS razem z ludowcami.') : L('PPS leads it.', 'Kieruje nim PPS.')) :
      kppLeads(W) ? L('The communists, backed by Moscow, have the upper hand in it, and PPS is the weaker partner.', 'Przewagę mają w nim komuniści wspierani przez Moskwę, a PPS jest słabszym partnerem.') :
        L('PPS leads it, and the communists are the smaller partner.', 'Kieruje nim PPS, a komuniści są w nim mniejszym partnerem.');
    const future = vision === 'councils' ? L('Poland is to be a republic of councils.', 'Polska ma być republiką rad.') :
      vision === 'soviet' ? L('Poland is to follow the model of the Soviet Union.', 'Polska ma być państwem na wzór Związku Sowieckiego.') :
        vision === 'people' ? L('Poland is to be a people’s republic, whose system a constituent assembly will decide.', 'Polska ma być republiką ludową, a jej ustrój uchwali zgromadzenie ustawodawcze.') :
          vision === 'democracy' ? L('The Tymczasowy Rząd Ludowy restores the principles of parliamentary democracy and the institutions of the democratic state.',
            'Tymczasowy Rząd Ludowy przywraca zasady demokracji parlamentarnej oraz instytucje państwa demokratycznego.') : '';
    return [head, L('The Tymczasowy Rząd Ludowy takes power in all of Poland.', 'Tymczasowy Rząd Ludowy obejmuje władzę w całej Polsce.'), lead, future].filter(Boolean).join(' ');
  }
  // U4A, U5A, P5A: the government after a win that does not end the chapter. Piłsudski, if he lives, retires to Sulejówek after a win over
  // the sanacja; an election follows within 90 days; after a win over the sanacja the card „Co z ludźmi sanacji?” comes (P6A).
  function afterWin(Q, cause) {
    const S = Q.S, W = revOf(S), r = c3Record(S), t = Q.time, goes = winContinues(W);
    if (!goes) return '';
    W.continues = goes;
    const parts = [];
    if (W.target === 'camp' && t < C3_END) {
      r.pilsudski_retired = t;
      parts.push(L('Józef Piłsudski retires to Sulejówek.', 'Józef Piłsudski odchodzi do Sulejówka.'));
    }
    const partners = [].concat(!W.ludowcy || W.ludowcy_kind === 'ours' ? [] : W.ludowcy_kind === 'sl' ? SL_PARTIES : ['psl_wyzwolenie'], kppIn(W) ? ['kpp'] : []);
    government.historicalCabinet(Q, {id: goes === 'people' ? 'trl' : 'pps_revolution', pm: REV.win.premier, pm_name: REV.win.premier_name, pps_mode: 'member',
      supporters: [], basis: 'revolution', end_reason: 'revolution'});
    const C = S.cabinet;
    C.party = 'pps';
    C.partner_ids = partners;
    C.sanacja = false;
    C.trl = goes === 'people';
    C.revolution = true;
    for (const key of Object.keys(C.portfolios)) C.portfolios[key] = 'pps';
    Q.polish_presidency = Q.polish_presidency || {};
    Q.polish_presidency.current = goes === 'people' ?
      {office_id: 'prezydent_rp', holder_id: null, holder_name: 'Tymczasowy Rząd Ludowy', status: 'trl', since: isoDay(t)} :
      {office_id: 'prezydent_rp', holder_id: REV.win.premier, holder_name: REV.win.premier_name, status: 'premier_acting', since: isoDay(t)};
    const institutions = globalThis.PolishInstitutions, day = isoDay(t);
    let vote = '';
    if (institutions && institutions.scheduleElection) {
      const record = institutions.scheduleElection({kind: 'dissolution', dissolved_at: day, announced_at: day, basis: goes === 'people' ? 'constituent_assembly' : 'revolution'});
      S.parliament.next_election = record;
      W.election = {id: record.id, time: record.time, vote_date: record.vote_date};
      vote = record.vote_date;
    }
    const when = vote ? L(' for ' + rules.dateText(vote), ' na ' + rules.dateText(vote)) : '';
    if (goes === 'people') {
      parts.push(L('Until the election of a constituent assembly' + when + ' Poland is governed by the Tymczasowy Rząd Ludowy, led by ' + REV.win.premier_name + '; there is no President.',
        'Do wyborów do zgromadzenia ustawodawczego, wyznaczonych' + when + ', Polską rządzi Tymczasowy Rząd Ludowy, na którego czele stoi ' + REV.win.premier_name + '; prezydenta nie ma.'));
    } else {
      react(Q, {democracy: REV.win.democracy}, cause + ':democracy');
      parts.push(L('The President resigns. A cabinet of ' + trlParties(W) + ' is formed under ' + REV.win.premier_name + ', who also acts as President until the end of the chapter. The election to the Sejm is called' + when + '. Democracy grows (+5).',
        'Prezydent ustępuje. Powstaje rząd ' + (partners.length ? '(' + trlParties(W) + ')' : 'PPS') + ', na którego czele stoi ' + REV.win.premier_name + '; do końca rozdziału pełni on też obowiązki prezydenta. Wybory do Sejmu rozpisano' + when + '. Demokracja rośnie (+5).'));
    }
    if (W.target === 'camp') {
      S.politics.due = S.politics.due || {};
      S.politics.due[REV_SCENES.sanacja_people] = 'sanacja_people';
    }
    S.history.reasons.push({t: t, kind: 'revolution_government', continues: goes, partners: partners, vote_date: vote});
    government.writeGovernmentMirrors(Q);
    return parts.join(' ');
  }
  // F1A: the month of the war. The front moves with the chance of a good month; from the third month two months in a row of the same side
  // decide, and the ninth month decides by the state of the front (a balanced fight ends in a truce).
  function revolutionSettle(Q, t) {
    const S = Q.S, r = c3Record(S);
    if (!r || !lateChapter(S)) return null;
    const next = t + 1;
    if (!r.revolution || r.revolution.status === 'refused') {
      if (r.rev_pending && r.rev_pending.from <= t) r.rev_pending = null;
      // Z — 2.08 (D1A): the month after we call a strike, once a strike.
      const rec = !r.rev_pending && revolutionReady(Q, next) ? calledStrike(S, t) : null;
      if (rec) {
        r.rev_seen = (r.rev_seen || []).concat([rec.id]);
        r.rev_pending = {from: next, strike_id: rec.id, key: 'revolution:' + rec.id};
        S.politics.due = S.politics.due || {};
        S.politics.due[REV_SCENES.offer] = r.rev_pending.key;
      }
      return null;
    }
    const W = r.revolution;
    if (W.status !== 'war') return W;
    // W4A: the death of Piłsudski during the war is news; the chapter waits for the outcome.
    if (next === C3_END) notice(S, next, 'Józef Piłsudski died on 12 May 1935. The civil war goes on.', 'Józef Piłsudski zmarł 12 maja 1935 roku. Wojna domowa trwa dalej.');
    if (t > W.started_at) {
      W.month += 1;
      const g = warChance(S), u = rules.roll(S, 'civil_war:' + W.month), from = W.front, m = W.kpp_path ? REV.even_move : REV.free.even_move;
      const up = from === 'even' ? m * g : from === 'advantage' ? 0.30 + 0.50 * g : 0.05;
      const down = from === 'even' ? m * (1 - g) : from === 'collapse' ? 0.30 + 0.50 * (1 - g) : 0.05;
      W.front = u < up ? 'advantage' : u < up + down ? 'collapse' : 'even';
      W.history.push({t: t, month: W.month, front: W.front, g: round(g, 4)});
      const last = W.history.slice(-2).map(h => h.front);
      let outcome = null;
      if (W.month >= REV.min_months && last.length === 2 && last[0] === last[1] && last[0] !== 'even') outcome = last[0] === 'advantage' ? 'win' : 'defeat';
      if (!outcome && W.month >= REV.max_months) outcome = W.front === 'advantage' ? 'win' : W.front === 'collapse' ? 'defeat' : 'truce';
      if (outcome) {
        W.status = 'ended';
        W.outcome = outcome;
        W.ended_at = t;
        const cause = 'chapter_three:civil_war:' + outcome;
        W.end_text = outcome === 'win' ? [revolutionWinText(S), afterWin(Q, cause)].filter(Boolean).join(' ') : outcome === 'truce' ?
          L('After nine months neither side can win. ', 'Po dziewięciu miesiącach żadna strona nie może wygrać. ') + revolutionTruce(Q, cause) :
          L('The government’s army breaks the Gwardia Ludowa, and the Tymczasowy Rząd Ludowy falls. ', 'Wojsko rządu rozbija Gwardię Ludową, a Tymczasowy Rząd Ludowy upada. ') + revolutionDefeat(Q, cause);
        if (S.militia) S.militia.people_army = false;
        S.politics.due = S.politics.due || {};
        S.politics.due[REV_SCENES.end] = 'end:' + outcome;
        S.history.reasons.push({t: t, kind: 'civil_war_end', outcome: outcome, month: W.month});
        party.writeMirrors(Q);
        return W;
      }
    }
    // The card of the next month and the events of that month.
    const month = W.month + 1;
    S.politics.due = S.politics.due || {};
    S.politics.due[REV_SCENES.war] = 'war:' + month;
    for (const id of warEventsOf(W)[month] || []) S.politics.due[REV_SCENES[id]] = 'war:' + id;
    return W;
  }
  function civilWarDue(Q) {
    const S = Q.S, W = revOf(S);
    return !!W && W.status === 'war' && Q.time > W.started_at && !!S.politics.due && S.politics.due[REV_SCENES.war] === 'war:' + (W.month + 1) &&
      !W.talks.some(n => n.month === W.month + 1);
  }
  function civilWarStatus(Q, choice) {
    if (!civilWarDue(Q) || (choice !== 'fight' && choice !== 'talks')) return no('');
    if (choice === 'talks' && revOf(Q.S).front === 'collapse') return no(L('With our front collapsed the government will not talk to us.', 'Przy załamanym froncie rząd nie będzie z nami rozmawiał.'));
    return OK;
  }
  function civilWarView(Q) {
    const S = Q.S, W = revOf(S), month = W.month + 1;
    Q.pl_cw_intro = L('Month ' + month + ' of the war. ', month + '. miesiąc wojny. ') + frontWords(W.front) + '. ' + L(FRONT_SCENE[W.front][0], FRONT_SCENE[W.front][1]);
    Q.pl_cw_fight_line = costLine(0) + L('The fight goes on, and the coming months will decide it.', 'Walka trwa, a o jej wyniku rozstrzygną następne miesiące.');
    Q.pl_cw_talks_line = costLine(0) + (W.front === 'advantage' ?
      L('The government will agree, and a truce follows: an amnesty and an early election.', 'Rząd się zgodzi i nastanie rozejm: amnestia i przedterminowe wybory.') :
      L('The government may agree or refuse. A truce means an amnesty and an early election, and a refusal weakens the spirit of our fighters.',
        'Rząd może się zgodzić albo odmówić. Rozejm oznacza amnestię i przedterminowe wybory, a odmowa osłabi ducha naszych żołnierzy.'));
    Q.pl_cw_talks_why = civilWarStatus(Q, 'talks').reason;
  }
  function civilWarChoose(Q, choice) {
    if (!civilWarStatus(Q, choice).available) throw new Error('civilWarChoose: ' + choice);
    const S = Q.S, W = revOf(S), month = W.month + 1, cause = 'chapter_three:civil_war:' + choice + ':' + month;
    const entry = {month: month, t: Q.time, choice: choice};
    W.talks.push(entry);
    if (choice === 'fight') {
      Q.pl_cw_result = L('We fight on.', 'Walczymy dalej.');
    } else {
      entry.agreed = W.front === 'advantage' || rules.roll(S, 'civil_war:talks:' + month) < REV.talks;
      if (entry.agreed) {
        W.status = 'ended';
        W.outcome = 'truce';
        W.ended_at = Q.time;
        W.closed = true;
        Q.pl_cw_result = L('The government agrees to talks. ', 'Rząd zgadza się na rozmowy. ') + revolutionTruce(Q, cause);
        S.history.reasons.push({t: Q.time, kind: 'civil_war_end', outcome: 'truce', month: W.month, talks: true});
        const institutions = globalThis.PolishInstitutions;
        if (institutions && institutions.endChapterIfDue) institutions.endChapterIfDue(Q);
      } else {
        W.mods = round((W.mods || 0) + REV.g.refusal, 4);
        Q.pl_cw_result = L('The government refuses to talk with rebels, and the spirit of our fighters weakens.', 'Rząd odmawia rozmów z buntownikami, a duch naszych żołnierzy słabnie.');
      }
    }
    party.writeMirrors(Q);
    government.writeGovernmentMirrors(Q);
    return choice;
  }
  function civilWarEndDue(Q) {
    const S = Q.S, W = revOf(S);
    return !!W && W.status === 'ended' && !W.closed && !!S.politics.due && S.politics.due[REV_SCENES.end] === 'end:' + W.outcome;
  }
  function civilWarEndView(Q) {
    const W = revOf(Q.S);
    Q.pl_cwe_heading = W.outcome === 'win' ? L('The Revolution Wins', 'Rewolucja zwycięża') : W.outcome === 'truce' ? L('A Truce', 'Rozejm') : L('The Revolution Falls', 'Rewolucja upada');
    Q.pl_cwe_text = W.end_text || '';
  }
  // The page closes the war; after a win, or after May 1935, the chapter ends at once (PolishInstitutions.endChapterIfDue, W4A, 7A).
  function civilWarEndClose(Q) {
    const W = revOf(Q.S);
    if (!W || W.closed) return W;
    W.closed = true;
    government.writeGovernmentMirrors(Q);
    const institutions = globalThis.PolishInstitutions;
    if (institutions && institutions.endChapterIfDue) institutions.endChapterIfDue(Q);
    return W;
  }
  // W4A: during the war, and until its result has been read, the chapter does not end.
  // Z — 2.08 (U6A): after a win that does not end the chapter it waits for the election called by the new government.
  const revolutionHoldsChapter = (S, t) => { const W = revOf(S); return !!W && (W.status === 'war' || (W.status === 'ended' && !W.closed) ||
    (!!W.continues && !!W.election && typeof t === 'number' && t <= W.election.time)); };
  const revolutionWon = S => { const W = revOf(S); return !!W && W.outcome === 'win' && W.closed && !W.continues; };
  // The sentence of the report of the chapter (polish_chapter_report): the victory of the revolution, or the death of Piłsudski with the
  // outcome of a war that outlasted it.
  function chapterThreeEndText(S, state) {
    const W = revOf(S);
    const death = state && state.pilsudski_death ? chapterThreeDeathText(S, state.pilsudski_death.version) : '';
    if (state && state.revolution) {
      return (death ? death + ' ' : '') + L('The revolution has won, and the Tymczasowy Rząd Ludowy governs Poland. ', 'Rewolucja zwyciężyła, a Polską rządzi Tymczasowy Rząd Ludowy. ') +
        (state.revolution.kpp_leads ? L('The communists have the upper hand in it.', 'Przewagę mają w nim komuniści.') : L('PPS leads it.', 'Kieruje nim PPS.'));
    }
    // Z — 2.08 (U4A): the government that the win left in power.
    if (W && W.continues) {
      const elected = !(S.cabinet && S.cabinet.revolution && S.cabinet.status === 'active');
      return (death ? death + ' ' : '') + (elected ? (W.continues === 'people' ?
        L('After the victory of the czyn rewolucyjny Poland has elected a constituent assembly.', 'Po zwycięstwie czynu rewolucyjnego Polska wybrała zgromadzenie ustawodawcze.') :
        L('After the victory of the czyn rewolucyjny Poland has elected a new Sejm.', 'Po zwycięstwie czynu rewolucyjnego Polska wybrała nowy Sejm.')) :
        W.continues === 'people' ? L('After the victory of the czyn rewolucyjny Poland is governed by the Tymczasowy Rząd Ludowy.',
          'Po zwycięstwie czynu rewolucyjnego Polską rządzi Tymczasowy Rząd Ludowy.') :
          L('After the victory of the czyn rewolucyjny a cabinet of PPS governs and restores parliamentary democracy.',
            'Po zwycięstwie czynu rewolucyjnego rządzi rząd PPS, który przywraca demokrację parlamentarną.'));
    }
    if (!W || W.status !== 'ended' || W.ended_at < C3_END || W.outcome === 'win') return death;
    return death + ' ' + (W.outcome === 'truce' ? L('The civil war that went on after his death ended in a truce.', 'Wojna domowa, która trwała jeszcze po jego śmierci, zakończyła się rozejmem.') :
      L('The civil war that went on after his death ended in the defeat of the revolution.', 'Wojna domowa, która trwała jeszcze po jego śmierci, zakończyła się klęską rewolucji.'));
  }
  const revolutionReport = S => { const W = revOf(S); return W && W.outcome === 'win' && !W.continues ? {outcome: 'win', kpp_leads: kppLeads(W), vision: W.cards.vision || null, months: W.month} : null; };
  // W1: the events of the war, each once, in the month of the war set in WAR_EVENTS.
  // Z — 2.08: the cards of one path only (W2A, W3A), and the answers of the vision by path (W1B).
  const PATH_ONLY = Object.freeze({kpp: ['moscow'], free: ['kpp_join', 'ask_moscow']});
  const VISION_OF = Object.freeze({kpp: ['councils', 'people'], free: ['soviet', 'people', 'democracy']});
  function warCardDue(Q, id) {
    const S = Q.S, W = revOf(S);
    if (!W || W.status !== 'war' || W.cards[id] || !S.politics.due || S.politics.due[REV_SCENES[id]] !== 'war:' + id) return false;
    return (W.kpp_path ? PATH_ONLY.free : PATH_ONLY.kpp).indexOf(id) < 0;
  }
  // M5, P2: the size of the group of volunteers by the relations with the International.
  function volunteersSize(S) {
    lsiState(S);
    const x = lsiRelation(S);
    return x >= REV.volunteers.very_large ? 'very_large' : x >= REV.volunteers.large ? 'large' : 'small';
  }
  function warCardStatus(Q, id, choice) {
    const S = Q.S, spec = WAR_CARDS[id] && WAR_CARDS[id][choice], W = revOf(S);
    if (!spec || !warCardDue(Q, id)) return no('');
    if (id === 'vision' && VISION_OF[W.kpp_path ? 'kpp' : 'free'].indexOf(choice) < 0) return no('');
    if (id === 'hunger' && choice === 'moscow' && (!W.help || W.cards.moscow === 'refuse')) {
      return no(W.cards.moscow === 'refuse' ? L('After we refused the conditions of Moscow, no help comes from there.', 'Po odrzuceniu warunków Moskwy żadna pomoc stamtąd nie przyjdzie.') :
        L('Moscow does not help us, so it will send no food.', 'Moskwa nam nie pomaga, więc nie przyśle żywności.'));
    }
    if (id === 'ask_moscow' && choice === 'ask' && ussrCondemned(S)) {
      return no(L('PPS condemns the Soviet model, so Moscow will not help us.', 'PPS potępia model sowiecki, więc Moskwa nam nie pomoże.'));
    }
    if (spec.cost && S.party_orgs.cash + 1e-9 < spec.cost) return no(cashWhy(spec.cost));
    return OK;
  }
  const WAR_TEXT = Object.freeze({
    vision: {
      intro: (S, W) => (W.kpp_path ? L('The Tymczasowy Rząd Ludowy has to say what Poland will be after the victory. The communists want a republic of councils on the Soviet model, and the peasants fear for their land.',
        'Tymczasowy Rząd Ludowy musi powiedzieć, jaka będzie Polska po zwycięstwie. Komuniści chcą republiki rad na wzór radziecki, a chłopi boją się o swoją ziemię.') :
        L('The Tymczasowy Rząd Ludowy has to say what Poland it is fighting for. On the answer depends who stands by us and what we do after the victory.',
          'Tymczasowy Rząd Ludowy musi powiedzieć, o jaką Polskę walczy. Od tej odpowiedzi zależy, kto stanie po naszej stronie i co zrobimy po zwycięstwie.')),
      // Z — 2.08 (W1B, P4A): the answers of the path without the communists.
      soviet: ['Following the Soviet Union', 'Na wzór Związku Sowieckiego',
        'The communists are pleased (+5), but the peasants fear such a Poland, so our front weakens; our relations with PSL Wyzwolenie worsen (−5), and the socialists of Europe turn away from us.',
        'Komuniści są zadowoleni (+5), ale chłopi boją się takiej Polski, więc nasz front słabnie; nasze stosunki z PSL „Wyzwolenie” się pogarszają (−5), a socjaliści Europy się od nas odwracają.'],
      democracy: ['We restore the principles of parliamentary democracy and the institutions of the democratic state', 'Przywracamy zasady demokracji parlamentarnej oraz instytucje państwa demokratycznego',
        'Some officers and officials come over to us, so our front grows stronger, and the socialists of Europe back us; the discontent of the Left grows (+3).',
        'Część oficerów i urzędników przechodzi na naszą stronę, więc nasz front rośnie w siłę, a socjaliści Europy nas popierają; niezadowolenie Lewicy PPS wzrasta (+3).'],
      councils: ['A republic of councils', 'Republika rad',
        'The KPP is pleased (+5) and will have more say after a win, but the peasants fear such a Poland, so our front weakens.',
        'KPP jest zadowolona (+5) i po wygranej będzie miała więcej do powiedzenia, ale chłopi boją się takiej Polski, więc nasz front słabnie.'],
      people: ['A people’s republic with a constituent assembly', 'Republika ludowa z konstytuantą',
        'The peasants and the soldiers from the villages back us more readily, so our front grows stronger, and our relations with PSL Wyzwolenie improve (+5); the communists are displeased (−5).',
        'Chłopi i żołnierze ze wsi chętniej nas popierają, więc nasz front rośnie w siłę, a nasze stosunki z PSL Wyzwolenie się poprawiają (+5); komuniści są niezadowoleni (−5).'],
      result: {councils: ['The Tymczasowy Rząd Ludowy proclaims that Poland will be a republic of councils.', 'Tymczasowy Rząd Ludowy ogłasza, że Polska będzie republiką rad.'],
        soviet: ['The Tymczasowy Rząd Ludowy proclaims that Poland will follow the model of the Soviet Union.', 'Tymczasowy Rząd Ludowy ogłasza, że Polska będzie państwem na wzór Związku Sowieckiego.'],
        democracy: ['The Tymczasowy Rząd Ludowy proclaims that after the victory it will restore the principles of parliamentary democracy and the institutions of the democratic state.',
          'Tymczasowy Rząd Ludowy ogłasza, że po zwycięstwie przywróci zasady demokracji parlamentarnej oraz instytucje państwa demokratycznego.'],
        people: ['The Tymczasowy Rząd Ludowy proclaims a people’s republic and promises a constituent assembly elected by all.', 'Tymczasowy Rząd Ludowy ogłasza republikę ludową i obiecuje zgromadzenie ustawodawcze wybrane przez wszystkich.']}},
    factories: {
      intro: ['In our districts the factories stand still, and the workers ask who will run them now. The owners have fled or wait to see who wins.',
        'W naszych okręgach fabryki stoją, a robotnicy pytają, kto będzie nimi teraz kierował. Właściciele uciekli albo czekają, kto wygra.'],
      takeover: ['The workers’ councils take over the factories', 'Rady robotnicze przejmują fabryki',
        'The workers go to the fight more readily, so our front grows stronger, but the peasants fear that their land will be next, and our relations with PSL Wyzwolenie worsen (−3).',
        'Robotnicy chętniej idą do walki, więc nasz front rośnie w siłę, ale chłopi boją się, że następna będzie ich ziemia, a nasze stosunki z PSL Wyzwolenie się pogarszają (−3).'],
      control: ['The owners stay, under the control of the workers', 'Właściciele zostają pod kontrolą robotników',
        'The factories go on working and the front gets a little more of what it needs, but the discontent of the Left grows (+3).',
        'Fabryki pracują dalej, a front dostaje trochę więcej tego, czego potrzebuje, ale niezadowolenie Lewicy PPS wzrasta (+3).'],
      result: {takeover: ['The workers’ councils take over the factories.', 'Rady robotnicze przejmują fabryki.'],
        control: ['The owners stay, under the control of the workers.', 'Właściciele zostają pod kontrolą robotników.']}},
    terror: {
      intro: ['In our districts there are agents of the government and people who denounce our fighters. Our people demand that we deal with them.',
        'W naszych okręgach działają agenci rządu i ludzie, którzy donoszą na naszych żołnierzy. Nasi ludzie żądają, żebyśmy się z nimi rozprawili.'],
      courts: ['The revolutionary courts sentence to death', 'Sądy rewolucyjne skazują na śmierć',
        'Our front grows stronger, but if we lose, the courts of the government will repay us more harshly and more members will leave the party.',
        'Nasz front rośnie w siłę, ale jeśli przegramy, sądy rządu odpłacą nam surowiej, a z partii odejdzie więcej członków.'],
      prison: ['We imprison them until the end of the war', 'Więzimy ich do końca wojny',
        'Our front grows a little stronger, and nothing changes after the war.', 'Nasz front trochę rośnie w siłę, a po wojnie nic się nie zmienia.'],
      ban: ['We forbid lynch law', 'Zakazujemy samosądów',
        'Our front is a little weaker, but if we lose, the sentences will be milder and fewer members will leave the party.',
        'Nasz front jest trochę słabszy, ale jeśli przegramy, wyroki będą łagodniejsze, a z partii odejdzie mniej członków.'],
      result: {courts: ['The revolutionary courts sentence the enemies of the revolution to death.', 'Sądy rewolucyjne skazują wrogów rewolucji na śmierć.'],
        prison: ['We lock our enemies up until the end of the war.', 'Zamykamy naszych wrogów do końca wojny.'],
        ban: ['The Tymczasowy Rząd Ludowy forbids lynch law.', 'Tymczasowy Rząd Ludowy zakazuje samosądów.']}},
    moscow: {
      intro: ['Moscow offers weapons and advisers, but it wants people of the KPP to command the Gwardia Ludowa.', 'Moskwa proponuje broń i doradców, ale chce, żeby Gwardią Ludową dowodzili ludzie KPP.'],
      accept: ['We accept the help of Moscow', 'Przyjmujemy pomoc Moskwy',
        'Our front grows much stronger, but after a win the communists will have the upper hand in the Tymczasowy Rząd Ludowy.',
        'Nasz front znacznie rośnie w siłę, ale po wygranej przewagę w Tymczasowym Rządzie Ludowym będą mieli komuniści.'],
      refuse: ['We keep the command', 'Zachowujemy dowództwo',
        'The Gwardia Ludowa stays under our command, but our relations with the KPP worsen (−10).', 'Gwardia Ludowa zostaje pod naszym dowództwem, ale nasze stosunki z KPP się pogarszają (−10).'],
      result: {accept: ['Weapons and advisers come from Moscow, and people of the KPP take command of the Gwardia Ludowa.', 'Z Moskwy przychodzą broń i doradcy, a dowództwo Gwardii Ludowej obejmują ludzie KPP.'],
        refuse: ['We refuse, and the Gwardia Ludowa stays under our command.', 'Odmawiamy, a Gwardia Ludowa zostaje pod naszym dowództwem.']}},
    amnesty: {
      intro: ['The government promises an amnesty to all who lay down their arms, and some of our fighters waver.', 'Rząd obiecuje amnestię wszystkim, którzy złożą broń, i część naszych żołnierzy się waha.'],
      counter: ['Our own amnesty for the soldiers', 'Nasza amnestia dla żołnierzy',
        'More soldiers of the government come over to us, so our front grows stronger.', 'Więcej żołnierzy rządu przechodzi na naszą stronę, więc nasz front rośnie w siłę.'],
      threat: ['We threaten deserters with the courts', 'Grozimy dezerterom sądem',
        'Fewer of our people leave, and our front grows a little stronger.', 'Mniej naszych ludzi odchodzi, a nasz front trochę rośnie w siłę.'],
      silence: ['We keep silent', 'Milczymy',
        'Some of our fighters lay down their arms, so our front weakens.', 'Część naszych żołnierzy składa broń, więc nasz front słabnie.'],
      result: {counter: ['We announce our own amnesty for the soldiers who come over to us.', 'Ogłaszamy własną amnestię dla żołnierzy, którzy przejdą na naszą stronę.'],
        threat: ['We threaten deserters with the revolutionary courts.', 'Grozimy dezerterom sądami rewolucyjnymi.'],
        silence: ['We do not answer the government.', 'Nie odpowiadamy rządowi.']}},
    hunger: {
      intro: ['The towns of our districts are short of food, and the peasants do not want to sell it for our money.', 'W miastach naszych okręgów brakuje żywności, a chłopi nie chcą jej sprzedawać za nasze pieniądze.'],
      requisition: ['Requisitions in the villages', 'Rekwizycje na wsi',
        'The towns and the front have food, so our front grows stronger, but our relations with PSL Wyzwolenie worsen (−5).',
        'Miasta i front mają co jeść, więc nasz front rośnie w siłę, ale nasze stosunki z PSL Wyzwolenie się pogarszają (−5).'],
      rations: ['Ration cards', 'Kartki na żywność',
        'We buy what we can and share the food out fairly; the front stays as it is.', 'Kupujemy, co się da, i dzielimy żywność sprawiedliwie; front pozostaje bez zmian.'],
      moscow: ['Food from Moscow', 'Żywność z Moskwy',
        'Our front grows stronger, and the communists gain weight in the Tymczasowy Rząd Ludowy.', 'Nasz front rośnie w siłę, a komuniści zyskują na znaczeniu w Tymczasowym Rządzie Ludowym.'],
      result: {requisition: ['Our squads take food from the villages.', 'Nasze oddziały zabierają żywność ze wsi.'],
        rations: ['We introduce ration cards for food.', 'Wprowadzamy kartki na żywność.'],
        moscow: ['Trains with food come from Moscow.', 'Z Moskwy przychodzą pociągi z żywnością.']}},
    // Z — 2.08 (W2A): the communists want to join the fight on the path without them.
    kpp_join: {
      intro: ['The squads of the KPP want to fight beside the Gwardia Ludowa. They will bring us people, but the peasants fear the communists, and the KPP will want a say in the Tymczasowy Rząd Ludowy.',
        'Oddziały KPP chcą walczyć razem z Gwardią Ludową. Dadzą nam ludzi, ale chłopi boją się komunistów, a KPP będzie chciała mieć głos w Tymczasowym Rządzie Ludowym.'],
      accept: ['We take in the squads of the KPP', 'Przyjmujemy oddziały KPP', (S, W) => L('Our front grows stronger, and the communists gain a say in the Tymczasowy Rząd Ludowy; our relations with the KPP improve (+5), and with PSL Wyzwolenie worsen (−5)' +
        (W.ludowcy ? ', and some peasants leave the front.' : '.'), 'Nasz front rośnie w siłę, a komuniści zyskują głos w Tymczasowym Rządzie Ludowym; nasze stosunki z KPP się poprawiają (+5), a z PSL „Wyzwolenie” pogarszają (−5)' +
        (W.ludowcy ? ', i część chłopów odchodzi z frontu.' : '.'))],
      refuse: ['We fight without the communists', 'Walczymy bez komunistów',
        'The Gwardia Ludowa stays under our command alone, but our relations with the KPP worsen (−5).', 'Gwardia Ludowa zostaje tylko pod naszym dowództwem, ale nasze stosunki z KPP się pogarszają (−5).'],
      result: {accept: ['The squads of the KPP join the Gwardia Ludowa.', 'Oddziały KPP wchodzą do Gwardii Ludowej.'],
        refuse: ['We refuse, and the Gwardia Ludowa stays under our command alone.', 'Odmawiamy, a Gwardia Ludowa zostaje tylko pod naszym dowództwem.']}},
    // Z — 2.08 (W3A): we ask Moscow for help; its condition is the squads of the KPP.
    ask_moscow: {
      intro: (S, W) => L('Without weapons from abroad it will be hard to win. Moscow can send weapons and advisers, ', 'Bez broni z zagranicy trudno będzie wygrać. Moskwa może przysłać broń i doradców, ') +
        (W.kpp_joined ? L('and since the squads of the KPP already fight beside us, it sets no further condition.', 'a ponieważ oddziały KPP już walczą razem z nami, nie stawia dalszych warunków.') :
          L('but it sets a condition: the squads of the KPP must join the Gwardia Ludowa.', 'ale stawia warunek: do Gwardii Ludowej muszą wejść oddziały KPP.')),
      ask: ['We ask Moscow for help', 'Prosimy Moskwę o pomoc', (S, W) => L('Our front grows much stronger, and the communists gain weight in the Tymczasowy Rząd Ludowy' +
        (W.kpp_joined ? '.' : '; the squads of the KPP join the Gwardia Ludowa, our relations with the KPP improve (+5), and with PSL Wyzwolenie worsen (−5).'),
        'Nasz front znacznie rośnie w siłę, a komuniści zyskują na znaczeniu w Tymczasowym Rządzie Ludowym' +
        (W.kpp_joined ? '.' : '; do Gwardii Ludowej wchodzą oddziały KPP, nasze stosunki z KPP się poprawiają (+5), a z PSL „Wyzwolenie” pogarszają (−5).'))],
      alone: ['We fight without Moscow', 'Walczymy bez Moskwy',
        'Nobody will say that we fight with weapons from Moscow, and our relations with PSL Wyzwolenie improve (+3).', 'Nikt nie powie, że walczymy bronią z Moskwy, a nasze stosunki z PSL „Wyzwolenie” się poprawiają (+3).'],
      result: {ask: (S, W) => L('Weapons and advisers come from Moscow.', 'Z Moskwy przychodzą broń i doradcy.'),
        alone: ['We fight on without the help of Moscow.', 'Walczymy dalej bez pomocy Moskwy.']}},
    // Z — 2.08 (M5, P2): the volunteers from Europe.
    volunteers: {
      intro: S => ({small: L('A small group of socialists from other countries of Europe has come to the border. They want to fight in the Gwardia Ludowa.',
        'Do granicy przyjechała niewielka grupa socjalistów z innych krajów Europy. Chcą walczyć w Gwardii Ludowej.'),
        large: L('Hundreds of socialists from many countries of Europe have come to the border. They want to fight in the Gwardia Ludowa.',
          'Do granicy przyjechały setki socjalistów z wielu krajów Europy. Chcą walczyć w Gwardii Ludowej.'),
        very_large: L('Thousands of socialists from all over Europe are coming to Poland. They want to fight in the Gwardia Ludowa.',
          'Z całej Europy przyjeżdżają do Polski tysiące socjalistów. Chcą walczyć w Gwardii Ludowej.')})[volunteersSize(S)],
      accept: ['We take in the volunteers', 'Przyjmujemy ochotników', (S, W) => {
        const size = volunteersSize(S);
        return L('Our front grows ' + ({small: 'a little', large: 'clearly', very_large: 'much'})[size] + ' stronger, but the ludowcy dislike the foreigners (−3)' +
          (W.help ? '; the communists and Moscow lose a little of their weight in our fight.' : '.'),
        'Nasz front ' + ({small: 'trochę', large: 'wyraźnie', very_large: 'znacznie'})[size] + ' rośnie w siłę, ale ludowcy niechętnie patrzą na cudzoziemców (−3)' +
          (W.help ? '; komuniści i Moskwa tracą trochę wpływu na naszą walkę.' : '.'));
      }],
      refuse: ['We thank them and fight alone', 'Dziękujemy, walczymy sami',
        'The volunteers go home, and the socialists of Europe are disappointed.', 'Ochotnicy wracają do domów, a socjaliści Europy są rozczarowani.'],
      result: {accept: ['The volunteers from Europe join the Gwardia Ludowa.', 'Ochotnicy z Europy wchodzą do Gwardii Ludowej.'],
        refuse: ['The volunteers go home.', 'Ochotnicy wracają do domów.']}},
  });
  const warIntro = (S, W, id) => { const T = WAR_TEXT[id].intro; return typeof T === 'function' ? T(S, W) : L(T[0], T[1]); };
  const warLine = (S, W, id, choice) => {
    if (id === 'vision' && choice === 'people' && W && !W.kpp_path) {
      return L('The peasants and the soldiers from the villages back us more readily, so our front grows stronger, and our relations with PSL Wyzwolenie improve (+5).',
        'Chłopi i żołnierze ze wsi chętniej nas popierają, więc nasz front rośnie w siłę, a nasze stosunki z PSL „Wyzwolenie” się poprawiają (+5).');
    }
    const T = WAR_TEXT[id][choice];
    return typeof T[2] === 'function' ? T[2](S, W) : L(T[2], T[3]);
  };
  const warResult = (S, W, id, choice) => { const T = WAR_TEXT[id].result[choice]; return typeof T === 'function' ? T(S, W) : L(T[0], T[1]); };
  // Z — 2.09: the ludowcy in the war. After the union the relations with PSL „Wyzwolenie” are those with the Stronnictwo Ludowe; after
  // „Wyzwolenie” joined PPS they are the mood of our own peasants (F3A): a gain of relations calms them and a loss angers them as much. The
  // vision of the Soviet model or of councils angers them (+8) and the people's republic pleases them (−3).
  const PEASANT_VISION = Object.freeze({soviet: 8, councils: 8, people: -3});
  function peasantText(S, text) {
    if (slFormed(S)) return text.replace(/with PSL Wyzwolenie/g, 'with the People’s Party').replace(/z PSL „?Wyzwolenie”?/g, 'ze Stronnictwem Ludowym');
    if (!wyzwolenieJoined(S)) return text;
    return text.replace(/our relations with PSL Wyzwolenie improve \(\+(\d+)\)/g, 'the peasants of PPS are pleased (−$1)')
      .replace(/our relations with PSL Wyzwolenie worsen \(−(\d+)\)/g, 'the discontent of the peasants of PPS rises (+$1)')
      .replace(/, and with PSL Wyzwolenie worsen \(−(\d+)\)/g, ', and the discontent of the peasants of PPS rises (+$1)')
      .replace(/nasze stosunki z PSL „?Wyzwolenie”? się poprawiają \(\+(\d+)\)/g, 'chłopi z PPS są zadowoleni (−$1)')
      .replace(/nasze stosunki z PSL „?Wyzwolenie”? się pogarszają \(−(\d+)\)/g, 'niezadowolenie chłopów z PPS wzrasta (+$1)')
      .replace(/, a z PSL „?Wyzwolenie”? pogarszają \(−(\d+)\)/g, ', a niezadowolenie chłopów z PPS wzrasta (+$1)');
  }
  function warRelation(Q, actor, delta, cause) {
    if (actor === 'psl_wyzwolenie' && wyzwolenieJoined(Q.S)) {
      if (party.peasantsHere(Q.S)) party.factionReaction(Q, 'chlopi', {dissent: -delta}, {id: cause + ':chlopi', kind: 'revolution', reverse: null});
      return;
    }
    government.changeRelation(Q, actor, delta, cause);
  }
  function visionPeasants(S, id, choice) {
    if (id !== 'vision' || !party.peasantsHere(S) || !PEASANT_VISION[choice]) return '';
    const d = PEASANT_VISION[choice];
    return ' ' + (d > 0 ? L('The discontent of the peasants of PPS rises (+' + d + ').', 'Niezadowolenie chłopów z PPS wzrasta (+' + d + ').') :
      L('The peasants of PPS are pleased (' + signed(d) + ').', 'Chłopi z PPS są zadowoleni (' + signed(d) + ').'));
  }
  function warCardView(Q, id) {
    const S = Q.S, W = revOf(S);
    Q.pl_wc_free = W && !W.kpp_path ? 1 : 0;
    Q.pl_wc_intro = warIntro(S, W, id);
    for (const choice of Object.keys(WAR_CARDS[id]).filter(x => x !== 'people_free')) {
      Q['pl_wc_' + choice + '_line'] = costLine(WAR_CARDS[id][choice].cost || 0) + peasantText(S, warLine(S, W, id, choice)) + visionPeasants(S, id, choice);
      Q['pl_wc_' + choice + '_why'] = warCardStatus(Q, id, choice).reason;
    }
  }
  function warCardChoose(Q, id, choice) {
    if (!warCardStatus(Q, id, choice).available) throw new Error('warCardChoose: ' + id + ':' + choice);
    const S = Q.S, W = revOf(S), cause = 'chapter_three:war_' + id + ':' + choice;
    const spec = id === 'vision' && choice === 'people' && !W.kpp_path ? WAR_CARDS.vision.people_free : WAR_CARDS[id][choice];
    W.cards[id] = choice;
    let g = spec.g || 0;
    if (spec.help) { if (W.help) g += REV.g.more_help; else W.help = true; }
    // Z — 2.08 (W2A, W3A): the squads of the KPP join, also as the condition of Moscow; the peasants who fight with us fear them.
    if (spec.kpp_join && !W.kpp_joined) {
      W.kpp_joined = true;
      if (id !== 'kpp_join') {
        const J = WAR_CARDS.kpp_join.accept;
        g += J.g;
        W.influence += J.influence;
        for (const actor of Object.keys(J.relations)) warRelation(Q, actor, J.relations[actor], cause + ':kpp');
      }
      if (W.ludowcy) g += REV.kpp_join.peasants;
      lsiCommunist(Q, LSI.kpp_units, cause);
    }
    // M5, P2: the volunteers from Europe.
    if (id === 'volunteers') {
      const size = volunteersSize(S);
      W.volunteers = {size: size, accepted: !!spec.volunteers};
      if (spec.volunteers) {
        g += REV.volunteers.g[size];
        if (W.help) { g += REV.volunteers.help; W.influence += REV.volunteers.influence; }
      }
    }
    if (spec.lsi) lsiChange(Q, spec.lsi, cause);
    W.mods = round((W.mods || 0) + g, 4);
    W.influence += spec.influence || 0;
    if (spec.sentences) W.sentences = spec.sentences;
    for (const actor of Object.keys(spec.relations || {})) warRelation(Q, actor, spec.relations[actor], cause);
    for (const faction of Object.keys(spec.factions || {})) party.factionReaction(Q, faction, {dissent: spec.factions[faction]}, {id: cause, kind: 'revolution', reverse: null});
    if (visionPeasants(S, id, choice)) party.factionReaction(Q, 'chlopi', {dissent: PEASANT_VISION[choice]}, {id: cause + ':chlopi_vision', kind: 'revolution', reverse: null});
    if (spec.cost) payCash(S, spec.cost);
    S.history.reasons.push({t: Q.time, kind: 'war_card', id: id, choice: choice});
    Q.pl_wc_result = peasantText(S, warResult(S, W, id, choice));
    party.writeMirrors(Q);
    return choice;
  }
  const warCardTitle = (id, choice) => L(WAR_TEXT[id][choice][0], WAR_TEXT[id][choice][1]);
  // W1: during the war the Party deck keeps four cards and the other decks are closed (PolishEngineHooks), and only the events of the war come
  // (PolishRules.nextEvent).
  if (rules.registerCardBlock) rules.registerCardBlock((Q, cardId) => !!Q && !!Q.S && warActive(Q.S) && WAR_PARTY_CARDS.indexOf(cardId) < 0);
  if (rules.registerEventFilter) rules.registerEventFilter((Q, sceneId) => !Q || !Q.S || !warActive(Q.S) || WAR_SCENE_IDS.indexOf(sceneId) >= 0);
  // The top bar during the war.
  function warDisplay(Q) {
    const S = Q.S, W = revOf(S);
    // Z — 2.08 (U4A): after a win with a people's republic the bar shows the Tymczasowy Rząd Ludowy until the election.
    if (W && W.continues === 'people' && S.cabinet && S.cabinet.trl && S.cabinet.status === 'active') {
      return {pm: 'Tymczasowy Rząd Ludowy', cabinet: L('led by ', 'na czele: ') + S.cabinet.pm_name + (W.election ? L('; the constituent assembly elected on ' + rules.dateText(W.election.vote_date),
        '; wybory do konstytuanty ' + rules.dateText(W.election.vote_date)) : ''), stamp: L('in the Rząd Ludowy', 'w Rządzie Ludowym'), detail: ''};
    }
    if (!W || W.status !== 'war') return null;
    return {pm: 'Tymczasowy Rząd Ludowy', cabinet: trlParties(W) + L(', at war with the government of ', ' w wojnie z rządem, na którego czele stoi ') + (S.cabinet && S.cabinet.pm_name ? S.cabinet.pm_name : ''),
      stamp: L('in the Rząd Ludowy', 'w Rządzie Ludowym'), detail: frontWords(W.front)};
  }
  const warMirrors = Q => { Q.pl_war_active = Q.S && warActive(Q.S) ? 1 : 0; return Q.pl_war_active; };
  // Z — 2.08 (U5A, P6A): „Co z ludźmi sanacji?” in the month after a win over the cabinet of the sanacja that leaves the chapter going on.
  function sanacjaPeopleDue(Q) {
    const S = Q.S, W = revOf(S);
    return !!W && !!W.continues && W.target === 'camp' && !W.cards.sanacja_people && lateOpen(S) &&
      !!S.politics.due && S.politics.due[REV_SCENES.sanacja_people] === 'sanacja_people';
  }
  const sanacjaPeopleStatus = (Q, choice) => (sanacjaPeopleDue(Q) && (choice === 'trial' || choice === 'amnesty') ? OK : no(''));
  // What they answer for: the arrests of Brest and the camp of Bereza where they happened in this game.
  function sanacjaCrimes(S) {
    const brest = brestHappened(S), bereza = !!(c3Record(S) && c3Record(S).bereza);
    return brest && bereza ? L('Brest and Bereza', 'Brześć i Berezę') : brest ? L('Brest', 'Brześć') : bereza ? L('Bereza', 'Berezę') :
      L('breaking the Constitution', 'łamanie konstytucji');
  }
  function sanacjaPeopleView(Q) {
    const S = Q.S, crimes = sanacjaCrimes(S);
    Q.pl_sp_intro = L('After the victory of the czyn rewolucyjny the ministers, generals and officials of the sanacja are in our hands. The workers demand that they answer for ' + crimes + ', and others say that the new Poland should not begin with revenge.',
      'Po zwycięstwie czynu rewolucyjnego w naszych rękach są ministrowie, generałowie i urzędnicy sanacji. Robotnicy żądają, żeby odpowiedzieli za ' + crimes + ', a inni mówią, że nowa Polska nie powinna zaczynać od zemsty.');
    Q.pl_sp_trial_title = L('We try them for ' + crimes, 'Sądzimy ich za ' + crimes);
    Q.pl_sp_trial_line = costLine(0) + L('The discontent of the Left falls (−3), and the list of the sanacja goes to the election weakened and loses half of its voters.',
      'Niezadowolenie Lewicy PPS spada (−3), a lista sanacji idzie do wyborów osłabiona i traci połowę wyborców.');
    Q.pl_sp_amnesty_line = costLine(0) + L('The discontent of the Centre falls (−3), and democracy grows (+3); the list of the sanacja runs in the election like the others.',
      'Niezadowolenie Centrum PPS spada (−3), a demokracja rośnie (+3); lista sanacji startuje w wyborach jak inne.');
  }
  function sanacjaPeopleChoose(Q, choice) {
    if (!sanacjaPeopleStatus(Q, choice).available) throw new Error('sanacjaPeopleChoose: ' + choice);
    const S = Q.S, W = revOf(S), cause = 'chapter_three:sanacja_people:' + choice;
    W.cards.sanacja_people = choice;
    if (choice === 'trial') {
      react(Q, {factions: {lewica: REV.trial.lewica}}, cause);
      const lost = partyLoses(Q, 'bbwr', REV.trial.bbwr);
      S.history.reasons.push({t: Q.time, kind: 'sanacja_people', choice: choice, bbwr_lost: round(lost, 4)});
      Q.pl_sp_result = L('The leaders of the sanacja stand trial for ' + sanacjaCrimes(S) + '. Their list goes to the election weakened.',
        'Przywódcy sanacji stają przed sądem za ' + sanacjaCrimes(S) + '. Ich lista idzie do wyborów osłabiona.');
    } else {
      react(Q, {factions: {centrum: REV.amnesty.centrum}, democracy: REV.amnesty.democracy}, cause);
      S.history.reasons.push({t: Q.time, kind: 'sanacja_people', choice: choice});
      Q.pl_sp_result = L('We announce an amnesty for the people of the sanacja. Their list runs in the election like the others.',
        'Ogłaszamy amnestię dla ludzi sanacji. Ich lista startuje w wyborach jak inne.');
    }
    party.writeMirrors(Q);
    return choice;
  }

  // ---- Z — 2.07 (the Socialist International in chapter III; the user's decisions of 21–26 XII 2026: M1B, M2 with the third option „Nie
  // nazywamy ich wcale”, M3 with the user's notes on the contacts, M4A) ---------------------------------------------------------------------
  // The relations of PPS with the Labour and Socialist International are a hidden value (M1B), 0–100: 50 at the start of chapter III, +5 after
  // calling the rule of Piłsudski fascism at the congress of 1928 and −10 after defending his cabinet there. The congress of Vienna (25 VII –
  // 1 VIII 1931) asks what the rule of the camp is; the yearly card „Międzynarodówka” of the Party deck pays the dues or builds a contact with
  // the socialists of one country, each giving PPS something of its own. The money from Moscow found out by the press (−5), the condemnation of
  // the Soviet model (+5, once), the revolution with the communists (−20) and, from 2.08, the squads of the KPP taken in during a war (−10)
  // change it too (M4A). All values are game values (P; PL-CARDS-2.07).
  const LSI = Object.freeze({start: 50, congress_1928: Object.freeze({fascism: 5, dictatorship: 0, defend: -10}), ussr: 5, moscow_press: -5,
    revolution: -20, kpp_units: -10, dues: 8, contact: 3, cost: 1, rest: 12, from: C3_START + 1, none_centrum: -2, underground: 0.75, austrian: 1.1, refugees: 50,
    refugees_right: 2, nordic: 5, belgium: {credibility: 3, centrum: -2}, britain: 3,
    vienna: Object.freeze({from: rules.timeOf(1931, 7), to: rules.timeOf(1931, 9)}),
    // The debate on the united front, XI 1934; from then on the dealings with the communists no longer change the relations.
    front: Object.freeze({from: rules.timeOf(1934, 11), to: rules.timeOf(1935, 1)})});
  function lsiState(S) {
    if (!S || !S.actors) return null;
    if (!S.actors.lsi) {
      const c28 = S.chapter_two && S.chapter_two.events && S.chapter_two.events.lsi;
      const start = LSI.start + (c28 && LSI.congress_1928[c28.choice] !== undefined ? LSI.congress_1928[c28.choice] : 0);
      S.actors.lsi = {relation: start, start: start, log: [], ussr_bonus: false, vienna: null, contacts: [], card: {cycle: 0, rest_until: 0, offer: null}};
    }
    return S.actors.lsi;
  }
  const lsiRelation = S => { const X = S && S.actors && S.actors.lsi; return X ? X.relation : LSI.start; };
  const lsiHas = (S, id) => { const X = S && S.actors && S.actors.lsi; return !!X && X.contacts.some(c => c.id === id); };
  function lsiChange(Q, delta, cause) {
    const X = lsiState(Q.S);
    if (!X || !delta) return X ? X.relation : null;
    const before = X.relation;
    X.relation = clip(X.relation + delta, 0, 100);
    X.log.push({t: Q.time, delta: round(X.relation - before, 2), cause: cause});
    return X.relation;
  }
  // Z — 2.07 (the user's note of 26 XII 2026): from the debate of XI 1934 the International lets each party decide on a united front with the
  // communists, so the dealings with them (the money from Moscow, the revolution, the squads of the KPP) no longer change the relations.
  const frontOpen = (S, t) => t >= LSI.front.from;
  const lsiCommunist = (Q, delta, cause) => (frontOpen(Q.S, Q.time) ? lsiRelation(Q.S) : lsiChange(Q, delta, cause));
  // Fewer people leave a broken Milicja or a party after a lost revolution when the German socialists in exile taught us to work underground.
  const softerKeep = (S, keep) => (lsiHas(S, 'germany') ? 1 - (1 - keep) * LSI.underground : keep);
  // The month: the condemnation of the Soviet model counts once, also when it came before chapter III.
  function lsiSettle(Q, t) {
    const S = Q.S;
    if (!S.chapter || rules.chapterNumber(S) < 3 || !c3Record(S)) return null;
    const X = lsiState(S);
    if (!X.ussr_bonus && ussrCondemned(S)) { X.ussr_bonus = true; lsiChange(Q, LSI.ussr, 'ussr_condemned:t' + t); }
    return X;
  }

  // M2: the congress of Vienna, VII 1931 (the first month from VII to IX 1931 while the camp governs).
  const VIENNA = Object.freeze({
    dictatorship: {lsi: 5, factions: {centrum: -1}},
    fascism: {lsi: 10, relation: -5, factions: {lewica: -3}},
    silent: {lsi: -3},
  });
  function viennaDue(Q) {
    const S = Q && Q.S;
    if (!S || !campRuleThree(Q) || Q.time < LSI.vienna.from || Q.time > LSI.vienna.to) return false;
    const X = S.actors && S.actors.lsi;
    return !(X && X.vienna);
  }
  const viennaStatus = (Q, choice) => (viennaDue(Q) && VIENNA[choice] ? OK : no(''));
  const brestHappened = S => { const a = S.chapter_two && S.chapter_two.events && S.chapter_two.events.arrests; return !!a && !!a.happened; };
  function viennaView(Q) {
    Q.pl_lv_intro = brestHappened(Q.S) ?
      L('In July 1931 the Labour and Socialist International meets at its congress in Vienna. The socialists of other countries ask whether the rule of the camp of Piłsudski, which locked up the deputies of the opposition in Brest, is already fascism. The delegates of PPS must answer.',
        'W lipcu 1931 roku Socjalistyczna Międzynarodówka Robotnicza obraduje na kongresie w Wiedniu. Socjaliści z innych krajów pytają, czy rządy sanacji, która uwięziła posłów opozycji w Brześciu, to już faszyzm. Delegaci PPS muszą odpowiedzieć.') :
      L('In July 1931 the Labour and Socialist International meets at its congress in Vienna. The socialists of other countries ask whether the rule of the camp of Piłsudski is already fascism. The delegates of PPS must answer.',
        'W lipcu 1931 roku Socjalistyczna Międzynarodówka Robotnicza obraduje na kongresie w Wiedniu. Socjaliści z innych krajów pytają, czy rządy sanacji to już faszyzm. Delegaci PPS muszą odpowiedzieć.');
  }
  function viennaChoose(Q, choice) {
    if (!viennaStatus(Q, choice).available) throw new Error('viennaChoose: ' + choice);
    const S = Q.S, e = VIENNA[choice], cause = 'chapter_three:lsi_vienna:' + choice;
    const X = lsiState(S);
    react(Q, {relation: e.relation, factions: e.factions}, cause);
    lsiChange(Q, e.lsi, cause);
    X.vienna = {choice: choice, t: Q.time};
    S.history.reasons.push({t: Q.time, kind: 'lsi_vienna', choice: choice});
    Q.pl_lv_result = ({
      dictatorship: L('The delegates of PPS say that Poland is ruled by a dictatorship. The socialists of Europe hear a clear answer.',
        'Delegaci PPS mówią, że w Polsce rządzi dyktatura. Socjaliści Europy słyszą jasną odpowiedź.'),
      fascism: L('The delegates of PPS call the rule of the camp fascism. The socialists of Europe stand by us, and the camp will not forget it.',
        'Delegaci PPS nazywają rządy sanacji faszyzmem. Socjaliści Europy stają po naszej stronie, a sanacja tego nie zapomni.'),
      silent: L('The delegates of PPS give no name to the rule of the camp. The camp has no reason to attack us, but the socialists of Europe are disappointed.',
        'Delegaci PPS nie nazywają rządów sanacji wcale. Sanacja nie ma powodu, żeby nas atakować, ale socjaliści Europy są rozczarowani.'),
    })[choice];
    party.writeMirrors(Q);
    return X.vienna;
  }

  // The debate on the united front (the user's note of 26 XII 2026): in XI 1934 the bodies of the International debate whether its parties may
  // make united fronts with the communists; PPS votes for, against or abstains. The majority lets each party decide (as in November 1934), so
  // the vote of PPS changes only its own relations, and from then on the dealings with the communists no longer count.
  const FRONT_VOTE = Object.freeze({
    for: {relations: {kpp: 5}, factions: {lewica: -3, centrum: 3}},
    against: {relations: {kpp: -5}, factions: {centrum: -3, lewica: 3}},
    abstain: {},
  });
  function frontDue(Q) {
    const S = Q && Q.S, r = c3Record(S);
    if (!S || !thirdChapter(S) || S.chapter.status !== 'active' || !r || !r.opening_seen || government.formationPending(Q)) return false;
    if (Q.time < LSI.front.from || Q.time > LSI.front.to) return false;
    const X = S.actors && S.actors.lsi;
    return !(X && X.front);
  }
  const frontStatus = (Q, choice) => (frontDue(Q) && FRONT_VOTE[choice] ? OK : no(''));
  function frontView(Q) {
    Q.pl_lf_intro = L('In November 1934 the bodies of the Labour and Socialist International debate the united front with the communists. Until now the International advised its parties against such agreements, but in July the French socialists signed a pact of unity of action with the communists. The delegates of PPS must vote.',
      'W listopadzie 1934 roku władze Socjalistycznej Międzynarodówki Robotniczej debatują o jednolitym froncie z komunistami. Dotąd Międzynarodówka odradzała swoim partiom takie porozumienia, ale w lipcu francuscy socjaliści podpisali z komunistami pakt o jedności działania. Delegaci PPS muszą zagłosować.');
  }
  function frontChoose(Q, choice) {
    if (!frontStatus(Q, choice).available) throw new Error('frontChoose: ' + choice);
    const S = Q.S, X = lsiState(S), cause = 'chapter_three:lsi_front:' + choice;
    react(Q, FRONT_VOTE[choice], cause);
    X.front = {choice: choice, t: Q.time};
    S.history.reasons.push({t: Q.time, kind: 'lsi_front', choice: choice});
    Q.pl_lf_result = ({
      for: L('The delegates of PPS vote for the united front. The Left is pleased, the Centre protests, and the KPP takes it kindly.',
        'Delegaci PPS głosują za jednolitym frontem. Lewica jest zadowolona, Centrum protestuje, a KPP przyjmuje to życzliwie.'),
      against: L('The delegates of PPS vote against the united front. The Centre is pleased, the Left protests, and the KPP accuses us of splitting the working class.',
        'Delegaci PPS głosują przeciw jednolitemu frontowi. Centrum jest zadowolone, Lewica protestuje, a KPP oskarża nas o rozbijanie klasy robotniczej.'),
      abstain: L('The delegates of PPS abstain. The party does not have to quarrel over it.', 'Delegaci PPS wstrzymują się od głosu. Partia nie musi się o to spierać.'),
    })[choice] + ' ' + L('The majority of the International decides that each party will decide for itself on a common front with the communists. From now on our cooperation with the communists does not harm our standing among the socialists of Europe.',
      'Większość Międzynarodówki postanawia, że każda partia sama zdecyduje o wspólnym froncie z komunistami. Od teraz nasza współpraca z komunistami nie psuje stosunków z socjalistami Europy.');
    party.writeMirrors(Q);
    return X.front;
  }

  // M3: the yearly card „Międzynarodówka” of the Party deck: the dues, one contact with the socialists of another country (different each year,
  // never repeated, some only from or until a date; the user's note of 26 XII 2026: one contact a card) or nothing. Each paid option costs a
  // resource and the decision of the month.
  const brestAhead = S => {
    const r = c3Record(S), a = S.chapter_two && S.chapter_two.events && S.chapter_two.events.arrests;
    return !!r && !r.brest_trial && !r.amnesty && !!a && !!a.happened && a.pps_mode === 'opposition' && !a.freed;
  };
  const LSI_CONTACTS = Object.freeze([
    {id: 'austria_learn', ok: (S, t) => t < rules.timeOf(1934, 2) && militiaAlive(S)},
    {id: 'austria_refugees', ok: (S, t) => t >= rules.timeOf(1934, 2) && militiaAlive(S) && ppsMember(S),
      why: L('Only while PPS sits in the cabinet.', 'Tylko gdy PPS jest w rządzie.')},
    {id: 'nordic', ok: (S, t) => t >= rules.timeOf(1933, 1)},
    {id: 'belgium', ok: (S, t) => t >= rules.timeOf(1934, 1)},
    {id: 'britain', ok: S => !!S.unions && !!S.unions.industry},
    {id: 'czech', ok: (S, t) => t < rules.timeOf(1933, 10) && brestAhead(S)},
    {id: 'germany', ok: (S, t) => t >= rules.timeOf(1933, 3)},
  ]);
  const LSI_CONTACT_TEXT = Object.freeze({
    austria_learn: [['We learn from the Austrian socialists how to organise workers’ squads', 'Uczymy się od socjalistów austriackich organizowania oddziałów robotniczych'],
      ['The Austrian socialists have workers’ squads of their own, the Republican Defence League. After this lesson the Milicja fights a little more effectively in every clash.',
        'Socjaliści austriaccy mają własne oddziały robotnicze, Republikański Związek Obrony. Po tej nauce Milicja walczy trochę skuteczniej w każdym starciu.'],
      ['Our instructors come back from Vienna, and the Milicja fights a little more effectively.', 'Nasi instruktorzy wracają z Wiednia, a Milicja walczy trochę skuteczniej.']],
    austria_refugees: [['We take in the socialists fleeing Austria', 'Przyjmujemy socjalistów uciekających z Austrii'],
      ['About 50 people who fought in Austria in February 1934 join the Milicja; the agitation of the right grows (+2).',
        'Do Milicji dołącza około 50 ludzi, którzy walczyli w Austrii w lutym 1934 roku; wzburzenie prawicy rośnie (+2).'],
      ['Austrian socialists who fought in February 1934 find shelter with us and join the Milicja. The right protests against the foreigners.',
        'Austriaccy socjaliści, którzy walczyli w lutym 1934 roku, znajdują u nas schronienie i wstępują do Milicji. Prawica protestuje przeciw obcym.']],
    nordic: [['We learn from the Scandinavian social democrats how to reach agreement with the peasant parties', 'Uczymy się od skandynawskich socjaldemokratów porozumienia z partiami chłopskimi'],
      ['In 1933 the social democrats of Denmark and Sweden made agreements with the peasant parties against the crisis. Our relations with PSL „Wyzwolenie” improve (+5).',
        'W 1933 roku socjaldemokraci w Danii i Szwecji zawarli umowy z partiami chłopskimi przeciw kryzysowi. Nasze stosunki z PSL „Wyzwolenie” się poprawiają (+5).'],
      ['We propose to the peasant parties a common programme against the crisis on the Scandinavian model, and PSL „Wyzwolenie” listens to us more willingly.',
        'Proponujemy ludowcom wspólny program przeciw kryzysowi na wzór skandynawski, a PSL „Wyzwolenie” chętniej nas słucha.']],
    belgium: [['The Belgian socialists advise us on drawing up a plan against the crisis', 'Belgijscy socjaliści doradzają w formułowaniu planu przeciw kryzysowi'],
      ['In December 1933 the Belgian socialists adopted their Labour Plan. Our plan sounds more serious, so our credibility grows (+3) and the discontent of the Centre falls (−2).',
        'W grudniu 1933 roku socjaliści belgijscy przyjęli swój Plan Pracy. Nasz plan brzmi poważniej, więc wiarygodność rośnie (+3), a niezadowolenie Centrum spada (−2).'],
      ['With the advice of the Belgian socialists PPS draws up its own plan against the crisis. More people take our programme seriously.',
        'Z pomocą belgijskich socjalistów PPS przygotowuje własny plan walki z kryzysem. Więcej ludzi traktuje nasz program poważnie.']],
    britain: [['The British trade unionists share their experience', 'Brytyjscy związkowcy dzielą się doświadczeniem'],
      ['Our union in industry reaches more workers (reach +3).', 'Nasz związek w przemyśle dociera do większej liczby robotników (zasięg +3).'],
      ['Our organisers learn from the British trade unionists, and our union in industry reaches more workers.',
        'Nasi organizatorzy uczą się od brytyjskich związkowców, a nasz związek w przemyśle dociera do większej liczby robotników.']],
    czech: [['We agree with the Czechoslovak socialists on mutual help in case of political persecution', 'Uzgadniamy z socjalistami czechosłowackimi wzajemną pomoc w wypadku prześladowań politycznych'],
      ['If our leaders leave the country after the verdict of the Brest trial, the Czechoslovak socialists will take them in, and we will lose no credibility for it.',
        'Jeśli po wyroku w procesie brzeskim nasi przywódcy wyjadą z kraju, przyjmą ich czechosłowaccy socjaliści, a my nie stracimy za to wiarygodności.'],
      ['We agree with the Czechoslovak socialists to help each other in case of persecution. If our leaders have to leave the country, they will find shelter in Czechoslovakia.',
        'Uzgadniamy z czechosłowackimi socjalistami, że w razie prześladowań pomożemy sobie nawzajem. Gdyby nasi przywódcy musieli wyjechać z kraju, znajdą schronienie w Czechosłowacji.']],
    germany: [['We help the German socialists in exile', 'Pomagamy niemieckim socjalistom na wygnaniu'],
      ['They teach us to work underground: when the Milicja is broken or we lose a revolution, fewer people leave us.',
        'Uczą nas pracy w podziemiu: gdy Milicja zostanie rozbita albo przegramy rewolucję, mniej ludzi od nas odejdzie.'],
      ['We help the German socialists who fled Hitler, and they teach our people how to work underground.',
        'Pomagamy niemieckim socjalistom, którzy uciekli przed Hitlerem, a oni uczą naszych ludzi pracy w podziemiu.']],
  });
  const contactSpec = id => LSI_CONTACTS.find(c => c.id === id) || null;
  function lsiCardAvailable(Q) {
    const S = Q && Q.S;
    if (!S || !S.chapter || S.chapter.status !== 'active' || rules.chapterNumber(S) < 3 || government.formationPending(Q)) return false;
    const r = c3Record(S);
    if (lateChapter(S) && !lateOpen(S)) return false;
    const X = S.actors && S.actors.lsi;
    return Q.time >= Math.max(LSI.from, X ? X.card.rest_until || 0 : 0);
  }
  // The contact of this year: drawn once per cycle from those not yet made and possible now.
  function lsiOffer(Q) {
    const S = Q.S, X = lsiState(S), C = X.card, t = Q.time;
    if (C.offer && C.offer.cycle === C.cycle) return C.offer.ids;
    const pool = LSI_CONTACTS.filter(c => !lsiHas(S, c.id) && c.ok(S, t)).map(c => c.id);
    const ids = [];
    while (pool.length && ids.length < 1) ids.push(pool.splice(Math.floor(rules.roll(S, 'lsi_contact:' + C.cycle + ':' + ids.length) * pool.length), 1)[0]);
    C.offer = {cycle: C.cycle, ids: ids, t: t};
    return ids;
  }
  function lsiCardStatus(Q, option) {
    if (!lsiCardAvailable(Q)) return no(L('The card is closed.', 'Karta jest zamknięta.'));
    if (option === 'none') return OK;
    if (option !== 'dues' && option !== 'c1') return no(L('Unknown option.', 'Nieznana opcja.'));
    if (option !== 'dues') {
      const id = lsiOffer(Q)[0], spec = id ? contactSpec(id) : null;
      if (!spec) return no('');
      if (!spec.ok(Q.S, Q.time)) return no(spec.why || L('Not possible now.', 'Teraz to niemożliwe.'));
    }
    if (Q.S.party_orgs.cash + 1e-9 < LSI.cost) return no(needsCash(LSI.cost));
    return rules.mainActionAvailable(Q) ? OK : no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
  }
  function lsiCardView(Q) {
    const ids = lsiOffer(Q);
    Q.pl_lsi_dues_line = costLine(LSI.cost) + L('The socialists of Europe are clearly more friendly to us.', 'Socjaliści Europy są nam wyraźnie przychylniejsi.');
    Q.pl_lsi_dues_why = lsiCardStatus(Q, 'dues').reason;
    ['c1'].forEach((slot, i) => {
      const id = ids[i], T = id ? LSI_CONTACT_TEXT[id] : null;
      Q['pl_lsi_' + slot + '_show'] = T ? 1 : 0;
      Q['pl_lsi_' + slot + '_title'] = T ? L(T[0][0], T[0][1]) : '';
      Q['pl_lsi_' + slot + '_line'] = T ? costLine(LSI.cost) + L(T[1][0], T[1][1]) : '';
      Q['pl_lsi_' + slot + '_why'] = T ? lsiCardStatus(Q, slot).reason : '';
    });
    Q.pl_lsi_none_line = costLine(0) + L('We spend no money abroad, so the discontent of the Centre falls (−2). The card comes back in a year.',
      'Nie wydajemy pieniędzy za granicą, więc niezadowolenie Centrum spada (−2). Karta wraca za rok.');
  }
  function lsiContactApply(Q, id, cause) {
    const S = Q.S;
    if (id === 'austria_learn') S.militia.austrian = {t: Q.time};
    else if (id === 'austria_refugees') { S.militia.strength += LSI.refugees; rightMove(Q, LSI.refugees_right, cause); }
    else if (id === 'nordic') government.changeRelation(Q, 'psl_wyzwolenie', LSI.nordic, cause);
    else if (id === 'belgium') {
      government.changeCredibility(Q, cause, LSI.belgium.credibility, 'lsi');
      party.factionReaction(Q, 'centrum', {dissent: LSI.belgium.centrum}, {id: cause + ':centrum', kind: 'lsi', reverse: null});
    } else if (id === 'britain') S.unions.industry.reach = clip((S.unions.industry.reach || 0) + LSI.britain, 0, 100);
  }
  function lsiCardChoose(Q, option) {
    const status = lsiCardStatus(Q, option);
    if (!status.available) throw new Error('lsiCardChoose: ' + option + (status.reason ? ': ' + status.reason : ''));
    const S = Q.S, X = lsiState(S), t = Q.time, cause = 'chapter_three:lsi_card:' + option + ':t' + t;
    let text;
    if (option === 'none') {
      party.factionReaction(Q, 'centrum', {dissent: LSI.none_centrum}, {id: cause + ':centrum', kind: 'lsi', reverse: null});
      text = L('This year we do not deal with the International. The Centre is glad that the money stays at home.',
        'W tym roku nie zajmujemy się Międzynarodówką. Centrum cieszy się, że pieniądze zostają w kraju.');
    } else {
      rules.commitMainAction(Q, 'party.international', {option: option});
      payCash(S, LSI.cost);
      if (option === 'dues') {
        lsiChange(Q, LSI.dues, cause);
        text = L('We pay our dues to the International and send our delegates to its meetings. The socialists of Europe count on us more.',
          'Płacimy składki Międzynarodówce i wysyłamy delegatów na jej posiedzenia. Socjaliści Europy bardziej na nas liczą.');
      } else {
        const id = lsiOffer(Q)[0];
        lsiContactApply(Q, id, cause);
        lsiChange(Q, LSI.contact, cause);
        X.contacts.push({id: id, t: t});
        text = L(LSI_CONTACT_TEXT[id][2][0], LSI_CONTACT_TEXT[id][2][1]);
      }
    }
    X.card = {cycle: X.card.cycle + 1, rest_until: t + LSI.rest, offer: null, last: {option: option, t: t}};
    S.history.reasons.push({t: t, kind: 'lsi_card', option: option});
    party.writeMirrors(Q);
    Q.pl_lsi_result = text;
    return text;
  }

  // ---- Z — 2.09 (the user's decisions L1A, L2A, L3A with the note, L4 and F1A–F6A of 26 XII 2026): the peasant parties unite -----------
  // Historically PSL „Piast”, PSL „Wyzwolenie” and the Stronnictwo Chłopskie merged into the Stronnictwo Ludowe on 15 III 1931 (PL-CARDS-2.09).
  // In the game they unite from III 1931 in the first month in which neither of them sits in a cabinet or backs one from outside (L2A). The two
  // parties stay in the code and act as one (L1A): one club on the top bar and in the hemicycle, one list at an election, one relation with PPS
  // (PolishGovernment.changeRelation) and a cabinet only with both. A weak PPS in opposition (fewer than 50 MPs) that went to the last election
  // with „Wyzwolenie” and has relations of 75 or more with it may instead offer „Wyzwolenie” to join PPS, which keeps its name (alternate history,
  // L3A with the user's note): the MPs of „Wyzwolenie” join our club as the faction „Chłopi”, PPS takes two thirds of its voters and „Piast” the
  // rest, 15% of our workers go to the KPP, and „Piast” goes on alone, without the Stronnictwo Ludowe. Game values (P; PL-CARDS-2.09).
  const SL_FROM = rules.timeOf(1931, 3);
  const SL_PARTIES = Object.freeze(['psl_wyzwolenie', 'psl_piast']);
  const PPLP = Object.freeze({seats: 50, relation: 75, voters: 2 / 3, kpp_workers: 0.15, lewica: -2, left_relation: -15});
  // L4: the Stronnictwo Ludowe takes part in an armed rising with relations of 70 or more.
  const SL_JOIN = 70;
  // The month of the faction „Chłopi” (F3A, F5A): the worker-peasant pole calms it and the pole of the towns angers it (1 a month), good relations
  // with „Piast” (60 or more) calm it and bad ones (below 30) anger it (0.5 a month), and it pushes the scale of the base towards the
  // worker-peasant pole (0.5 a month, two thirds of what an announced line gives).
  const PEASANT_MONTH = Object.freeze({line: 1, piast_good: 60, piast_bad: 30, piast: 0.5, push: 0.5});
  const SL_TEXT = Object.freeze(['PSL “Piast”, PSL “Wyzwolenie” and the Peasant Party unite into one party, the People’s Party (Stronnictwo Ludowe). From now on it has one club in the Sejm and one list at an election, we have one relation with it, and it enters a cabinet only as a whole.',
    'PSL „Piast”, PSL „Wyzwolenie” i Stronnictwo Chłopskie łączą się w jedną partię, Stronnictwo Ludowe. Odtąd ma ono jeden klub w Sejmie i jedną listę w wyborach, my mamy z nim jedne stosunki, a do rządu wchodzi tylko w całości.']);
  const peasantsOf = S => (S && S.chapter_three ? S.chapter_three.peasants || null : null);
  const slFormed = S => { const p = peasantsOf(S); return !!p && p.status === 'sl'; };
  const pplpFormed = S => { const p = peasantsOf(S); return !!p && p.status === 'pplp'; };
  // „Wyzwolenie” is inside PPS until some of its peasants leave PPS again (F4A).
  const wyzwolenieJoined = S => pplpFormed(S) && !peasantsOf(S).restored_at;
  function backsCabinet(S, id) {
    const c = S.cabinet;
    return !!c && c.status === 'active' && (c.party === id || (c.partner_ids || []).indexOf(id) >= 0 || (c.supporter_ids || []).indexOf(id) >= 0);
  }
  // The month `t` in which the peasant parties can unite (or „Wyzwolenie” join PPS).
  function peasantsReady(Q, t) {
    const S = Q.S, r = c3Record(S);
    return !!r && thirdChapter(S) && S.chapter.status === 'active' && !!r.opening_seen && !r.peasants && t >= SL_FROM && !warActive(S) &&
      !government.formationPending(Q) && SL_PARTIES.every(id => clubOf(S, id) > 0 && !backsCabinet(S, id));
  }
  function wentWithWyzwolenie(Q) {
    const last = (Q.sejm_results || []).slice(-1)[0];
    return !!last && (last.lists || []).some(l => (l.members || []).indexOf('pps') >= 0 && (l.members || []).indexOf('psl_wyzwolenie') >= 0);
  }
  const pplpReady = Q => clubOf(Q.S, 'pps') < PPLP.seats && ppsMode(Q.S) === 'opposition' && wentWithWyzwolenie(Q) &&
    (Q.S.actors.relations.psl_wyzwolenie || 0) >= PPLP.relation;
  const peasantsCardDue = Q => peasantsReady(Q, Q.time) && pplpReady(Q);
  function formSL(Q, t) {
    const S = Q.S, r = c3Record(S), R = S.actors.relations;
    const w = clubOf(S, 'psl_wyzwolenie'), p = clubOf(S, 'psl_piast');
    const value = w + p > 0 ? (R.psl_wyzwolenie * w + R.psl_piast * p) / (w + p) : (R.psl_wyzwolenie + R.psl_piast) / 2;
    r.peasants = {status: 'sl', t: t};
    government.peasantsUnite(Q, round(value, 2));
    S.history.reasons.push({t: t, kind: 'peasants_united', relation: round(value, 2)});
    return r.peasants;
  }
  // L3A: „Wyzwolenie” joins PPS.
  function joinWyzwolenie(Q) {
    const S = Q.S, t = Q.time, r = c3Record(S), electorate = globalThis.PolishElectorate;
    government.syncRelations(Q);
    const seats = clubOf(S, 'psl_wyzwolenie');
    for (const club of S.parliament.clubs) if (club.id === 'psl_wyzwolenie') club.seats = 0;
    const gained = {};
    let won = 0, lost = 0, mass = 0;
    if (electorate && S.society && Array.isArray(S.society.cells)) {
      for (const cell of S.society.cells) {
        const ours = (cell.propensity.psl_wyzwolenie || 0) * PPLP.voters;
        const got = electorate.transfer(cell, 'psl_wyzwolenie', 'pps', ours);
        electorate.transfer(cell, 'psl_wyzwolenie', 'psl_piast', cell.propensity.psl_wyzwolenie || 0);
        gained[cell.id] = round(got, 6);
        won += cell.mass * got;
        if (cell.class_id === 'workers') lost += cell.mass * electorate.transfer(cell, 'pps', 'kpp', cell.propensity.pps * PPLP.kpp_workers);
        mass += cell.mass;
      }
      electorate.writeClassMirrors(Q);
      electorate.recomputeSupport(Q);
    }
    r.peasants = {status: 'pplp', t: t, seats: seats, parliament_id: Q.sejm_parliament ? Q.sejm_parliament.id : null, gained: gained, strength0: 0,
      restored_at: null, voters: round(mass > 0 ? won / mass : 0, 4), kpp: round(mass > 0 ? lost / mass : 0, 4)};
    const f = party.createPeasants(Q, seats);
    r.peasants.strength0 = f ? f.strength : 0;
    S.history.reasons.push({t: t, kind: 'wyzwolenie_joined', seats: seats, voters: r.peasants.voters, kpp: r.peasants.kpp});
    return seats;
  }
  // F4A: the peasants who leave PPS (a split or a purge, PolishParty.applyDeparture) restore PSL „Wyzwolenie” and take back the voters it brought,
  // as many as the part of the faction that leaves; its relations with us worsen (−15).
  function peasantsDepart(Q, departing) {
    const S = Q.S, p = peasantsOf(S), electorate = globalThis.PolishElectorate;
    if (!p || p.status !== 'pplp' || !electorate || !S.society) return 0;
    const share = p.strength0 > 0 ? clip(departing / p.strength0, 0, 1) : 1;
    let moved = 0, mass = 0;
    for (const cell of S.society.cells) {
      const want = (p.gained[cell.id] || 0) * share;
      const got = electorate.transfer(cell, 'pps', 'psl_wyzwolenie', Math.min(want, cell.propensity.pps || 0));
      p.gained[cell.id] = round(Math.max(0, (p.gained[cell.id] || 0) - got), 6);
      moved += cell.mass * got;
      mass += cell.mass;
    }
    p.strength0 = Math.max(0, p.strength0 - departing);
    if (!p.restored_at) p.restored_at = Q.time;
    government.changeRelation(Q, 'psl_wyzwolenie', PPLP.left_relation, 'chapter_three:peasants_left:t' + Q.time);
    S.history.reasons.push({t: Q.time, kind: 'wyzwolenie_restored', voters: round(mass > 0 ? moved / mass : 0, 4)});
    return moved;
  }
  // The MPs of „Wyzwolenie” who sit in our club now, for the seats of the parliament they joined (the display of the top bar and the State tab).
  function pplpSeats(S, parliamentId) {
    const p = peasantsOf(S);
    if (!p || p.status !== 'pplp' || p.parliament_id !== parliamentId) return 0;
    return Math.max(0, p.seats - clubOf(S, 'psl_wyzwolenie'));
  }
  function peasantsView(Q) {
    const first = Q.time <= SL_FROM;
    Q.pl_c3u_intro = L((first ? 'In March 1931' : 'This month') + ' PSL “Piast”, PSL “Wyzwolenie” and the Peasant Party agree to unite into one party, the People’s Party. ' +
      '“Wyzwolenie” went to the last election with us and is close to us, so we can offer it instead to join PPS and build one party of the workers and the peasants.',
      (first ? 'W marcu 1931 r.' : 'W tym miesiącu') + ' PSL „Piast”, PSL „Wyzwolenie” i Stronnictwo Chłopskie uzgadniają połączenie w jedną partię, Stronnictwo Ludowe. ' +
      '„Wyzwolenie” szło z nami do ostatnich wyborów i jest nam bliskie, więc możemy zamiast tego zaproponować mu wejście do PPS i jedną partię robotników i chłopów.');
  }
  const peasantsStatus = (Q, choice) => (peasantsCardDue(Q) && (choice === 'join' || choice === 'sl') ? OK : no(''));
  function peasantsChoose(Q, choice) {
    if (!peasantsStatus(Q, choice).available) throw new Error('peasantsChoose: ' + choice);
    const S = Q.S, t = Q.time;
    let text;
    if (choice === 'sl') {
      formSL(Q, t);
      party.factionReaction(Q, 'lewica', {dissent: PPLP.lewica}, {id: 'chapter_three:peasants:sl', kind: 'chapter_three', reverse: null});
      text = L(SL_TEXT[0] + ' PPS stays a workers’ party, and the Left of PPS is pleased.', SL_TEXT[1] + ' PPS zostaje partią robotniczą, a Lewica PPS jest z tego zadowolona.');
    } else {
      const seats = joinWyzwolenie(Q);
      text = L('“Wyzwolenie” accepts and joins PPS, which keeps its name. ' + seats + (seats === 1 ? ' MP joins' : ' MPs join') + ' our club and, with the activists of “Wyzwolenie”, form the faction of the peasants in the party. Some of our workers take it as a betrayal of the workers’ party and go over to the KPP, and “Piast” goes on alone.',
        '„Wyzwolenie” przyjmuje propozycję i wchodzi do PPS, która zachowuje swoją nazwę. Do naszego klubu przechodzi ' + seats + ' ' + rules.plural(seats, 'poseł', 'posłów', 'posłów') +
        ', którzy razem z działaczami „Wyzwolenia” tworzą w partii frakcję chłopów. Część naszych robotników uważa to za zdradę partii robotniczej i przechodzi do KPP, a „Piast” działa dalej sam.');
    }
    S.history.reasons.push({t: t, kind: 'peasants_choice', choice: choice});
    party.writeMirrors(Q);
    Q.pl_c3u_result = text;
    return c3Record(S).peasants;
  }
  // Once a month: the union of the peasant parties when PPS has no choice to make, and the month of the faction „Chłopi”.
  function peasantsSettle(Q, t) {
    const S = Q.S, r = c3Record(S);
    if (!r) return null;
    if (peasantsReady(Q, t + 1) && !pplpReady(Q)) {
      formSL(Q, t + 1);
      notice(S, t + 1, SL_TEXT[0], SL_TEXT[1]);
    }
    peasantsMonth(Q, t);
    return r.peasants || null;
  }
  function peasantsMonth(Q, t) {
    const S = Q.S, p = peasantsOf(S);
    if (!p || p.status !== 'pplp') return;
    // While „Wyzwolenie” is part of PPS, the voters still left under its name come over to PPS.
    const electorate = globalThis.PolishElectorate;
    if (!p.restored_at && electorate && S.society) {
      let any = false;
      for (const cell of S.society.cells) {
        if (!((cell.propensity.psl_wyzwolenie || 0) > 0)) continue;
        electorate.transfer(cell, 'psl_wyzwolenie', 'pps', cell.propensity.psl_wyzwolenie);
        any = true;
      }
      if (any) { electorate.writeClassMirrors(Q); electorate.recomputeSupport(Q); }
    }
    if (!party.peasantsHere(S)) return;
    const f = S.actors.pps.factions.chlopi, piast = S.actors.relations.psl_piast || 0;
    let d = 0;
    if (rules.profileActive(S, 'worker_peasant')) d -= PEASANT_MONTH.line;
    if (rules.profileActive(S, 'urban')) d += PEASANT_MONTH.line;
    if (piast >= PEASANT_MONTH.piast_good) d -= PEASANT_MONTH.piast;
    else if (piast < PEASANT_MONTH.piast_bad) d += PEASANT_MONTH.piast;
    if (d) f.dissent = clip(f.dissent + d, 0, 99);
    rules.seedProfile(Q, 'worker_peasant', PEASANT_MONTH.push, 'peasants_faction');
    party.writeMirrors(Q);
  }
  // L1A: at an election the Stronnictwo Ludowe stands on one list, unless its parties are on a joint list with PPS (PolishInstitutions).
  function peasantsAlliances(S, electionId, alliances) {
    if (!slFormed(S) || (alliances || []).some(a => a.members.some(m => SL_PARTIES.indexOf(m) >= 0))) return [];
    return [{id: 'sl_' + electionId, name: 'The People’s Party', name_pl: 'Stronnictwo Ludowe', members: SL_PARTIES.slice(), merged: true}];
  }

  // ---- Z — 2.09 (the user's decisions P1A with the note, P2, P3B and P4A of 26 XII 2026): the industrialists offer a pact -------------------
  // Alternate history: once, between I 1932 and XII 1933, to a PPS in opposition with a reformist line that has called no strike for a year, while
  // the industrialists are calm, our main opponent is not capital and the great landowners, and no tax on wealth or on high incomes is in force or
  // before the Sejm (P1A and the user's note: good relations with the industrialists and a soft line towards capital). With the pact the party
  // gets 2 resources every half year (P3B), the national democrats and PSL „Piast” are closer to us (+5), the Left of PPS (+5) and the peasants of
  // PPS (+5, F3A) are angry, and every month some of our workers go over to the communists. It breaks when we call a political strike or a strike
  // of several branches, back the taking over of factories (the planned economy against the crisis, its councils in the plants, the crews taking
  // over the closed factories, the state taking over the failing plants) or rise in arms (P4A). Refusing pleases the Left (−3) and brings back
  // some workers from the communists. Game values (P; PL-CARDS-2.09).
  // Z — 2.09, the user's note of 27 XII 2026: the card can come in the whole chapter III, and after a refusal once more,
  // at least a year later (`again`, `offers`).
  // Z — 2.09 (P5A, P6A of 27 XII 2026): no anti-capital initiative of PPS in the Sejm or in a cabinet in the last 5 years (`window`).
  const PACT = Object.freeze({quiet: 12, again: 12, offers: 2, window: 60, cash: 2, every: 6,
    relations: Object.freeze({zln: 5, psl_piast: 5}), factions: Object.freeze({lewica: 5, chlopi: 5}), kpp: 0.005,
    refuse: Object.freeze({lewica: -3, workers: 0.05})});
  const PACT_TAXES = Object.freeze(['progressive', 'progressive_top', 'progressive_raise', 'progressive_relief', 'wealth_tax', 'levy']);
  const pactOf = S => (c3Record(S) ? c3Record(S).pact || null : null);
  const pactActive = S => { const p = pactOf(S); return !!p && p.status === 'active'; };
  // The anti-capital initiatives of PPS (P5A, P6A): a tax on the rich that PPS stands behind (its bill, its plan, its Treasury or a cabinet
  // with its ministers), our bills on the progressive tax, the expropriation of the estates without compensation and the public control
  // of a plant, whatever the vote, and our works councils and socialisation of coal mining. Only the last 5 years count.
  const ANTI_CAPITAL_PROJECTS = Object.freeze(['works_councils', 'mining_socialisation']);
  // From the month `from` on (P6A); after the pact is made the same initiatives break it (the user's decision of 27 XII 2026).
  function antiCapitalFrom(S, from) {
    const recent = x => typeof x === 'number' && x >= from;
    const tax = (S.economy.policies || []).find(policy => PACT_TAXES.indexOf(policy.kind) >= 0 && (policy.sponsor === 'pps' || policy.pps) &&
      recent(policy.starts_at));
    if (tax) return 'tax';
    const bill = ((S.parliament && S.parliament.laws) || []).find(b => recent(b.submitted_t) && (
      (b.kind === 'initiative' && b.initiative && (b.initiative.id === 'progressive_tax' || (b.initiative.id === 'land_reform' && (b.variant === 'expropriation' || !!b.initiative.raise)))) ||
      (b.sponsor === 'pps' && (b.kind === 'public_control' || (b.kind === 'instrument' && PACT_TAXES.indexOf(b.instrument) >= 0)))));
    if (bill) return 'bill';
    const project = Object.keys(S.projects || {}).map(id => S.projects[id]).find(pr => !!pr && pr.sponsor === 'pps' &&
      (recent(pr.created_at) || recent(pr.launched_at)) && (ANTI_CAPITAL_PROJECTS.indexOf(pr.type) >= 0 || (pr.type === 'land_program' && pr.variant === 'expropriation')));
    return project ? 'project' : null;
  }
  const antiCapitalDeed = (S, t) => antiCapitalFrom(S, t - PACT.window + 1);
  // The sentence of a card whose option would break the pact (the user's preference: the effects say what they change).
  const pactWarning = S => (pactActive(S) ? L(' The Lewiatan will break the pact with us.', ' Lewiatan zerwie z nami pakt.') : '');
  function pactDue(Q) {
    const S = Q && Q.S, r = c3Record(S), t = Q && Q.time;
    const p = r && r.pact, open = !p || (p.status === 'refused' && (p.offers || 1) < PACT.offers && t >= p.t + PACT.again);
    return !!r && thirdChapter(S) && S.chapter.status === 'active' && !!r.opening_seen && open &&
      !warActive(S) && !government.formationPending(Q) && ppsMode(S) === 'opposition' && rules.profileActive(S, 'reformism') &&
      !unions.records(S).some(rec => rec.started_at !== null && rec.started_at !== undefined && rec.started_at > t - PACT.quiet) &&
      S.actors.pps.strategy.main_opponent !== 'capital_land' && !(r.plan && r.plan.id === 'planned') && !antiCapitalDeed(S, t);
  }
  // What breaks the pact, from the month it was made (P4A).
  function pactBreach(S, since) {
    const strike = unions.records(S).find(rec => rec.started_at !== null && rec.started_at !== undefined && rec.started_at >= since &&
      (rec.strategy === 'political' || !!rec.solidarity || !!rec.general || (rec.branches || []).length > 1));
    if (strike) return strike.strategy === 'political' ? 'political_strike' : 'branches_strike';
    const r = c3Record(S), plan = r.plan;
    if (plan && plan.t >= since && plan.id === 'planned') return 'takeover';
    if (plan && (plan.steps || []).some(step => step.t >= since && step.card === 'economic_democracy' && !step.lapsed)) return 'takeover';
    if ((r.finance || []).some(entry => entry.t >= since && entry.choice === 'takeover')) return 'takeover';
    if (r.revolution && r.revolution.started_at >= since) return 'revolution';
    // Z — 2.11: the political strike against the electoral law of the right.
    const r4 = c4Record(S);
    if (r4 && r4.right_law && r4.right_law.choice === 'strike' && r4.right_law.t >= since) return 'political_strike';
    const deed = antiCapitalFrom(S, since);
    return deed ? 'anti_capital_' + deed : null;
  }
  const PACT_BREACH_TEXT = Object.freeze({
    anti_capital_tax: ['because we stand behind a tax on the rich', 'bo stoimy za podatkiem od bogatych'],
    anti_capital_bill: ['because we brought to the Sejm a bill against the great owners', 'bo wnieśliśmy do Sejmu ustawę wymierzoną w wielkich właścicieli'],
    anti_capital_project: ['because our ministers bring in works councils or the socialisation of coal mining', 'bo nasi ministrowie wprowadzają rady zakładowe albo uspołecznienie górnictwa'],
    political_strike: ['because we called a political strike', 'bo ogłosiliśmy strajk polityczny'],
    branches_strike: ['because we called a strike of several branches', 'bo ogłosiliśmy strajk wielu branż'],
    takeover: ['because we backed the taking over of factories', 'bo poparliśmy przejmowanie fabryk'],
    revolution: ['because we rose in arms', 'bo wznieciliśmy czyn rewolucyjny']});
  function pactView(Q) {
    const S = Q.S, sl = slFormed(S), peasants = party.peasantsHere(S);
    const friends = sl ? L('the national democrats and the People’s Party are closer to us (+5)', 'narodowcy i Stronnictwo Ludowe są nam bliżsi (+5)') :
      L('the national democrats and PSL “Piast” are closer to us (+5)', 'narodowcy i PSL „Piast” są nam bliżsi (+5)');
    const again = !!pactOf(S) && pactOf(S).status === 'refused';
    Q.pl_c3i_intro = (again ? L('The Lewiatan comes back with the offer we refused. ', 'Lewiatan wraca z propozycją, którą odrzuciliśmy. ') : '') + L('In the crisis the Lewiatan, the union of the great industrialists, wants peace in the plants. It offers PPS an agreement: our unions call no political strikes and no strikes of several branches, we do not back the taking over of factories, and in return the Lewiatan gives the party money every half year.',
      'W czasie kryzysu Lewiatan, związek wielkich przemysłowców, chce spokoju w zakładach. Proponuje PPS porozumienie: nasze związki nie ogłaszają strajków politycznych ani strajków wielu branż, nie popieramy przejmowania fabryk, a w zamian Lewiatan co pół roku przekazuje partii pieniądze.');
    Q.pl_c3i_sign_line = costLine(0) + L('Every half year the party gets ' + PACT.cash + ' resources, and ' + friends + '. The discontent of the Left of PPS rises (+' + PACT.factions.lewica + ')' +
      (peasants ? ', and so does that of the peasants of PPS (+' + PACT.factions.chlopi + ')' : '') + ', and every month some of our workers go over to the communists. The pact breaks if we call a political strike or a strike of several branches, back the taking over of factories, bring an initiative against capital, such as a tax on the rich, or rise in arms.',
      'Co pół roku partia dostaje ' + PACT.cash + ' jednostki środków, a ' + friends + '. Niezadowolenie Lewicy PPS wzrasta (+' + PACT.factions.lewica + ')' +
      (peasants ? ', a także chłopów z PPS (+' + PACT.factions.chlopi + ')' : '') + ', i co miesiąc część naszych robotników odchodzi do komunistów. Pakt się zrywa, jeśli ogłosimy strajk polityczny albo strajk wielu branż, poprzemy przejmowanie fabryk, wniesiemy inicjatywę wymierzoną w kapitał, na przykład podatek od bogatych, albo wzniecimy czyn rewolucyjny.');
    Q.pl_c3i_refuse_line = costLine(0) + L('The Left of PPS is pleased (' + signed(PACT.refuse.lewica) + '), and some of the workers who went over to the communists come back to us.',
      'Lewica PPS jest zadowolona (' + signed(PACT.refuse.lewica) + '), a część robotników, którzy odeszli do komunistów, wraca do nas.');
  }
  const pactStatus = (Q, choice) => (pactDue(Q) && (choice === 'sign' || choice === 'refuse') ? OK : no(''));
  function pactChoose(Q, choice) {
    if (!pactStatus(Q, choice).available) throw new Error('pactChoose: ' + choice);
    const S = Q.S, t = Q.time, r = c3Record(S), cause = 'chapter_three:pact:' + choice;
    const electorate = globalThis.PolishElectorate;
    if (choice === 'sign') {
      r.pact = {status: 'active', t: t, next: t + PACT.every, paid: 0, broken_at: null, breach: null, offers: (r.pact && r.pact.offers || 0) + 1};
      react(Q, {relations: PACT.relations, factions: {lewica: PACT.factions.lewica}}, cause);
      if (party.peasantsHere(S)) party.factionReaction(Q, 'chlopi', {dissent: PACT.factions.chlopi}, {id: cause + ':chlopi', kind: 'chapter_three', reverse: null});
      Q.pl_c3i_result = L('PPS makes the pact with the Lewiatan. Every half year the party will get ' + PACT.cash + ' resources, as long as we keep our side of it.',
        'PPS zawiera pakt z Lewiatanem. Co pół roku partia będzie dostawać ' + PACT.cash + ' jednostki środków, dopóki dotrzymujemy swojej części porozumienia.');
    } else {
      r.pact = {status: 'refused', t: t, offers: (r.pact && r.pact.offers || 0) + 1};
      react(Q, {factions: {lewica: PACT.refuse.lewica}}, cause);
      if (electorate && electorate.hasCells(S)) {
        for (const cell of S.society.cells) if (cell.class_id === 'workers') electorate.transfer(cell, 'kpp', 'pps', (cell.propensity.kpp || 0) * PACT.refuse.workers);
        electorate.writeClassMirrors(Q);
        electorate.recomputeSupport(Q);
      }
      Q.pl_c3i_result = L('PPS refuses the pact: the party does not sell the workers’ right to strike. The Left of PPS is pleased, and some workers come back to us from the communists.',
        'PPS odrzuca pakt: partia nie sprzedaje robotniczego prawa do strajku. Lewica PPS jest zadowolona, a część robotników wraca do nas od komunistów.');
    }
    S.history.reasons.push({t: t, kind: 'industrial_pact', choice: choice});
    party.writeMirrors(Q);
    return r.pact;
  }
  // Once a month: the money every half year, the workers who leave for the communists, and the end of the pact.
  function pactSettle(Q, t) {
    const S = Q.S, p = pactOf(S);
    if (!p || p.status !== 'active') return null;
    const breach = pactBreach(S, p.t);
    if (breach) {
      p.status = 'broken';
      p.broken_at = t + 1;
      p.breach = breach;
      notice(S, t + 1, 'The Lewiatan breaks the pact with PPS ' + PACT_BREACH_TEXT[breach][0] + '; its money stops.',
        'Lewiatan zrywa pakt z PPS, ' + PACT_BREACH_TEXT[breach][1] + '; jego pieniądze przestają przychodzić.');
      S.history.reasons.push({t: t + 1, kind: 'industrial_pact_broken', breach: breach});
      return p;
    }
    if (t + 1 >= p.next) {
      S.party_orgs.cash = round(S.party_orgs.cash + PACT.cash, 2);
      p.paid += PACT.cash;
      p.next += PACT.every;
      notice(S, t + 1, 'Under the pact the Lewiatan gives the party ' + PACT.cash + ' resources.', 'Zgodnie z paktem Lewiatan przekazuje partii ' + PACT.cash + ' jednostki środków.');
    }
    const electorate = globalThis.PolishElectorate;
    if (electorate && electorate.hasCells(S)) {
      for (const cell of S.society.cells) if (cell.class_id === 'workers') electorate.transfer(cell, 'pps', 'kpp', (cell.propensity.pps || 0) * PACT.kpp);
      electorate.writeClassMirrors(Q);
      electorate.recomputeSupport(Q);
    }
    return p;
  }

  // ---- Z — 2.09 (the user's decisions S1A, S2, S3B and S4A of 26 XII 2026): civil marriage and divorce ---------------------------------
  // The Codification Commission adopted on 28 V 1929 a project of one marriage law for all citizens, with a civil or a religious wedding by
  // choice; in 1931 its reasons were printed, the bishops issued a message against it, and the Sejm never passed it (PL-CARDS-2.09). Once,
  // between X and XII 1931, under any government, unless PPS holds the Ministry of Justice, whose card „Prawo rodzinne” carries the project
  // (S4A). The effects are the same for every line towards the Church (S3B); the position of PPS in 1929–1931 is TBD. Game values (P).
  const MARRIAGE = Object.freeze({from: rules.timeOf(1931, 10), to: rules.timeOf(1931, 12),
    full: Object.freeze({church: -5, pschd: -2, factions: Object.freeze({lewica: -3})}),
    civil: Object.freeze({church: -2, pschd: 0, factions: Object.freeze({centrum: -2})}),
    silent: Object.freeze({church: 0, pschd: 0, factions: Object.freeze({lewica: 3})})});
  function marriageDue(Q) {
    const S = Q && Q.S, r = c3Record(S), t = Q && Q.time;
    const justice = !!S && !!S.cabinet && S.cabinet.status === 'active' && !!S.cabinet.portfolios && S.cabinet.portfolios.justice === 'pps';
    return !!r && thirdChapter(S) && S.chapter.status === 'active' && !!r.opening_seen && !r.marriage && t >= MARRIAGE.from && t <= MARRIAGE.to &&
      !warActive(S) && !government.formationPending(Q) && !justice;
  }
  function marriageView(Q) {
    Q.pl_c3m_intro = L('In 1931 the reasons of the marriage law are printed that the Codification Commission adopted in 1929: one law for all citizens whatever their faith, a civil or a religious wedding by choice, and divorce. The bishops issue a message against it, and the conservatives fight it hard. PPS has to say where it stands.',
      'W 1931 r. ukazuje się uzasadnienie projektu prawa małżeńskiego, który Komisja Kodyfikacyjna uchwaliła w 1929 r.: jedno prawo dla wszystkich obywateli bez względu na wyznanie, ślub cywilny albo wyznaniowy do wyboru i możliwość rozwodu. Biskupi wydają orędzie przeciw projektowi, a środowiska konserwatywne ostro go zwalczają. PPS musi powiedzieć, po której stronie stoi.');
    const M = MARRIAGE;
    Q.pl_c3m_full_line = costLine(0) + L('We stand for one law for all, divorce included: the Left of PPS is pleased (' + signed(M.full.factions.lewica) + '), but ',
      'Stajemy za jednym prawem dla wszystkich, także za rozwodami: Lewica PPS jest zadowolona (' + signed(M.full.factions.lewica) + '), ale ') +
      government.churchWords(M.full.church, M.full.pschd) + '.';
    Q.pl_c3m_civil_line = costLine(0) + L('We defend the free choice of the wedding, but not divorce: the Centre of PPS is pleased (' + signed(M.civil.factions.centrum) + '), and ',
      'Bronimy wolnego wyboru formy ślubu, ale nie rozwodów: Centrum PPS jest zadowolone (' + signed(M.civil.factions.centrum) + '), a ') +
      government.churchWords(M.civil.church, M.civil.pschd) + '.';
    Q.pl_c3m_silent_line = costLine(0) + L('The Church and the Christian Democrats have nothing to hold against us, so our relations with them stay as they are, but the discontent of the Left of PPS rises (' + signed(M.silent.factions.lewica) + ').',
      'Kościół i chadecja nie mają nam czego zarzucić, więc nasze stosunki z nimi się nie zmieniają, ale niezadowolenie Lewicy PPS wzrasta (' + signed(M.silent.factions.lewica) + ').');
  }
  const marriageStatus = (Q, choice) => (marriageDue(Q) && MARRIAGE[choice] && ['full', 'civil', 'silent'].indexOf(choice) >= 0 ? OK : no(''));
  function marriageChoose(Q, choice) {
    if (!marriageStatus(Q, choice).available) throw new Error('marriageChoose: ' + choice);
    const S = Q.S, t = Q.time, spec = MARRIAGE[choice], cause = 'chapter_three:marriage:' + choice;
    c3Record(S).marriage = {choice: choice, t: t};
    if (spec.church) government.changeRelation(Q, 'church', spec.church, cause);
    if (spec.pschd) government.changeRelation(Q, 'pschd', spec.pschd, cause);
    react(Q, {factions: spec.factions}, cause);
    S.history.reasons.push({t: t, kind: 'marriage_law', choice: choice});
    party.writeMirrors(Q);
    Q.pl_c3m_result = {
      full: L('PPS backs the whole reform: one law for all, a wedding by choice and divorce. The Catholic press attacks us, and the Left of PPS is pleased.',
        'PPS popiera całą reformę: jedno prawo dla wszystkich, ślub do wyboru i rozwody. Prasa katolicka nas atakuje, a Lewica PPS jest zadowolona.'),
      civil: L('PPS backs the free choice of a civil wedding but not divorce. The bishops are still against us, though less sharply, and the Centre of PPS is pleased.',
        'PPS popiera wolny wybór ślubu cywilnego, ale nie rozwody. Biskupi dalej są przeciw nam, choć mniej ostro, a Centrum PPS jest zadowolone.'),
      silent: L('PPS says nothing about the new marriage law. The Church has nothing to hold against us, but the Left of PPS asks what our programme is worth.',
        'PPS nie zabiera głosu w sprawie nowego prawa małżeńskiego. Kościół nie ma nam czego zarzucić, ale Lewica PPS pyta, ile jest wart nasz program.')}[choice];
    return choice;
  }

  // ---- Z — 2.11 (the user's decisions of 27 XII 2026 on the plan of 2.11): five common cards of chapter IV, 1935–1936 --------------------
  // Each card comes once in its window, after the opening page of chapter IV, never during the civil war or after a victorious revolution
  // (PL-CARDS-2.11). All the numbers are game values (P).
  const C4_WINDOWS = Object.freeze({
    front: Object.freeze({from: rules.timeOf(1935, 8), to: rules.timeOf(1935, 10)}),
    strikes: Object.freeze({from: rules.timeOf(1936, 3), to: rules.timeOf(1936, 4)}),
    trial: Object.freeze({from: rules.timeOf(1936, 8), to: rules.timeOf(1936, 10)}),
    funeral: Object.freeze({from: rules.timeOf(1936, 11), to: rules.timeOf(1937, 1)}),
  });
  const C4_SPRING_AT = rules.timeOf(1936, 3), C4_LWOW_AT = rules.timeOf(1936, 4);
  const c4Open = Q => { const S = Q && Q.S; return !!S && fourthChapter(S) && lateOpen(S) && !warActive(S) && !revolutionWon(S) && !government.formationPending(Q); };
  const c4Card = (S, key) => ((c4Record(S) && c4Record(S).cards) || {})[key] || null;
  const c4CardSet = (S, key, value) => { const r = c4Record(S); r.cards = Object.assign({}, r.cards || {}, {[key]: value}); return value; };
  const c4In = (Q, key) => Q.time >= C4_WINDOWS[key].from && Q.time <= C4_WINDOWS[key].to;
  // The reactions of the factions that are still in the party.
  const factionsHere = (S, spec) => Object.keys(spec || {}).filter(f => { const x = S.actors.pps.factions[f]; return !!x && !x.spent; })
    .reduce((m, f) => Object.assign(m, {[f]: spec[f]}), {});
  // The ludowcy: PSL „Piast” and PSL „Wyzwolenie”, or the Stronnictwo Ludowe, without „Wyzwolenie” after it joined PPS.
  const peopleParties = S => ['psl_piast', 'psl_wyzwolenie'].filter(id => S.actors.relations[id] !== undefined && !(id === 'psl_wyzwolenie' && wyzwolenieJoined(S)));
  const peopleRelations = (S, delta) => peopleParties(S).reduce((m, id) => Object.assign(m, {[id]: delta}), {});
  const sanacjaGoverns = S => !!S.cabinet && S.cabinet.status === 'active' && !!S.cabinet.sanacja;
  const listWords = list => (list.length > 1 ? list.slice(0, -1).join(', ') + L(' and ', ' i ') + list[list.length - 1] : list[0] || '');

  // F (F1A, F2A and the user's wording): after the seventh congress of the Comintern in Moscow (25 VII – 20 VIII 1935) the KPP proposes a
  // united front, once between VIII and X 1935, while PPS has no ministers. The united popular front is the broader agreement with the KPP made
  // at once (the communists cooperate fully in our strikes), and while an agreement with the communists lasts in chapter IV the ludowcy refuse a
  // joint list and a cabinet with PPS. The pact of non-aggression of the summer of 1935, which the Supreme Council of PPS declared ended in
  // XI 1936 (PL-CARDS-2.11), only improves the relations.
  const FRONT4 = Object.freeze({
    front: Object.freeze({cost: 1, kpp: 10, people: -10, relations: Object.freeze({bbwr: -5, zln: -5}), factions: Object.freeze({lewica: -4, centrum: 6})}),
    pact: Object.freeze({cost: 0, kpp: 5, people: 0, relations: Object.freeze({}), factions: Object.freeze({centrum: 2, lewica: -2})}),
    refuse: Object.freeze({cost: 0, kpp: -5, people: 0, relations: Object.freeze({}), factions: Object.freeze({centrum: -3, lewica: 3})}),
  });
  const frontLasts = S => fourthChapter(S) && !!S.actors.communist_cooperation && !!S.actors.communist_cooperation.active_agreement;
  const frontVeto = (S, actorId) => (actorId === 'psl_piast' || actorId === 'psl_wyzwolenie') && frontLasts(S);
  function front4Due(Q) {
    const S = Q && Q.S;
    return c4Open(Q) && c4In(Q, 'front') && !c4Card(S, 'front') && !ppsMember(S);
  }
  function front4Status(Q, choice) {
    if (!front4Due(Q) || !FRONT4[choice]) return no('');
    return Q.S.party_orgs.cash + 1e-9 < FRONT4[choice].cost ? no(needsCash(FRONT4[choice].cost)) : OK;
  }
  function front4View(Q) {
    const S = Q.S, F = FRONT4, who = party.kppFrontWho(S);
    Q.pl_c4f_intro = L('At the congress in Moscow the line of the Communist International has changed: the communists are now to seek an agreement with the socialists against fascism. The KPP proposes a united front to us, and the leadership of the party must answer.',
      'Na kongresie w Moskwie doszło do zmiany linii Międzynarodówki Komunistycznej: komuniści mają teraz szukać porozumienia z socjalistami przeciw faszyzmowi. KPP proponuje nam wspólny front, a kierownictwo partii musi odpowiedzieć.');
    const angry = [L('the Centre of PPS (' + signed(F.front.factions.centrum) + ')', 'Centrum PPS (' + signed(F.front.factions.centrum) + ')')]
      .concat(who.zwiazkowcy ? [L('the trade unionists (+' + who.dissent + ')', 'związkowców (+' + who.dissent + ')')] : [])
      .concat(who.chlopi ? [L('the peasants of PPS (+' + who.dissent + ')', 'chłopów z PPS (+' + who.dissent + ')')] : []);
    const people = peopleParties(S).length;
    Q.pl_c4f_front_line = costLine(F.front.cost) + L('The communists cooperate fully in our strikes, and our relations with the KPP improve (' + signed(F.front.kpp) + '). The discontent of the Left of PPS falls (' + signed(F.front.factions.lewica) + '), and the discontent of ' + listWords(angry) + ' rises.',
      'Komuniści w pełni współpracują przy naszych strajkach, a stosunki z KPP się poprawiają (' + signed(F.front.kpp) + '). Niezadowolenie Lewicy PPS spada (' + signed(F.front.factions.lewica) + '), a niezadowolenie ' + listWords(angry) + ' wzrasta.') +
      (people ? ' ' + L('While the front lasts, the ludowcy will form no joint list and no cabinet with us, and they grow hostile (' + signed(F.front.people) + '); the sanacja and the national democrats too (' + signed(F.front.relations.bbwr) + ').',
        'Dopóki trwa front, ludowcy nie zawrą z nami wspólnej listy ani rządu i są nam bardziej wrodzy (' + signed(F.front.people) + '), a sanacja i endecja też (' + signed(F.front.relations.bbwr) + ').') :
        ' ' + L('The sanacja and the national democrats grow hostile (' + signed(F.front.relations.bbwr) + ').', 'Sanacja i endecja są nam bardziej wrogie (' + signed(F.front.relations.bbwr) + ').'));
    Q.pl_c4f_front_why = front4Status(Q, 'front').reason;
    Q.pl_c4f_pact_line = costLine(0) + L('We stop fighting each other but do not cooperate more closely. Our relations with the KPP improve (' + signed(F.pact.kpp) + '), so agreeing with the communists on strikes comes more easily. The discontent of the Centre of PPS rises (' + signed(F.pact.factions.centrum) + '), and that of the Left falls (' + signed(F.pact.factions.lewica) + ').',
      'Przestajemy się zwalczać, ale nie współpracujemy bliżej. Stosunki z KPP się poprawiają (' + signed(F.pact.kpp) + '), więc łatwiej będzie uzgadniać z komunistami działania w strajkach. Niezadowolenie Centrum PPS wzrasta (' + signed(F.pact.factions.centrum) + '), a Lewicy spada (' + signed(F.pact.factions.lewica) + ').');
    Q.pl_c4f_refuse_line = costLine(0) + L('Our relations with the KPP worsen (' + signed(F.refuse.kpp) + '). The discontent of the Centre of PPS falls (' + signed(F.refuse.factions.centrum) + '), and that of the Left rises (' + signed(F.refuse.factions.lewica) + ').',
      'Stosunki z KPP się pogarszają (' + signed(F.refuse.kpp) + '). Niezadowolenie Centrum PPS spada (' + signed(F.refuse.factions.centrum) + '), a Lewicy wzrasta (' + signed(F.refuse.factions.lewica) + ').');
  }
  function front4Choose(Q, choice) {
    const status = front4Status(Q, choice);
    if (!status.available) throw new Error('front4Choose: ' + choice + (status.reason ? ': ' + status.reason : ''));
    const S = Q.S, t = Q.time, spec = FRONT4[choice], cause = 'chapter_four:front:' + choice;
    payCash(S, spec.cost);
    government.changeRelation(Q, 'kpp', spec.kpp, cause);
    react(Q, {relations: Object.assign({}, spec.relations, spec.people ? peopleRelations(S, spec.people) : {}), factions: factionsHere(S, spec.factions)}, cause);
    if (choice === 'front') {
      party.kppFront(Q, {front: true, source: 'chapter_four'});
      rules.seedProfile(Q, 'radicalism', 2, cause);
    }
    c4CardSet(S, 'front', {choice: choice, t: t});
    S.history.reasons.push({t: t, kind: 'chapter_four_front', choice: choice});
    party.writeMirrors(Q);
    Q.pl_c4f_result = {
      front: L('PPS and the KPP form a united popular front: joint meetings, joint strike committees and joint demands. The ludowcy move away from us.',
        'PPS i KPP zawierają jednolity front ludowy: wspólne wiece, wspólne komitety strajkowe i wspólne żądania. Ludowcy odsuwają się od nas.'),
      pact: L('PPS and the KPP conclude a pact of non-aggression: they stop fighting each other at meetings and in the press, but each party goes its own way.',
        'PPS i KPP zawierają pakt o nieagresji: przestają się zwalczać na wiecach i w prasie, ale każda partia idzie własną drogą.'),
      refuse: L('PPS rejects the proposal of the communists. The KPP accuses us of splitting the working class.',
        'PPS odrzuca propozycję komunistów. KPP oskarża nas o rozbijanie jedności klasy robotniczej.'),
    }[choice];
    return choice;
  }

  // M (M1B, M2A and the user's wording): the trial of Zinoviev, Kamenev and fourteen others in Moscow, 19–24 VIII 1936, ended with sixteen
  // sentences of death (PL-CARDS-2.11); once between VIII and X 1936. The condemnation ends an agreement or the pact with the communists at once;
  // the defence of the verdict is offered only while the agreement lasts. The stance of PPS on the trial is TBD — historical research required.
  const TRIAL4 = Object.freeze({
    condemn: Object.freeze({kpp: -10, lsi: 5, credibility: 0, factions: Object.freeze({centrum: -3, zwiazkowcy: -3})}),
    aside: Object.freeze({kpp: 0, lsi: 0, credibility: -2, factions: Object.freeze({centrum: 3})}),
    defend: Object.freeze({kpp: 10, lsi: -10, credibility: -5, factions: Object.freeze({centrum: 8, zwiazkowcy: 5})}),
  });
  const trial4Due = Q => c4Open(Q) && c4In(Q, 'trial') && !c4Card(Q.S, 'trial');
  function trial4Status(Q, choice) {
    if (!trial4Due(Q) || !TRIAL4[choice]) return no('');
    return choice === 'defend' && !frontLasts(Q.S) ? no('') : OK;
  }
  const pactLasts = S => { const f = c4Card(S, 'front'); return !!f && f.choice === 'pact' && !f.ended; };
  function trial4View(Q) {
    const S = Q.S, T4 = TRIAL4, front = frontLasts(S), pact = pactLasts(S), unionists = !!factionsHere(S, {zwiazkowcy: 1}).zwiazkowcy;
    Q.pl_c4m_intro = L('In Moscow a court has sentenced to death sixteen former leaders of the Bolsheviks, who under duress confessed to a plot against Stalin. The socialists of Europe speak of forced confessions, and the communists demand that we back the verdict.',
      'W Moskwie sąd skazał na śmierć kilkunastu dawnych przywódców bolszewików, którzy pod przymusem przyznali się do spisku przeciw Stalinowi. Socjaliści w Europie mówią o wymuszonych zeznaniach, a komuniści żądają, żebyśmy wyrok poparli.');
    Q.pl_c4m_condemn_line = costLine(0) + (front ? L('The agreement with the KPP ends. ', 'Porozumienie z KPP się kończy. ') : pact ? L('The pact of non-aggression with the KPP ends. ', 'Pakt o nieagresji z KPP się kończy. ') : '') +
      L('Our relations with the KPP worsen (' + signed(T4.condemn.kpp) + '), and the socialists of Europe welcome our voice. The discontent of the Centre of PPS' + (unionists ? ' and of the trade unionists' : '') + ' falls (' + signed(T4.condemn.factions.centrum) + ').',
        'Stosunki z KPP się pogarszają (' + signed(T4.condemn.kpp) + '), a socjaliści Europy przyjmują nasz głos z uznaniem. Niezadowolenie Centrum PPS' + (unionists ? ' i związkowców' : '') + ' spada (' + signed(T4.condemn.factions.centrum) + ').');
    const rest = L('the discontent of the Centre of PPS rises (' + signed(T4.aside.factions.centrum) + '), and our credibility falls (' + signed(T4.aside.credibility) + ').',
      'niezadowolenie Centrum PPS wzrasta (' + signed(T4.aside.factions.centrum) + '), a nasza wiarygodność spada (' + signed(T4.aside.credibility) + ').');
    Q.pl_c4m_aside_line = costLine(0) + (front ? L('The front with the communists goes on, but ', 'Front z komunistami trwa dalej, ale ') + rest :
      pact ? L('The pact with the communists goes on, but ', 'Pakt z komunistami trwa dalej, ale ') + rest : capital(rest));
    Q.pl_c4m_defend_shown = front ? 1 : 0;
    Q.pl_c4m_defend_line = costLine(0) + L('Our relations with the KPP improve (' + signed(T4.defend.kpp) + '), but the socialists of Europe turn away from us. The discontent of the Centre of PPS rises (' + signed(T4.defend.factions.centrum) + ')' +
      (unionists ? ', and of the trade unionists (' + signed(T4.defend.factions.zwiazkowcy) + ')' : '') + ', and our credibility falls (' + signed(T4.defend.credibility) + ').',
      'Stosunki z KPP się poprawiają (' + signed(T4.defend.kpp) + '), ale socjaliści Europy się od nas odwracają. Niezadowolenie Centrum PPS wzrasta (' + signed(T4.defend.factions.centrum) + ')' +
      (unionists ? ', związkowców (' + signed(T4.defend.factions.zwiazkowcy) + ')' : '') + ', a nasza wiarygodność spada (' + signed(T4.defend.credibility) + ').');
  }
  function trial4Choose(Q, choice) {
    const status = trial4Status(Q, choice);
    if (!status.available) throw new Error('trial4Choose: ' + choice);
    const S = Q.S, t = Q.time, spec = TRIAL4[choice], cause = 'chapter_four:trial:' + choice;
    const front = frontLasts(S), pact = pactLasts(S);
    if (spec.kpp) government.changeRelation(Q, 'kpp', spec.kpp, cause);
    if (spec.lsi) lsiChange(Q, spec.lsi, cause);
    react(Q, {factions: factionsHere(S, spec.factions), credibility: spec.credibility}, cause);
    let ended = null;
    if (choice === 'condemn' && front) {
      S.actors.communist_cooperation.active_agreement = null;
      ended = 'agreement';
    } else if (choice === 'condemn' && pact) {
      c4CardSet(S, 'front', Object.assign({}, c4Card(S, 'front'), {ended: t}));
      ended = 'pact';
    }
    c4CardSet(S, 'trial', {choice: choice, t: t, ended: ended});
    S.history.reasons.push({t: t, kind: 'chapter_four_trial', choice: choice, ended: ended});
    party.writeMirrors(Q);
    Q.pl_c4m_result = {
      condemn: L('„Robotnik” condemns the trial as a farce built on forced confessions.', '„Robotnik” potępia proces jako farsę opartą na wymuszonych zeznaniach.') +
        (ended === 'agreement' ? ' ' + L('Our agreement with the KPP is over.', 'Nasze porozumienie z KPP dobiegło końca.') : ended === 'pact' ? ' ' + L('The pact of non-aggression with the KPP is over.', 'Pakt o nieagresji z KPP dobiegł końca.') : ''),
      aside: L('PPS says that the trial is a matter for the Russians. Many in the party think that we have kept silent where we should have spoken.',
        'PPS mówi, że proces to sprawa Rosjan. Wielu w partii uważa, że milczymy tam, gdzie powinniśmy mówić.'),
      defend: L('PPS stands by the verdict together with the communists. The socialist press of Europe asks what has happened to the Polish socialists.',
        'PPS staje razem z komunistami za wyrokiem. Prasa socjalistyczna w Europie pyta, co się stało z polskimi socjalistami.'),
    }[choice];
    return choice;
  }

  // D (D1A and the user's note: one choice, „pokój jego duszy”): Ignacy Daszyński died on 31 X 1936 in Bystra and was buried in Kraków on
  // 3 XI 1936; work in Warsaw stopped for five minutes (PL-CARDS-2.11). Once, from XI 1936 to I 1937. When he is the President in this game his
  // death opens the election of the President at once; when he is the Marshal of the Sejm, the Sejm elects a new Marshal.
  const DASZYNSKI = 'ignacy_daszynski';
  const funeral4Due = Q => c4Open(Q) && c4In(Q, 'funeral') && !c4Card(Q.S, 'funeral');
  function funeral4Office(Q) {
    const S = Q.S, head = presidentHolder(Q);
    if (head && head.status !== 'acting' && head.holder_id === DASZYNSKI) return 'president';
    return S.parliament.speaker && S.parliament.speaker.person_id === DASZYNSKI ? 'marshal' : null;
  }
  function funeral4View(Q) {
    const office = funeral4Office(Q);
    Q.pl_c4d_intro = office === 'president' ?
      L('On 31 October 1936 the President of the Republic, Ignacy Daszyński, died in Bystra. The state gives him a funeral in Kraków, thousands of workers walk behind his coffin, and a new President must be elected.',
        '31 października 1936 roku w Bystrej zmarł prezydent Rzeczypospolitej Ignacy Daszyński. Państwo wyprawia mu pogrzeb w Krakowie, za trumną idą tysiące robotników, a teraz trzeba wybrać nowego prezydenta.') :
      office === 'marshal' ?
        L('On 31 October 1936 the Marshal of the Sejm, Ignacy Daszyński, for many years a leader of PPS, died in Bystra. Thousands of workers from the whole country come to his funeral in Kraków, and the Sejm must elect a new Marshal.',
          '31 października 1936 roku w Bystrej zmarł marszałek Sejmu Ignacy Daszyński, wieloletni przywódca PPS. Na jego pogrzeb w Krakowie przyjeżdżają tysiące robotników z całego kraju, a Sejm musi wybrać nowego marszałka.') :
        L('On 31 October 1936 Ignacy Daszyński, for many years a leader of PPS, died in Bystra. Thousands of workers from the whole country come to his funeral in Kraków, and work in the factories of Warsaw stops for five minutes.',
          '31 października 1936 roku w Bystrej zmarł Ignacy Daszyński, wieloletni przywódca PPS. Na jego pogrzeb w Krakowie przyjeżdżają tysiące robotników z całego kraju, a w warszawskich zakładach na pięć minut staje praca.');
  }
  // The President dies: the Marshal of the Sejm acts, and the election of the President of chapter IV comes again (presidentTermEnd).
  function presidentDies(Q) {
    const S = Q.S, speaker = S.parliament.speaker, r = c4Record(S), p = presRec(S);
    if (Q.polish_presidency) {
      Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: speaker ? speaker.person_id : 'marszalek_sejmu',
        holder_name: speaker ? speaker.name : L('the Marshal of the Sejm', 'marszałek Sejmu'), status: 'acting', since: isoMonth(Q.time)};
    }
    if (p && (p.president || p.president_last)) {
      p.presidents_before = (p.presidents_before || []).concat([p.president || p.president_last]);
      p.president = null;
      p.president_last = null;
    }
    r.president_vacant = Q.time;
    r.president_round = (r.president_round || 0) + 1;
    S.history.reasons.push({t: Q.time, kind: 'president_died', person: DASZYNSKI});
  }
  function funeral4Done(Q) {
    if (!funeral4Due(Q)) throw new Error('funeral4Done: the card is not due');
    const S = Q.S, office = funeral4Office(Q);
    if (office === 'president') presidentDies(Q);
    if (office === 'marshal' && globalThis.PolishInstitutions && globalThis.PolishInstitutions.vacateSpeaker) globalThis.PolishInstitutions.vacateSpeaker(Q, DASZYNSKI, isoMonth(Q.time), 'death');
    if (S.actors.pps.leaders) S.actors.pps.leaders.daszynski_died = Q.time;
    c4CardSet(S, 'funeral', {t: Q.time, office: office});
    S.history.reasons.push({t: Q.time, kind: 'daszynski_died', office: office});
    return office;
  }
  const daszynskiDead = S => !!c4Card(S, 'funeral');

  // S (S1A, the user's notes and his answer on Lwów of 27 XII 2026): the strikes of the spring of 1936 (PL-CARDS-2.11: Kraków 23 III 1936,
  // Lwów 14–16 IV 1936). Once, in III or IV 1936, while PPS has no ministers: we lead the strikes on the page of a strike (industry and the
  // railways for wages, working conditions and works councils, or industry for wages and working conditions only) or restrain them. While PPS
  // sits in the cabinet the workers strike anyway and the government answers on its card of a strike, with a sentence of the month page. In
  // April 1936 the month page tells of Lwów when the police are not ours, and a card of the czyn rewolucyjny in the spring begins with it.
  const STRIKES4 = Object.freeze({restrain: Object.freeze({trust: -5, union_dissent: 5, workers: -0.5, government: 3, business: -3, factions: Object.freeze({lewica: 5})})});
  const policeOurs = S => !!S.cabinet && S.cabinet.status === 'active' && !!S.cabinet.portfolios && S.cabinet.portfolios.interior === 'pps';
  const strikes4Due = Q => c4Open(Q) && c4In(Q, 'strikes') && !c4Card(Q.S, 'strikes') && !ppsMember(Q.S) && unions.ready(Q);
  function strikes4Status(Q, choice) {
    if (!strikes4Due(Q)) return no('');
    if (choice === 'restrain') return OK;
    return unions.springStatus(Q, choice);
  }
  const SPRING_TEXT = Object.freeze({
    start: ['In the spring of 1936 workers in many plants stop work and stay in the factories, demanding higher pay.',
      'Wiosną 1936 roku w wielu zakładach robotnicy przestają pracować i nie wychodzą z fabryk, żądając podwyżek.'],
    shot: ['In Kraków the police fire at the strikers and kill several people.', 'W Krakowie policja strzela do strajkujących i zabija kilka osób.'],
    ours: ['Our minister keeps the police away from the factories, and the industrialists demand that the government keep order.',
      'Nasz minister trzyma policję z dala od fabryk, a przemysłowcy żądają od rządu zachowania porządku.'],
  });
  function strikes4View(Q) {
    const S = Q.S, X = STRIKES4.restrain, actor = projects.governmentActor ? projects.governmentActor(S) : null;
    Q.pl_c4s_intro = L(SPRING_TEXT.start[0], SPRING_TEXT.start[1]) + ' ' + L(SPRING_TEXT.shot[0], SPRING_TEXT.shot[1]);
    Q.pl_c4s_wide_line = unions.springLine(Q, 'wide') + pactWarning(S);
    Q.pl_c4s_wide_why = strikes4Status(Q, 'wide').reason;
    Q.pl_c4s_small_line = unions.springLine(Q, 'small');
    Q.pl_c4s_small_why = strikes4Status(Q, 'small').reason;
    Q.pl_c4s_restrain_line = costLine(0) + L('We call on the workers to go back to work. The unions trust us less (' + signed(X.trust) + '), the communists gain in them, and part of the workers turn away from PPS. The discontent of the Left of PPS rises (' + signed(X.factions.lewica) + ')',
      'Wzywamy robotników do powrotu do pracy. Związki mniej nam ufają (' + signed(X.trust) + '), komuniści zyskują w nich wpływy, a część robotników odwraca się od PPS. Niezadowolenie Lewicy PPS wzrasta (' + signed(X.factions.lewica) + ')') +
      (actor ? L(', but the government is better disposed to us (' + signed(X.government) + ')', ', ale rząd jest nam życzliwszy (' + signed(X.government) + ')') : '') +
      L(', and the discontent of the industrialists falls (' + signed(X.business) + ').', ', a niezadowolenie przemysłowców spada (' + signed(X.business) + ').');
  }
  // Returns 'setup' when the page of the strike follows.
  function strikes4Choose(Q, choice) {
    const status = strikes4Status(Q, choice);
    if (!status.available) throw new Error('strikes4Choose: ' + choice + (status.reason ? ': ' + status.reason : ''));
    const S = Q.S, t = Q.time, cause = 'chapter_four:spring:' + choice;
    c4CardSet(S, 'strikes', {choice: choice, t: t});
    S.history.reasons.push({t: t, kind: 'chapter_four_spring', choice: choice});
    if (choice !== 'restrain') {
      unions.springCase(Q, choice);
      return 'setup';
    }
    const X = STRIKES4.restrain, actor = projects.governmentActor ? projects.governmentActor(S) : null;
    for (const id of Object.keys(S.unions || {})) {
      const u = S.unions[id];
      if (!u || typeof u.trust !== 'number') continue;
      u.trust = clip(u.trust + X.trust, 0, 100);
      u.dissent = clip((u.dissent || 0) + X.union_dissent, 0, 100);
    }
    react(Q, {factions: factionsHere(S, X.factions), relations: actor ? {[actor]: X.government} : {}}, cause);
    const electorate = globalThis.PolishElectorate;
    if (electorate && electorate.hasCells(S)) {
      electorate.shiftPps(S, c => c.class_id === 'workers', X.workers, 2);
      electorate.writeClassMirrors(Q);
    }
    if (globalThis.PolishEconomy) globalThis.PolishEconomy.changeBusinessPressure(S, X.business, cause, t, 'spring_restrained');
    party.writeMirrors(Q);
    Q.pl_c4s_result = L('PPS calls on the workers to end the strikes. Many go back to work, but in the factories the communists say that the socialists have betrayed them.',
      'PPS wzywa robotników do zakończenia strajków. Wielu wraca do pracy, ale w fabrykach komuniści mówią, że socjaliści ich zdradzili.');
    return 'result';
  }
  // The month `t` (the settlement of the month before): the strikes while PPS governs and Lwów.
  function chapterFourMonth(Q, t) {
    const S = Q.S, r = c4Record(S);
    if (!r || !fourthChapter(S) || S.chapter.status !== 'active' || warActive(S) || revolutionWon(S)) return null;
    if (t === C4_SPRING_AT && !c4Card(S, 'strikes') && ppsMember(S) && unions.ready(Q)) {
      const rec = unions.springCase(Q, 'government');
      c4CardSet(S, 'strikes', {choice: 'government', t: t, strike_id: rec ? rec.id : null});
      notice(S, t, SPRING_TEXT.start[0] + ' ' + (policeOurs(S) ? SPRING_TEXT.ours[0] : SPRING_TEXT.shot[0]),
        SPRING_TEXT.start[1] + ' ' + (policeOurs(S) ? SPRING_TEXT.ours[1] : SPRING_TEXT.shot[1]));
    }
    if (t === C4_LWOW_AT && !r.lwow && !policeOurs(S)) {
      r.lwow = t;
      notice(S, t, 'In Lwów the funeral of an unemployed man killed by the police turns into street fighting: the police fire at the crowd, people die, and the army comes out onto the streets.',
        'We Lwowie pogrzeb bezrobotnego zabitego przez policję zamienia się w walki uliczne: policja strzela do tłumu, giną ludzie, a na ulice wychodzi wojsko.');
    }
    return null;
  }
  const lwowFresh = (S, t) => { const r = c4Record(S); return !!r && !!r.lwow && t >= r.lwow && t <= r.lwow + 2; };

  // W (W1A–W4A): the electoral law of the sanacja of 8 VII 1935: 208 MPs, two in each of 104 districts, the candidates put forward by district
  // assemblies in which the people of the sanacja prevail (PL-CARDS-2.10, PL-CARDS-2.11). It governs an election set while the sanacja governs
  // (c4Elections). The card comes once, in the month the election is set, and the choice of PPS holds for the next election under the same law
  // (W3A). As in history the ludowcy, the national democrats and the Christian democrats boycott it and the minorities stand (W2A): the sanacja
  // takes about 85% of the seats, the minorities about 12% and others about 3%; PPS has about 5 seats when it stands. The turnout was about 46%
  // in 1935 and about 67% in 1938, with the boycott of PPS; standing raises it.
  const LAW4 = Object.freeze({total: 208, minorities: 25, other: 6, pps: 5, turnout: Object.freeze({y1935: 0.46, y1938: 0.67}), run_turnout: 0.09,
    boycott: Object.freeze({credibility: 5, sanacja: -5, people: 3, factions: Object.freeze({lewica: -3})}),
    run: Object.freeze({credibility: -5, sanacja: 3, people: -5, factions: Object.freeze({lewica: 6, centrum: 2})})});
  function law4Due(Q) {
    const S = Q && Q.S, n = S && S.parliament.next_election, r = S && c4Record(S);
    return c4Open(Q) && !!n && n.law === 'sanacja' && !r.law && Q.time < n.time && !Q.sejm_election_in_progress;
  }
  const law4Status = (Q, choice) => (law4Due(Q) && LAW4[choice] && (choice === 'boycott' || choice === 'run') ? OK : no(''));
  // The choice for the election `n` under the law: after a boycott, a PPS that sits in the cabinet of the sanacja stands.
  function lawChoice(S) {
    const r = c4Record(S), c = r && r.law ? r.law.choice : 'boycott';
    return c === 'boycott' && ppsMember(S) ? 'run' : c;
  }
  function law4View(Q) {
    const S = Q.S, n = S.parliament.next_election, B = LAW4.boycott, R = LAW4.run, later = n && String(n.vote_date).slice(0, 4) === '1938';
    Q.pl_c4w_intro = (later ? L('The election of 6 November 1938 is held under the electoral law of 1935: ', 'Wybory 6 listopada 1938 roku odbędą się według ordynacji z 1935 roku: ') :
      L('The Sejm has passed a new electoral law: ', 'Sejm uchwalił nową ordynację: ')) +
      L('208 MPs, two in each district, and the candidates are put forward by district assemblies in which the people of the sanacja prevail. The parties no longer put up lists, so the voters choose only among the candidates the authorities approved.',
        '208 posłów, po dwóch w każdym okręgu, a kandydatów wyznaczają zgromadzenia okręgowe, w których przewagę mają ludzie sanacji. Partie nie wystawiają już list, więc wyborcy wybierają tylko spośród kandydatów zatwierdzonych przez władze.') +
      ' ' + L('The ludowcy, the national democrats and the Christian democrats call for a boycott, and the parties of the minorities put up their candidates.',
        'Ludowcy, endecja i chadecja wzywają do bojkotu, a partie mniejszości wystawiają swoich kandydatów.');
    const mode = S.cabinet && S.cabinet.status === 'active' ? S.cabinet.pps_mode : 'opposition';
    const leave = mode === 'member' ? L('We leave the cabinet of the sanacja. ', 'Wychodzimy z rządu sanacji. ') : mode === 'external_support' ? L('We stop backing the cabinet of the sanacja. ', 'Przestajemy popierać rząd sanacji. ') : '';
    const people = peopleParties(S).length;
    Q.pl_c4w_boycott_line = costLine(0) + leave + L('Until the next election PPS has no MPs: it brings in no bills and does not vote in the Sejm. Our credibility rises (' + signed(B.credibility) + '), the discontent of the Left of PPS falls (' + signed(B.factions.lewica) + ')',
      'Do następnych wyborów PPS nie ma posłów: nie zgłasza ustaw i nie głosuje w Sejmie. Nasza wiarygodność rośnie (' + signed(B.credibility) + '), niezadowolenie Lewicy PPS spada (' + signed(B.factions.lewica) + ')') +
      (people ? L(', and the ludowcy, who boycott with us, are closer to us (' + signed(B.people) + ')', ', a ludowcy, którzy bojkotują razem z nami, są nam bliżsi (' + signed(B.people) + ')') : '') +
      L('; our relations with the sanacja worsen (' + signed(B.sanacja) + ').', '; stosunki z sanacją się pogarszają (' + signed(B.sanacja) + ').');
    Q.pl_c4w_run_line = costLine(0) + L('The assemblies will admit only a few of our candidates, so PPS will have about ' + LAW4.pps + ' MPs. Our credibility falls (' + signed(R.credibility) + '), the discontent of the Left of PPS (' + signed(R.factions.lewica) + ') and of the Centre (' + signed(R.factions.centrum) + ') rises',
      'Zgromadzenia dopuszczą tylko kilku naszych kandydatów, więc PPS będzie miała około ' + LAW4.pps + ' posłów. Nasza wiarygodność spada (' + signed(R.credibility) + '), niezadowolenie Lewicy PPS (' + signed(R.factions.lewica) + ') i Centrum (' + signed(R.factions.centrum) + ') wzrasta') +
      (people ? L(', and the ludowcy hold the breaking of the boycott against us (' + signed(R.people) + ')', ', a ludowcy mają nam za złe łamanie bojkotu (' + signed(R.people) + ')') : '') +
      L('; our relations with the sanacja improve (' + signed(R.sanacja) + ').', '; stosunki z sanacją się poprawiają (' + signed(R.sanacja) + ').');
  }
  function law4Choose(Q, choice) {
    if (!law4Status(Q, choice).available) throw new Error('law4Choose: ' + choice);
    const S = Q.S, t = Q.time, n = S.parliament.next_election, spec = LAW4[choice], cause = 'chapter_four:law:' + choice;
    const mode = S.cabinet && S.cabinet.status === 'active' ? S.cabinet.pps_mode : 'opposition';
    if (choice === 'boycott' && mode !== 'opposition') {
      setPpsMode(Q, 'opposition');
      government.writeGovernmentMirrors(Q);
    }
    react(Q, {credibility: spec.credibility, relations: Object.assign({bbwr: spec.sanacja}, peopleRelations(S, spec.people)), factions: factionsHere(S, spec.factions)}, cause);
    c4Record(S).law = {choice: choice, t: t, election_id: n.id};
    S.history.reasons.push({t: t, kind: 'chapter_four_law', choice: choice, election_id: n.id});
    party.writeMirrors(Q);
    Q.pl_c4w_result = choice === 'boycott' ?
      L('PPS calls on its voters to stay at home. On the day of the election our activists count how many polling stations stand empty.',
        'PPS wzywa swoich wyborców, żeby zostali w domach. W dniu wyborów nasi działacze liczą, ile lokali wyborczych świeci pustkami.') :
      L('PPS puts forward its people to the district assemblies. Where the assemblies admit them, they stand beside the candidates of the sanacja.',
        'PPS zgłasza swoich ludzi do zgromadzeń okręgowych. Tam, gdzie zgromadzenia ich dopuszczą, stają obok kandydatów sanacji.');
    return choice;
  }
  // Called by PolishInstitutions.recordSejmElection on the votes in %: under the law of the sanacja the seats do not follow the votes. Returns
  // the seats, the shares shown instead of the votes, the lists and the turnout, or null for an ordinary election.
  function lawSeats(Q, pending, votes, parties) {
    const S = Q.S, n = S.parliament.next_election;
    if (!n || n.law !== 'sanacja' || pending.first || parties.indexOf('bbwr') < 0) return null;
    const choice = lawChoice(S), seats = {};
    for (const p of parties) seats[p] = 0;
    seats.pps = choice === 'run' ? LAW4.pps : 0;
    if (parties.indexOf('minorities_bloc') >= 0) seats.minorities_bloc = LAW4.minorities;
    if (parties.indexOf('other') >= 0) seats.other = LAW4.other;
    seats.bbwr = LAW4.total - Object.keys(seats).filter(p => p !== 'bbwr').reduce((m, p) => m + seats[p], 0);
    const share = p => 100 * seats[p] / LAW4.total, shown = {};
    for (const p of parties) shown[p] = share(p);
    const lists = parties.filter(p => p !== 'other' && seats[p] > 0).map(p => ({id: p, name: Q.party_names[p], members: [p], vote_share: share(p),
      eligible: true, anonymous: false, multiplier: 1, weight: share(p), seats: seats[p]}));
    if (seats.other) lists.push({id: 'other_01', name: 'Inne — lista 1', members: ['other'], vote_share: share('other'), eligible: true, anonymous: true,
      multiplier: 1, weight: share('other'), seats: seats.other});
    const year = String(n.vote_date).slice(0, 4) === '1938' ? 'y1938' : 'y1935';
    const turnout = LAW4.turnout[year] + (choice === 'run' ? LAW4.run_turnout : 0);
    return {law: 'sanacja', choice: choice, total: LAW4.total, party_seats: seats, votes: shown, lists: lists, turnout: turnout};
  }
  // The joint lists are closed under the law of the sanacja and for a PPS that boycotts the law of the right (PolishGovernment.listWindow).
  const listsClosed = (S, n) => !!n && (n.law === 'sanacja' || (n.law === 'right' && rightLawBoycott(S, n)));

  // W4A with the user's note („powinniśmy mieć scenariusz prawicowego autorytaryzmu i fałszowania wyborów”) and his choice of 27 XII 2026: in
  // chapter IV a cabinet of the right with a majority of its own passes an electoral law of its own three months before an election (an
  // alternate-history outcome): the districts in the east are cut so that the minorities lose half of their seats to the national democrats,
  // and the officials in the commissions take about 5 points of the votes of the left instead of 2. PPS boycotts the election, calls a
  // political strike against the law, or does nothing and stands under the law (the user's note of 27 XII 2026: no observers, „możemy też nic
  // nie robić”); a strike that holds makes the cabinet withdraw the law, and the election goes on as before with the usual 2 points. It
  // replaces the card „Prawica szykuje wybory” of chapter III in this case.
  const RIGHT_LAW = Object.freeze({abuse: 5, cost: 2, right: 3, won_trust: 3, lost_trust: -5, lost_reach: 5,
    boycott: Object.freeze({credibility: 3, factions: Object.freeze({lewica: -3})})});
  const rightLawCase = Q => fourthChapter(Q.S) && rightRuleThree(Q) && government.majorityWithoutPPS(Q.S);
  function rightLawDue(Q) {
    if (!rightLawCase(Q)) return false;
    const S = Q.S, n = S.parliament.next_election, r = c4Record(S);
    return !!n && !n.law && Number.isFinite(n.time) && Q.time >= n.time - 3 && Q.time < n.time && !(r.right_law && r.right_law.election_id === n.id) &&
      !Q.sejm_election_in_progress;
  }
  function rightLawBoycott(S, n) {
    const r = c4Record(S), x = r && r.right_law;
    return !!x && !!n && x.election_id === n.id && x.choice === 'boycott';
  }
  function rightLawStatus(Q, choice) {
    if (!rightLawDue(Q) || ['boycott', 'strike', 'nothing'].indexOf(choice) < 0) return no('');
    return choice === 'strike' && Q.S.party_orgs.cash + 1e-9 < RIGHT_LAW.cost ? no(needsCash(RIGHT_LAW.cost)) : OK;
  }
  function rightLawView(Q) {
    const S = Q.S, B = RIGHT_LAW.boycott, chance = precedentStrikeChance(S);
    Q.pl_c4r_intro = L('The cabinet of the right has carried an electoral law of its own through the Sejm: the districts in the east are cut so that the minorities will lose half of their seats to the national democrats, and officials of the cabinet will sit in the electoral commissions. An election prepared like this will take about ' + RIGHT_LAW.abuse + ' points of the votes of the left and give them to the national democrats.',
      'Rząd prawicy przeprowadził przez Sejm własną ordynację: okręgi na wschodzie wykrojono tak, że mniejszości stracą połowę mandatów na rzecz endecji, a w komisjach wyborczych zasiądą urzędnicy rządu. Tak przygotowane wybory odbiorą lewicy na rzecz endecji około ' + RIGHT_LAW.abuse + ' punktów głosów.');
    Q.pl_c4r_boycott_line = costWords(0) + L('PPS puts up no lists, and until the next election it has no MPs: it brings in no bills and does not vote in the Sejm. Our credibility rises (' + signed(B.credibility) + ') and the discontent of the Left of PPS falls (' + signed(B.factions.lewica) + '), but the national democrats will win even more seats.',
      'PPS nie wystawia list i do następnych wyborów nie ma posłów: nie zgłasza ustaw i nie głosuje w Sejmie. Nasza wiarygodność rośnie (' + signed(B.credibility) + '), a niezadowolenie Lewicy PPS spada (' + signed(B.factions.lewica) + '), ale endecja zdobędzie jeszcze więcej mandatów.');
    const odds = chance >= 0.45 ? L('an even chance', 'równe szanse') : chance >= 0.3 ? L('some chance', 'pewne szanse') : L('a small chance', 'małe szanse');
    Q.pl_c4r_strike_line = costWords(RIGHT_LAW.cost) + L('The strike has ' + odds + ' today. If it holds, the cabinet withdraws the law, the election is held under the old rules (the left loses about ' + RIGHT_ABUSE + ' points) and the unions trust us more (' + signed(RIGHT_LAW.won_trust) + '); if not, the law stays, and the unions lose part of their members (−' + RIGHT_LAW.lost_reach + ') and trust us less (' + signed(RIGHT_LAW.lost_trust) + ').',
      'Strajk ma dziś ' + odds + '. Jeśli się utrzyma, rząd wycofa ordynację, wybory odbędą się na starych zasadach (lewica straci około ' + RIGHT_ABUSE + ' punktów), a związki będą nam bardziej ufać (' + signed(RIGHT_LAW.won_trust) + '); jeśli nie, ordynacja zostaje, a związki tracą część członków (−' + RIGHT_LAW.lost_reach + ') i mniej nam ufają (' + signed(RIGHT_LAW.lost_trust) + ').') + pactWarning(S);
    Q.pl_c4r_strike_why = rightLawStatus(Q, 'strike').reason;
    Q.pl_c4r_nothing_line = costWords(0) + L('We stand under the law of the right: we keep our resources for the campaign and our MPs in the Sejm, but the left will lose about ' + RIGHT_LAW.abuse + ' points of its votes to the national democrats, and the minorities half of their seats.',
      'Startujemy według ordynacji prawicy: zachowujemy środki na kampanię i posłów w Sejmie, ale lewica straci na rzecz endecji około ' + RIGHT_LAW.abuse + ' punktów głosów, a mniejszości połowę mandatów.');
  }
  function rightLawChoose(Q, choice) {
    const status = rightLawStatus(Q, choice);
    if (!status.available) throw new Error('rightLawChoose: ' + choice + (status.reason ? ': ' + status.reason : ''));
    const S = Q.S, t = Q.time, n = S.parliament.next_election, cause = 'chapter_four:right_law:' + choice;
    let won = null, points = RIGHT_LAW.abuse;
    if (choice === 'strike') payCash(S, RIGHT_LAW.cost);
    if (choice === 'boycott') react(Q, {credibility: RIGHT_LAW.boycott.credibility, factions: factionsHere(S, RIGHT_LAW.boycott.factions)}, cause);
    if (choice === 'strike') {
      won = rules.roll(S, cause) < precedentStrikeChance(S);
      rightMove(Q, RIGHT_LAW.right, cause);
      if (won) {
        points = RIGHT_ABUSE;
        unionsTrust(S, RIGHT_LAW.won_trust);
      } else {
        unionsTrust(S, RIGHT_LAW.lost_trust);
        for (const u of Object.keys(S.unions || {})) S.unions[u].reach = clip((S.unions[u].reach || 0) - RIGHT_LAW.lost_reach, 0, 100);
      }
    }
    n.law = won ? null : 'right';
    c4Record(S).right_law = {election_id: n.id, choice: choice, t: t, won: won, points: points};
    c3Record(S).right_election = {election_id: n.id, choice: 'right_law_' + choice, t: t, points: points, applied: null};
    S.history.reasons.push({t: t, kind: 'chapter_four_right_law', choice: choice, won: won, points: points});
    party.writeMirrors(Q);
    Q.pl_c4r_result = choice === 'boycott' ? L('PPS calls on its voters to stay at home and puts up no lists.', 'PPS wzywa swoich wyborców, żeby zostali w domach, i nie wystawia list.') :
      choice === 'nothing' ? L('PPS stands under the law of the right and leaves the commissions to the officials of the cabinet.', 'PPS startuje według ordynacji prawicy i zostawia komisje urzędnikom rządu.') :
        won ? L('The strike holds, and the cabinet of the right withdraws its electoral law. The unions trust us more.', 'Strajk się utrzymuje, a rząd prawicy wycofuje swoją ordynację. Związki bardziej nam ufają.') :
          L('The strike breaks down. The law stays, the police arrest the strike leaders, and the unions lose part of their members.', 'Strajk się załamuje. Ordynacja zostaje, policja aresztuje przywódców strajku, a związki tracą część członków.');
    return c4Record(S).right_law;
  }
  // The votes of an election under the law of the right: a PPS that boycotts gets no votes (its voters stay at home).
  function rightLawVotes(Q, votes) {
    const S = Q.S, n = S.parliament.next_election;
    if (!fourthChapter(S) || !n || n.law !== 'right' || !rightLawBoycott(S, n) || typeof votes.pps !== 'number') return 0;
    const share = votes.pps, rest = 100 - share;
    votes.pps = 0;
    if (rest > 0) for (const p of Object.keys(votes)) votes[p] = votes[p] * 100 / rest;
    c4Record(S).right_law.pps_share = round(share, 4);
    return share;
  }
  // Called by PolishInstitutions.recordSejmElection after the seats are allocated: under the law of the right the minorities lose half of their
  // seats to the national democrats.
  function lawAdjust(Q, pending, allocation) {
    const S = Q.S, n = S.parliament.next_election;
    if (!fourthChapter(S) || pending.first || !n || n.law !== 'right' || !allocation || !allocation.party_seats) return 0;
    const seats = allocation.party_seats, cut = Math.floor((seats.minorities_bloc || 0) / 2);
    if (!cut || typeof seats.zln !== 'number') return 0;
    seats.minorities_bloc -= cut;
    seats.zln += cut;
    for (const list of allocation.lists || []) {
      if (list.members.indexOf('minorities_bloc') >= 0) {
        list.seats -= cut;
        if (list.party_seats) list.party_seats.minorities_bloc -= cut;
      }
      if (list.members.indexOf('zln') >= 0) {
        list.seats += cut;
        if (list.party_seats) list.party_seats.zln += cut;
      }
    }
    c4Record(S).right_law.minorities_cut = cut;
    return cut;
  }
  // The turnout of an election under a law: a boycott of PPS under the law of the right keeps its voters at home.
  function lawTurnout(Q, result) {
    const S = Q.S, r = c4Record(S), x = r && r.right_law;
    if (!result || typeof result.turnout !== 'number' || !x || x.election_id !== result.id || x.choice !== 'boycott' || !x.pps_share) return result ? result.turnout : null;
    result.turnout = Math.round(result.turnout * (1 - x.pps_share / 100) * 10000) / 10000;
    return result.turnout;
  }
  // The sentence of the page of the result.
  function lawResultText(Q, result) {
    const S = Q.S, r = c4Record(S);
    if (!r || !result) return '';
    if (result.law === 'sanacja') {
      return L('The new Sejm has been elected under the law of 1935. ', 'Nowy Sejm wybrano według ordynacji z 1935 roku. ') + (result.law_choice === 'run' ?
        L('The ludowcy, the national democrats and the Christian democrats boycotted the election; our people entered the Sejm only where the assemblies admitted them.',
          'Ludowcy, endecja i chadecja zbojkotowali wybory; nasi ludzie weszli do Sejmu tylko tam, gdzie dopuściły ich zgromadzenia.') :
        L('PPS, the ludowcy, the national democrats and the Christian democrats boycotted it, so almost all the MPs are people of the sanacja, with the representatives of the minorities beside them.',
          'PPS, ludowcy, endecja i chadecja zbojkotowali wybory, więc posłami zostali niemal wyłącznie ludzie sanacji, a obok nich przedstawiciele mniejszości.'));
    }
    if (result.law === 'right') {
      return L('The election was held under the law of the right, and the minorities lost half of their seats to the national democrats.', 'Wybory odbyły się według ordynacji prawicy, a mniejszości straciły połowę mandatów na rzecz endecji.') +
        (r.right_law && r.right_law.choice === 'boycott' ? ' ' + L('PPS boycotted them.', 'PPS je zbojkotowała.') : '');
    }
    return '';
  }
  // A PPS without MPs after a boycott: the Parliament deck is closed until the next election.
  const noMps = S => !!S && fourthChapter(S) && !!S.parliament && (S.parliament.clubs || []).length > 0 && clubOf(S, 'pps') === 0;
  const noMpsMirror = Q => { Q.pl_no_mps = Q && Q.S && noMps(Q.S) ? 1 : 0; return Q.pl_no_mps; };
  const C4_EXPORTS = {
    C4_WINDOWS: C4_WINDOWS, LAW4: LAW4, RIGHT_LAW: RIGHT_LAW, FRONT4: FRONT4, TRIAL4: TRIAL4, STRIKES4: STRIKES4,
    front4Due: front4Due, front4Status: front4Status, front4View: front4View, front4Choose: front4Choose, frontLasts: frontLasts, frontVeto: frontVeto,
    trial4Due: trial4Due, trial4Status: trial4Status, trial4View: trial4View, trial4Choose: trial4Choose,
    funeral4Due: funeral4Due, funeral4View: funeral4View, funeral4Done: funeral4Done, daszynskiDead: daszynskiDead,
    strikes4Due: strikes4Due, strikes4Status: strikes4Status, strikes4View: strikes4View, strikes4Choose: strikes4Choose, chapterFourMonth: chapterFourMonth,
    lwowFresh: lwowFresh, law4Due: law4Due, law4Status: law4Status, law4View: law4View, law4Choose: law4Choose, lawSeats: lawSeats, listsClosed: listsClosed,
    rightLawDue: rightLawDue, rightLawStatus: rightLawStatus, rightLawView: rightLawView, rightLawChoose: rightLawChoose, rightLawVotes: rightLawVotes,
    lawAdjust: lawAdjust, lawTurnout: lawTurnout, lawResultText: lawResultText, noMps: noMps, noMpsMirror: noMpsMirror, c4Card: c4Card, pactBreach: pactBreach,
  };

  return Object.freeze(Object.assign({}, C4_EXPORTS, {
    ARMY: ARMY,
    // Z — 2.09: civil marriage and divorce.
    marriageDue: marriageDue, marriageView: marriageView, marriageStatus: marriageStatus, marriageChoose: marriageChoose,
    // Z — 2.09: the pact with the industrialists.
    pactDue: pactDue, pactWarning: pactWarning, pactView: pactView, pactStatus: pactStatus, pactChoose: pactChoose, pactSettle: pactSettle, pactActive: pactActive,
    // Z — 2.09: the peasant parties unite.
    peasantsCardDue: peasantsCardDue, peasantsView: peasantsView, peasantsStatus: peasantsStatus, peasantsChoose: peasantsChoose,
    peasantsDepart: peasantsDepart, pplpSeats: pplpSeats, slFormed: slFormed, pplpFormed: pplpFormed, wyzwolenieJoined: wyzwolenieJoined,
    peasantsAlliances: peasantsAlliances, pplpReady: pplpReady, peasantsReady: peasantsReady, peasantsSettle: peasantsSettle, peasantsMonth: peasantsMonth,
    // Z — 2.07: the Socialist International.
    LSI: LSI, lsiState: lsiState, lsiRelation: lsiRelation, lsiHas: lsiHas, lsiChange: lsiChange, lsiSettle: lsiSettle, softerKeep: softerKeep,
    viennaDue: viennaDue, viennaStatus: viennaStatus, viennaView: viennaView, viennaChoose: viennaChoose,
    frontDue: frontDue, frontStatus: frontStatus, frontView: frontView, frontChoose: frontChoose, frontOpen: frontOpen, lsiCommunist: lsiCommunist,
    lsiCardAvailable: lsiCardAvailable, lsiOffer: lsiOffer, lsiCardStatus: lsiCardStatus, lsiCardView: lsiCardView, lsiCardChoose: lsiCardChoose,
    brestTrialView: brestTrialView,
    // Z — 2.05: the money from Moscow, the press and the training in the USSR.
    REV: REV, WAR_PARTY_CARDS: WAR_PARTY_CARDS, revolutionReady: revolutionReady, revolutionSettle: revolutionSettle, revolutionOfferDue: revolutionOfferDue,
    revolutionOfferStatus: revolutionOfferStatus, revolutionOfferView: revolutionOfferView, revolutionChoose: revolutionChoose, warChance: warChance,
    warActive: warActive, leadersJailed: leadersJailed, ppsBarred: ppsBarred, barredWhy: barredWhy, civilWarDue: civilWarDue, civilWarStatus: civilWarStatus,
    civilWarView: civilWarView, civilWarChoose: civilWarChoose, civilWarEndDue: civilWarEndDue, civilWarEndView: civilWarEndView, civilWarEndClose: civilWarEndClose,
    revolutionHoldsChapter: revolutionHoldsChapter, revolutionWon: revolutionWon, revolutionReport: revolutionReport, chapterThreeEndText: chapterThreeEndText,
    warCardDue: warCardDue, warCardStatus: warCardStatus, warCardView: warCardView, warCardChoose: warCardChoose, warCardTitle: warCardTitle,
    warDisplay: warDisplay, warMirrors: warMirrors,
    kppReady: kppReady, ludowcyJoin: ludowcyJoin, volunteersSize: volunteersSize, partyLoses: partyLoses, winContinues: winContinues, afterWin: afterWin,
    sanacjaPeopleDue: sanacjaPeopleDue, sanacjaPeopleStatus: sanacjaPeopleStatus, sanacjaPeopleView: sanacjaPeopleView, sanacjaPeopleChoose: sanacjaPeopleChoose,
    MOSCOW: MOSCOW, moscowNext: moscowNext, moscowRiskPoints: moscowRiskPoints, moscowRiskLevel: moscowRiskLevel, moscowSettle: moscowSettle, moscowPaid: moscowPaid,
    moscowOfferDue: moscowOfferDue, moscowOfferStatus: moscowOfferStatus, moscowOfferView: moscowOfferView, moscowOfferChoose: moscowOfferChoose,
    moscowPressDue: moscowPressDue, moscowPressStatus: moscowPressStatus, moscowPressView: moscowPressView, moscowPressChoose: moscowPressChoose,
    trainingAvailable: trainingAvailable, trainingStatus: trainingStatus, trainingView: trainingView, trainingChoose: trainingChoose,
    // Z — 1.98: the plan on the crisis.
    C3_PLANS: C3_PLANS, C3_PLAN: C3_PLAN, C3_STEPS: C3_STEPS, crisisPlanAvailable: crisisPlanAvailable, crisisPlanStatus: crisisPlanStatus,
    crisisPlanView: crisisPlanView, crisisPlanChoose: crisisPlanChoose, crisisPlanCampaign: crisisPlanCampaign, crisisPlanName: crisisPlanName,
    crisisStepDue: crisisStepDue, crisisStepShown: crisisStepShown, crisisStepStatus: crisisStepStatus, crisisStepView: crisisStepView, crisisStepChoose: crisisStepChoose,
    vetoFor: vetoFor, vetoStatus: vetoStatus, vetoView: vetoView, vetoChoose: vetoChoose, vetoDrain: vetoDrain, canDissolve: canDissolve, VETO: VETO,
    C3_ORG: C3_ORG, membersCardAvailable: membersCardAvailable, membersCardStatus: membersCardStatus, membersCardView: membersCardView, membersCardChoose: membersCardChoose,
    unionsCardAvailable: unionsCardAvailable, unionsCardStatus: unionsCardStatus, unionsCardView: unionsCardView, unionsCardChoose: unionsCardChoose,
    armyWords: armyWords,
    armyMoodLevel: armyMoodLevel,
    settleArmyMood: settleArmyMood,
    armyMoodWord: armyMoodWord,
    UNREST_OPTIONS: UNREST_OPTIONS,
    unrestStatus: unrestStatus,
    coupWarningDue: coupWarningDue,
    coupWarningView: coupWarningView,
    coupWarningSeen: coupWarningSeen,
    coupEnding: coupEnding,
    epilogueView: epilogueView,
    historicalCoup: historicalCoup,
    scriptedCoup: scriptedCoup,
    historicalAfterCoup: historicalAfterCoup,
    legalRule: legalRule,
    playingL: playingL,
    legalPauseDue: legalPauseDue,
    legalClubs: legalClubs,
    legalNeedsPPS: legalNeedsPPS,
    legalGovernmentStatus: legalGovernmentStatus,
    legalGovernmentView: legalGovernmentView,
    legalGovernmentChoose: legalGovernmentChoose,
    sulejowekAvailable: sulejowekAvailable, sulejowekStatus: sulejowekStatus,
    coupTrialDue: coupTrialDue, coupTrialStatus: coupTrialStatus, coupTrialView: coupTrialView, coupTrialChoose: coupTrialChoose,
    sulejowekView: sulejowekView,
    sulejowekChoose: sulejowekChoose,
    reckoningDue: reckoningDue,
    reckoningStatus: reckoningStatus,
    reckoningView: reckoningView,
    reckoningChoose: reckoningChoose,
    legalAmendmentDue: legalAmendmentDue,
    legalAmendmentTally: legalAmendmentTally,
    legalAmendmentView: legalAmendmentView,
    legalAmendmentChoose: legalAmendmentChoose,
    legalStage2: legalStage2,
    amnestyDue: amnestyDue, amnestyTally: amnestyTally, amnestyStatus: amnestyStatus, amnestyView: amnestyView, amnestyChoose: amnestyChoose,
    RIGHT_COURSE: RIGHT_COURSE, rightCourseMode: rightCourseMode, rightCourseDue: rightCourseDue, rightCourseStatus: rightCourseStatus,
    rightCourseView: rightCourseView, rightCourseTally: rightCourseTally, rightCourseChoose: rightCourseChoose,
    inquiryDue: inquiryDue, inquiryStatus: inquiryStatus, inquiryChoose: inquiryChoose,
    presidentTermEnd: presidentTermEnd, legalPresidentCandidates: legalPresidentCandidates, legalPresidentDue: legalPresidentDue,
    legalPresidentStatus: legalPresidentStatus, legalPresidentView: legalPresidentView, legalPresidentChoose: legalPresidentChoose,
    legalPresidentLast: legalPresidentLast,
    benefitCutDue: benefitCutDue, benefitCutStatus: benefitCutStatus, benefitCutView: benefitCutView, benefitCutChoose: benefitCutChoose,
    legalPacificationMode: legalPacificationMode, legalPacificationDue: legalPacificationDue, legalPacificationStatus: legalPacificationStatus,
    legalPacificationView: legalPacificationView, legalPacificationChoose: legalPacificationChoose,
    legalArrestsRoll: legalArrestsRoll, legalArrestsDue: legalArrestsDue, legalArrestsStatus: legalArrestsStatus, legalArrestsView: legalArrestsView,
    legalArrestsChoose: legalArrestsChoose, legalStrikeChance: legalStrikeChance, LEGAL_ARRESTS_EFFECTS: LEGAL_ARRESTS_EFFECTS,
    legalFalls: legalFalls, legalDissolutionDue: legalDissolutionDue, legalSettle: legalSettle, legalComparison: legalComparison,
    // Z — 1.56: the path C.
    shadowPath: shadowPath, shadowRule: shadowRule, playingC: playingC, shadowThreat: shadowThreat, shadowLive: shadowLive, shadowLiveRule: shadowLiveRule,
    shadowExtremes: shadowExtremes, shadowNonparty: shadowNonparty, shadowTrigger: shadowTrigger, shadowAgreement: shadowAgreement, sejmInspector: sejmInspector,
    shadowStart: shadowStart, shadowSettle: shadowSettle, SHADOW_WARNING_LAST: SHADOW_WARNING_LAST, SHADOW_COUP_LAST: SHADOW_COUP_LAST,
    shadowSwitch: shadowSwitch, shadowPeaceful: shadowPeaceful, shadowAfterCoup: shadowAfterCoup, shadowEntryPage: shadowEntryPage,
    ULTIMATUM_EFFECTS: ULTIMATUM_EFFECTS, ultimatumDue: ultimatumDue, mediationChance: mediationChance, ultimatumStatus: ultimatumStatus,
    ultimatumView: ultimatumView, ultimatumChoose: ultimatumChoose,
    shadowVariant: shadowVariant, shadowAfterElection: shadowAfterElection, shadowSummary: shadowSummary, SHADOW_CAMP: SHADOW_CAMP,
    campName: campName, writeCampMirrors: writeCampMirrors, znrPassed: znrPassed, ZNR_PASSED: ZNR_PASSED, amnestyShadow: amnestyShadow, AMNESTY_SHADOW_EFFECTS: AMNESTY_SHADOW_EFFECTS,
    hromadaView: hromadaView,
    hromadaMinistry: hromadaMinistry,
    CHAPTER_TWO_PATHS: CHAPTER_TWO_PATHS,
    COUP_SEEDS: COUP_SEEDS,
    chapterTwoPath: chapterTwoPath,
    chapterTwoEnter: chapterTwoEnter,
    chapterTwoNext: chapterTwoNext,
    // Z — 1.97: chapter III.
    chapterThreeRegime: chapterThreeRegime,
    // Z — 2.04: the nationalist coup and the trust of the police.
    NAT: NAT, NAT_ARMY: NAT_ARMY, NAT_EFFECTS: NAT_EFFECTS, POLICE_TRUST: POLICE_TRUST, POLICE_UNION: POLICE_UNION,
    nationalClimate: nationalClimate, nationalSettle: nationalSettle, natShares: natShares, policeTrust: policeTrust, policeLevel: policeLevel,
    changePoliceTrust: changePoliceTrust, policeWords: policeWords, policeSentence: policeSentence, policeTrustCounts: policeTrustCounts,
    violenceDue: violenceDue, violenceStatus: violenceStatus, violenceView: violenceView, violenceChoose: violenceChoose,
    ralliesDue: ralliesDue, ralliesStatus: ralliesStatus, ralliesView: ralliesView, ralliesChoose: ralliesChoose,
    plotDue: plotDue, plotStatus: plotStatus, plotView: plotView, plotChoose: plotChoose,
    natCoupDue: natCoupDue, natCoupView: natCoupView, natStanceStatus: natStanceStatus, natCoupStance: natCoupStance,
    natCommitStatus: natCommitStatus, natCoupCommit: natCoupCommit, natCoupClose: natCoupClose,
    policeUnionAvailable: policeUnionAvailable, policeUnionStatus: policeUnionStatus, policeUnionView: policeUnionView, policeUnionChoose: policeUnionChoose,
    chapterThreeEnter: chapterThreeEnter,
    // Z — 2.10: chapter IV.
    C4_START: C4_START, C4_END: C4_END, fourthChapter: fourthChapter, lateChapter: lateChapter, lateOpen: lateOpen,
    chapterFourEnter: chapterFourEnter, chapterFourNext: chapterFourNext, chapterFourEntryDue: chapterFourEntryDue, chapterFourMonthDue: chapterFourMonthDue,
    chapterFourPassMonth: chapterFourPassMonth, chapterFourOpeningView: chapterFourOpeningView, chapterFourOpeningDone: chapterFourOpeningDone,
    chapterFourEndText: chapterFourEndText, campNameMonth: campNameMonth, c4Elections: c4Elections, pilsudskiDies: pilsudskiDies, installRecoveryFour: installRecoveryFour,
    chapterThreeNext: chapterThreeNext,
    chapterThreeMonthDue: chapterThreeMonthDue,
    chapterThreePassMonth: chapterThreePassMonth,
    chapterThreeEntryDue: chapterThreeEntryDue,
    chapterThreeOpeningView: chapterThreeOpeningView,
    chapterThreeOpeningDone: chapterThreeOpeningDone,
    chapterThreeInputs: chapterThreeInputs,
    chapterThreeVoters: chapterThreeVoters,
    chapterThreeTrend: chapterThreeTrend,
    chapterThreeTurnout: chapterThreeTurnout,
    chapterThreeDeathVersion: chapterThreeDeathVersion,
    chapterThreeDeathText: chapterThreeDeathText,
    chapterThreeComparison: chapterThreeComparison,
    C3_START: C3_START,
    C3_END: C3_END,
    C3_SHOCKS: C3_SHOCKS,
    C3_POLICY: C3_POLICY,
    C3_TURNOUT: C3_TURNOUT,
    chapterTwoBilansView: chapterTwoBilansView,
    chapterTwoOpeningView: chapterTwoOpeningView,
    chapterTwoGovernmentStatus: chapterTwoGovernmentStatus,
    chapterTwoGovernmentView: chapterTwoGovernmentView,
    chapterTwoGovernmentChoose: chapterTwoGovernmentChoose,
    sanacjaStrength: sanacjaStrength,
    ppsLeverage: ppsLeverage,
    sanacjaNeedsPPS: sanacjaNeedsPPS,
    CHAPTER_TWO_PAUSE: CHAPTER_TWO_PAUSE,
    sanacjaRule: sanacjaRule,
    chapterTwoStart: chapterTwoStart,
    presidentStatus: presidentStatus,
    presidentView: presidentView,
    presidentNominate: presidentNominate,
    presidentFirstLast: presidentFirstLast,
    presidentSecond: presidentSecond,
    presidentFinal: presidentFinal,
    sanacjaAmendmentDue: sanacjaAmendmentDue,
    sanacjaAmendmentChoose: sanacjaAmendmentChoose,
    sanacjaConfidenceDue: sanacjaConfidenceDue,
    sanacjaConfidenceChoose: sanacjaConfidenceChoose,
    pressDecreeDue: pressDecreeDue,
    pressDecreeView: pressDecreeView,
    pressDecreeChoose: pressDecreeChoose,
    sanacjaMinisterDue: sanacjaMinisterDue,
    sanacjaMinisterView: sanacjaMinisterView,
    sanacjaMinisterChoose: sanacjaMinisterChoose,
    landownersDue: landownersDue,
    landownersChoose: landownersChoose,
    hromadaDue: hromadaDue,
    hromadaChoose: hromadaChoose,
    sanacjaStanceAvailable: sanacjaStanceAvailable,
    sanacjaStanceStatus: sanacjaStanceStatus,
    sanacjaStanceView: sanacjaStanceView,
    sanacjaStanceChoose: sanacjaStanceChoose,
    SANACJA_PORTFOLIOS: SANACJA_PORTFOLIOS,
    portfolioPickPending: portfolioPickPending,
    portfolioPickStatus: portfolioPickStatus,
    portfolioPickView: portfolioPickView,
    portfolioPickChoose: portfolioPickChoose,
    sanacjaOrgsAvailable: sanacjaOrgsAvailable,
    sanacjaOrgsChoose: sanacjaOrgsChoose,
    countryNotice: countryNotice,
    sejmHostile: sejmHostile,
    BBWR_SOURCES: BBWR_SOURCES,
    bbwrFounded: bbwrFounded,
    foundBBWR: foundBBWR,
    bbwrNoticeDue: bbwrNoticeDue,
    bbwrNoticeView: bbwrNoticeView,
    electionAbuse: electionAbuse,
    CAMP_LISTS: CAMP_LISTS,
    campListStatus: campListStatus,
    campListChoose: campListChoose,
    earlyElectionAvailable: earlyElectionAvailable,
    earlyElectionChoose: earlyElectionChoose,
    contestDue: contestDue,
    contestChoose: contestChoose,
    speaker1928Effects: speaker1928Effects,
    chapterTwoPauseDue: chapterTwoPauseDue,
    maydayDue: maydayDue,
    campPremier: campPremier,
    namedayDue: namedayDue,
    namedayView: namedayView,
    namedayStatus: namedayStatus,
    namedayChoose: namedayChoose,
    courtsDue: courtsDue,
    courtsView: courtsView,
    courtsStatus: courtsStatus,
    courtsChoose: courtsChoose,
    owpDue: owpDue, owpView: owpView, ourRuleThree: ourRuleThree, precedentDue: precedentDue, precedentView: precedentView, precedentStatus: precedentStatus, precedentChoose: precedentChoose, openPresidentDue: openPresidentDue, openPresidentView: openPresidentView, openPresidentStatus: openPresidentStatus, openPresidentChoose: openPresidentChoose, openPresidentLast: openPresidentLast, openPresidentCandidates: openPresidentCandidates, rightRuleThree: rightRuleThree, rightSettle: rightSettle, youngDue: youngDue, youngView: youngView, youngStatus: youngStatus, youngChoose: youngChoose, nationalDue: nationalDue, nationalView: nationalView, nationalStatus: nationalStatus, nationalChoose: nationalChoose, nationalCounts: nationalCounts, rightElectionDue: rightElectionDue, rightElectionView: rightElectionView, rightElectionStatus: rightElectionStatus, rightElectionChoose: rightElectionChoose, witosSettle: witosSettle, witosAbroad: witosAbroad, onrDue: onrDue, onrView: onrView, onrStatus: onrStatus, onrChoose: onrChoose,
    ourAmendmentAvailable: ourAmendmentAvailable, ourAmendmentStatus: ourAmendmentStatus, ourAmendmentView: ourAmendmentView, ourAmendmentChoose: ourAmendmentChoose,
    ourAmendmentCounts: ourAmendmentCounts,
    ministerShotDue: ministerShotDue, ministerShotView: ministerShotView, ministerShotStatus: ministerShotStatus, ministerShotChoose: ministerShotChoose,
    owpStatus: owpStatus,
    owpChoose: owpChoose,
    berezaDue: berezaDue,
    berezaView: berezaView,
    berezaStatus: berezaStatus,
    berezaChoose: berezaChoose,
    brestTrialDue: brestTrialDue,
    brestTrialStatus: brestTrialStatus,
    brestTrialChoose: brestTrialChoose,
    insuranceDue: insuranceDue,
    insuranceStatus: insuranceStatus,
    insuranceChoose: insuranceChoose,
    c3PresidentDue: c3PresidentDue,
    c3PresidentView: c3PresidentView,
    c3PresidentStatus: c3PresidentStatus,
    c3PresidentChoose: c3PresidentChoose,
    constitutionDue: constitutionDue,
    constitutionView: constitutionView,
    constitutionStatus: constitutionStatus,
    constitutionTally: constitutionTally,
    constitutionChoose: constitutionChoose,
    termsAvailable: termsAvailable,
    termsView: termsView,
    termsStatus: termsStatus,
    termsChoose: termsChoose,
    financeDue: financeDue,
    financeView: financeView,
    financeStatus: financeStatus,
    financeChoose: financeChoose,
    squadsDue: squadsDue,
    squadsStatus: squadsStatus,
    squadsView: squadsView,
    squadsChoose: squadsChoose,
    minorityListShown: minorityListShown,
    minorityListStatus: minorityListStatus,
    minorityListChoose: minorityListChoose,
    schoolReformShown: schoolReformShown,
    schoolReformStatus: schoolReformStatus,
    schoolReformView: schoolReformView,
    schoolReformChoose: schoolReformChoose,
    maydayChoose: maydayChoose,
    lsiDue: lsiDue,
    lsiChoose: lsiChoose,
    abusesDue: abusesDue,
    abusesStatus: abusesStatus,
    abusesChoose: abusesChoose,
    colonelsDue: colonelsDue,
    colonelsStatus: colonelsStatus,
    colonelsChoose: colonelsChoose,
    centrolewAvailable: centrolewAvailable,
    centrolewChoose: centrolewChoose,
    centrolewStatus: centrolewStatus,
    centrolewView: centrolewView,
    centrolewDecline: centrolewDecline,
    stage3: stage3,
    sejmConflict: sejmConflict,
    sabresDue: sabresDue,
    sabresStatus: sabresStatus,
    sabresView: sabresView,
    sabresChoose: sabresChoose,
    demandDue: demandDue,
    demandView: demandView,
    demandChoose: demandChoose,
    resistChance: resistChance,
    organisationsChance: organisationsChance,
    noConfidenceAvailable: noConfidenceAvailable,
    noConfidenceTally: noConfidenceTally,
    noConfidenceView: noConfidenceView,
    noConfidenceChoose: noConfidenceChoose,
    congressDue: congressDue,
    congressView: congressView,
    congressChoose: congressChoose,
    centrolewListPartners: centrolewListPartners,
    agreementListsShown: agreementListsShown,
    agreementListView: agreementListView,
    dissolutionDue: dissolutionDue,
    dissolveSejm: dissolveSejm,
    bbwrWave: bbwrWave,
    arrestsRoll: arrestsRoll,
    brestDue: brestDue,
    brestStatus: brestStatus,
    brestView: brestView,
    brestChoose: brestChoose,
    brestCabinetDue: brestCabinetDue,
    brestCabinetView: brestCabinetView,
    brestCabinetChoose: brestCabinetChoose,
    strikeChance: strikeChance,
    armedChance: armedChance,
    robotnikDue: robotnikDue,
    robotnikChoose: robotnikChoose,
    pacificationDue: pacificationDue,
    pacificationView: pacificationView,
    pacificationChoose: pacificationChoose,
    DEPRESSION_SHOCKS: DEPRESSION_SHOCKS,
    electionIntro: electionIntro,
    chapterTwoRepublicVerdict: chapterTwoRepublicVerdict,
    chapterTwoComparison: chapterTwoComparison,
    controlSteps: controlSteps,
    coupDeterred: coupDeterred,
    premierCardAvailable: premierCardAvailable, premierView: premierView,
    legalPresidentProfile: legalPresidentProfile,
    railStrong: railStrong,
    militiaStrong: militiaStrong,
    militiaArmed: militiaArmed,
    workersGuard: workersGuard,
    unrestView: unrestView,
    unrestChoose: unrestChoose,
    armyNotice: armyNotice,
    armyMoodDue: armyMoodDue,
    armyMoodView: armyMoodView,
    armyMoodSeen: armyMoodSeen,
    migrateArmy: migrateArmy,
    resolveCoup: resolveCoup,
    feasibleOffers: feasibleOffers,
    initialStrikeForce: initialStrikeForce,
    COUP_VICTORY: COUP_VICTORY,
    MILITIA_COUP_FACTOR: MILITIA_COUP_FACTOR,
    SEJM_DEFENCE: SEJM_DEFENCE,
    FORCE_PROFILE_ID: FORCE_PROFILE_ID,
    FORCES: FORCES,
    LOGISTICS: LOGISTICS,
    OVERSIGHT_FORCE: OVERSIGHT_FORCE,
    forceName: forceName,
    CONCESSIONS: CONCESSIONS,
    REVIEW_MONTHS: REVIEW_MONTHS,
    ready: ready,
    attachSecurityState: attachSecurityState,
    forceOf: forceOf,
    effectiveLoyalty: effectiveLoyalty,
    readinessOf: readinessOf,
    capacity: capacity,
    knownView: knownView,
    defenseView: defenseView,
    assessStatus: assessStatus,
    assess: assess,
    protectionCapacity: protectionCapacity,
    professionalized: professionalized,
    investigated: investigated,
    protectionExecuted: protectionExecuted,
    shiftLoyalty: shiftLoyalty,
    moveLoyalty: moveLoyalty,
    promotionTarget: promotionTarget,
    promoteOfficers: promoteOfficers,
    PILS_OPTIONS: PILS_OPTIONS,
    pilsOptionStatus: pilsOptionStatus,
    pilsChoose: pilsChoose,
    armyControlled: armyControlled,
    pilsScore: pilsScore,
    pilsAgreement: pilsAgreement,
    pilsCardAvailable: pilsCardAvailable, pilsPostHeld: pilsPostHeld,
    concessionStatus: concessionStatus,
    concessionChoose: concessionChoose,
    cabinetConcession: cabinetConcession,
    executeAgreement: executeAgreement,
    reviewAgreements: reviewAgreements,
    breakAgreement: breakAgreement,
    credibleStandDown: credibleStandDown,
    premierAwaiting: premierAwaiting,
    COUP_PROFILE_ID: COUP_PROFILE_ID,
    COUP_WINDOW_FROM: COUP_WINDOW_FROM,
    COUP_GATES: COUP_GATES,
    STANCE_SIDE: STANCE_SIDE,
    COMMITMENTS: COMMITMENTS,
    contributionOf: contributionOf,
    coupGates: coupGates,
    checkCoupGates: checkCoupGates,
    coupDue: coupDue,
    coupBegin: coupBegin,
    stancePreview: stancePreview,
    coupStanceStatus: coupStanceStatus,
    coupStance: coupStance,
    militiaPeopleFree: militiaPeopleFree,
    militiaCall: militiaCall,
    railCall: railCall,
    coupCommitStatus: coupCommitStatus,
    coupCommit: coupCommit,
    finishCoup: finishCoup,
    coupView: coupView,
    coupStep: coupStep,

    pilsView: pilsView,
    PILS_OPTIONS: PILS_OPTIONS,
    fileInspectorate: fileInspectorate,
    settleMonth: settleMonth,
    statusLine: statusLine,
  }));
}));
