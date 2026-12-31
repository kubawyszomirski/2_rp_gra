'use strict';
// Scripted PPS strategies for whole campaigns (implementation plan, stage 8a; technical reference 17.16.7
// and 21.2). A strategy plays through the real scenes of the game: each month it tries the actions of its
// priority list until one uses the month, takes free adviser steps first and answers events and sequences
// with fixed choices. Deck cards are opened directly, without drawing the hand of three cards: access to the
// planned cards is controlled, as in the M02 analyses (17.16.10), and the report states it.
const dendry = require('./dendry.js');

const ym = t => {
  const y = 1922 + Math.floor((t - 1) / 12), m = ((t - 1) % 12) + 1;
  return y + '-' + String(m).padStart(2, '0');
};

function options(engine) {
  return (engine.getCurrentChoices() || []).map((c, i) => ({ id: c.id, i, ok: c.canChoose !== false }));
}

function pick(engine, id) {
  const o = options(engine).find(c => c.id === id && c.ok);
  if (!o) return false;
  engine.choose(o.i);
  return true;
}

// ---- Paths of the month's actions: an entry (a choice of main, or a card scene opened directly) and steps.
// Z — 0.57: the party agenda, the unions and the protection of the unemployed are deck cards, opened directly like the
// others.
const P = {
  // Z — 0.78 (decision 4A): two kinds of organisational work on the agenda; the game picks the weakest branch and the groups of
  // the character of the party, so the branch or class named by a strategy is no longer used.
  organize: () => ['polish_party_agenda', 'polish_party_agenda.organize_unions'],
  // Z — 1.19 (decisions 1A and 2B of 22 XI 2026): six kinds of work on the agenda, each building a characteristic; the
  // collection left the game, and the dues bring money every month.
  work: kind => ['polish_party_agenda', 'polish_party_agenda.' + kind],
  // Z — 0.78: the TUR courses are a card of their own; the game picks the branch (the one that trusts PPS least).
  cadres: () => ['polish_party_tur', 'polish_party_tur.union_cadres'],
  // Z — 0.78: the card of the organisations takes one investment at once; a second one named here waits for another month.
  orgs: a => ['polish_party_organizations', 'polish_party_organizations.' + a],
  // Z — 1.90 (decision 3A): the options of the Milicja are on the card of the organisations.
  militia: step => ['polish_party_organizations', 'polish_party_militia.' + step],
  // Z — 0.77: a campaign on a matter is on the Campaign card; the Press card has the rest. Z — 0.80: the rallies before an election left the card.
  campaign: issue => ['polish_party_campaign', 'polish_party_campaign.' + issue],
  press: option => ['polish_party_media', 'polish_party_media.' + option],
  // Z — 1.64 (decision 2A): one talk with the clubs of the minorities instead of the two separate talks.
  // Z — 1.64/1.65: the talks are by groups — the minorities, the parliamentary left (PSL Wyzwolenie and NPR), the right (the Christian
  // Democrats and the National Democrats); PSL Piast alone.
  talk: party => ['inter_party_relationships', 'inter_party_relationships.' + ({jewish_rep: 'minorities', other_minorities_rep: 'minorities',
    psl_wyzwolenie: 'left', npr: 'left', pschd: 'right', zln: 'right'}[party] || party)],
  // Z — 0.87: the card of a dispute; a strike goes through its page (the goal, no communists, no Milicja) to the announcement.
  union: step => ['polish_union_agenda', 'polish_union_agenda.' + step],
  strike: goal => ['polish_union_agenda', 'polish_union_agenda.start', 'polish_union_agenda.g_' + goal, 'polish_union_agenda.launch'],
  // Z — 0.81: the bill of the legislative initiative (the card replaced the bill D and the parliamentary control of the army).
  // Z — 1.09: the laws are on two cards (labour and the economy; the state and society).
  // Z — 1.45 (U1A): each bill has its own card; its option of filing (or of proposing it to the partners in a cabinet) is @file.
  initiative: id => { const card = globalThis.PolishProjects.initiativeCardOf(id); return [card, card + '.file']; },
  gov: (card, option) => [card, card + '.' + option],
  support: option => ['polish_government_support', 'polish_government_support.' + option],
  // Z — 0.64: a PPS member raises the same demands on the coalition card of the Government deck.
  coalition: option => ['polish_coalition_affairs', 'polish_government_support.' + option],
  adviser: (who, action) => ['main:' + who, who + '.' + action],
  // Z — 1.42 (decision K2A): the defence of the constitution, formerly an action of Niedziałkowski, is a card of the party.
  defence: () => ['polish_party_constitution_defence', 'polish_party_constitution_defence.defend'],
};

// Runs one path from main. Returns false when a step is not available; the card is then closed.
function runPath(engine, path) {
  engine.goToScene('main');
  const [entry, ...steps] = path;
  if (entry.startsWith('main:')) {
    if (!pick(engine, entry.slice(5))) return false;
  } else {
    const scene = engine.game.scenes[entry];
    if (!scene || (scene.viewIf && !engine._runPredicate(scene.viewIf, true))) return false;
    engine.goToScene(entry);
  }
  for (const id of steps) {
    if (!pick(engine, id)) {
      if (!pick(engine, 'easy_discard')) engine.goToScene('main');
      if (engine.state.sceneId !== 'main') engine.goToScene('main');
      return false;
    }
  }
  return true;
}

// ---- The cabinet formation (card 7.1): one offer; a missing option keeps the default of the screen.
function form(engine, params) {
  if (engine.state.sceneId === 'sejm_election.government' && !pick(engine, 'polish_cabinet_formation')) return false;
  if (engine.state.sceneId !== 'polish_cabinet_formation') return false;
  const F = 'polish_cabinet_formation.';
  const at = page => engine.state.sceneId === F + page;
  // Z — 0.71: the wizard. The variant carries the role of PPS (a party cabinet with PPS in it, a cabinet of experts
  // supported from outside, opposition); the prime minister and the portfolios have pages only when there is a choice.
  const draft = () => engine.state.qualities.S.negotiation.draft;
  // Z — 1.89 (decision 10A): with opposition as the only possibility the card has one answer, then the result.
  if (pick(engine, F + 'stay_out')) { pick(engine, F + 'done'); return true; }
  if (!pick(engine, F + 'variants')) return false;
  // A variant that cannot be chosen keeps the default offer of the screen, as the one-screen formation did; then opposition.
  const preset = draft().pps_mode === 'opposition' ? 'opposition' : draft().configuration_id;
  const variant = params.mode === 'opposition' || !params.configuration ? 'opposition' : params.configuration;
  if (!pick(engine, F + 'var_' + variant) && !pick(engine, F + 'var_' + preset) && !pick(engine, F + 'var_opposition')) return false;
  if (at('premier')) {
    if (!(params.candidate && pick(engine, F + 'cand_' + params.candidate)) && !pick(engine, F + 'cand_' + draft().candidate_id)) {
      const first = options(engine).find(c => c.id.startsWith(F + 'cand_') && c.ok);
      if (!first) return false;
      engine.choose(first.i);
    }
  }
  if (at('portfolio_menu')) {
    // Z — 0.61: the portfolios are bought with influence points; a greyed one is skipped.
    if (params.claim) {
      for (const c of options(engine).filter(c => c.id.startsWith(F + 'drop_'))) pick(engine, c.id);
      for (const key of params.claim) pick(engine, F + 'take_' + key);
    }
    pick(engine, F + 'ports_next');
  }
  // Z — 1.89 (decision 18A): with nothing to set on the summary the offer goes at once and the result follows.
  if (at('result')) { pick(engine, F + 'done'); return true; }
  if (!at('summary')) return false;
  // Z — 0.88 (decision 2A): one switch for each minority club; `true` asks both, `false` asks neither.
  if (params.minorities === true || params.minorities === false) {
    for (const club of ['jewish_rep', 'other_minorities_rep']) {
      if ((engine.state.qualities['pl_form_min_' + club + '_mark'] === '■') !== params.minorities) pick(engine, F + 'min_' + club);
    }
  }
  if (params.terms && pick(engine, F + 'terms_menu') && !pick(engine, F + 'terms_' + params.terms)) pick(engine, F + 'back');
  if (!pick(engine, F + 'submit')) {
    // The offer cannot be submitted as set: PPS stays out of the cabinet instead.
    engine.goToScene(F + 'variants');
    if (!pick(engine, F + 'var_opposition')) return false;
    if (!at('result') && !pick(engine, F + 'submit')) return false;
  }
  pick(engine, F + 'done');
  return true;
}

// ---- Context of one month for the planners.
function context(engine) {
  const Q = engine.state.qualities, S = Q.S, G = globalThis.PolishGovernment, R = globalThis.PolishRules;
  const T = (y, m) => R.timeOf(y, m);
  const cab = S.cabinet;
  const militaryCase = Object.values(S.politics.cases || {}).find(c => c.kind === 'military' && c.status === 'open') || null;
  const wageCase = Object.values(S.strikes.records || {}).find(r => r.kind === 'wage_case' && ['open', 'negotiating', 'active', 'settlement_pending'].includes(r.status)) || null;
  return {
    engine, Q, S, t: Q.time, T, year: Q.year, month: Q.month,
    stance: G.ppsStance(S),
    holds: p => !!cab && cab.status === 'active' && cab.portfolios[p] === 'pps',
    cash: S.party_orgs.cash,
    reach: b => S.unions[b] ? S.unions[b].reach : 0,
    militiaStage: S.militia.stage,
    militaryCase, wageCase,
    pilsAgreement: S.actors.pilsudski ? S.actors.pilsudski.agreement_id : null,
    projects: (type, statuses) => Object.values(S.projects).filter(p => p.type === type && (!statuses || statuses.includes(p.status))),
    before: (y, m) => Q.time < T(y, m),
    after: (y, m) => Q.time >= T(y, m),
    beforeElection: months => S.parliament.next_election && typeof S.parliament.next_election.t === 'number' &&
      S.parliament.next_election.t - Q.time <= months && S.parliament.next_election.t >= Q.time,
  };
}

// Stage 8 (decision A4): a strategy that wants to enter a cabinet first raises its relations by talks (8.1: +4, every
// 3 months per partner), as the C run of M02 did (8.9: one more contact with ZLN): the gates of the centre-left before
// 1924, the partners of the broad cabinet of Skrzyński from 1924. The targets are those of the bots, not of the game.
const TARGETS = { early: { psl_piast: 60, npr: 60, psl_wyzwolenie: 55 }, broad: { zln: 40, pschd: 55, psl_piast: 60, npr: 60 } };
const prepare = (ctx, which) => {
  const R = ctx.S.actors.relations, targets = TARGETS[which];
  const due = Object.keys(targets).filter(p => (R[p] || 0) < targets[p]).sort((a, b) => (R[a] - targets[a]) - (R[b] - targets[b]));
  return due.map(p => P.talk(p));
};
const lowest = (ctx, branches) => branches.slice().sort((a, b) => ctx.reach(a) - ctx.reach(b) || (a < b ? -1 : 1))[0];

// ---- Default answers of events and sequences, by option ID in order of preference.
const PASSIVE_EVENTS = {
  // Z — 0.72: B1 has one answer; the formation itself is answered by each strategy's formation.
  polish_event_cabinet_1922: ['formation'],
  // Z — 1.66 (decision 2): B2 is an event again; the bots do not react, as they never played the timed card of 0.56–1.65.
  // Z — 1.86 (decision 2A): „Nie reaguj” is one option with the reform, „Nie wchodź w spór”; the bots take it.
  polish_event_pils_criticism: ['reform'],
  polish_event_assassination_response: ['restraint'],
  polish_event_niewiadomski_cult: ['stay_out'],
  // Z — 1.24: the card of the unrest in the army; the bots wave it off, as they used to read the event.
  polish_event_army_mood: ['ignore'],
  // Z — 1.27: the opposition's motion of no confidence; the bots let the Sejm vote.
  polish_gov_no_confidence: ['vote'],
  // Z — 0.87: the card of a dispute (urgent; tried before the month's plan) and the urgent card of the government's offer.
  polish_union_agenda: ['drop'],
  polish_strike_offer: ['accept', 'continue', 'end'],
  polish_event_stabilization: ['wait', 'gradual'],
  polish_event_credit_crisis: ['none'],
  // Z — 1.05: the departure of Piłsudski in July 1923 — the bots stay silent.
  polish_event_pils_departure: ['silent'],
  // Z — 2.27: foreign policy — the bots take the historical course.
  polish_event_border_1923: ['seen', 'promise', 'leave'],
  polish_event_stolpce: ['corps', 'police'],
  polish_event_benes: ['sign', 'leave'],
  polish_event_locarno: ['support', 'sign'],
  // Z — 2.28: foreign policy in chapter II.
  polish_event_prague_staffs: ['intelligence', 'leave'],
  polish_event_lithuania: ['nothing'],
  // Z — 2.29: foreign policy in chapter III.
  polish_event_moscow_pact: ['sign', 'seen'],
  polish_event_prague_friendship: ['evade', 'leave'],
  polish_event_berlin_declaration: ['refuse', 'leave', 'criticise', 'seen'],
  polish_event_minorities_treaty: ['keep', 'leave'],
  polish_event_eastern_pact: ['refuse', 'leave'],
  // Z — 2.30: the news from the world and foreign policy in chapter IV.
  polish_event_hitler_chancellor: ['seen'],
  polish_event_rhineland: ['seen'],
  polish_event_anschluss: ['seen'],
  polish_event_sudetes: ['seen'],
  polish_event_hitler_breaks: ['seen'],
  polish_event_french_loan: ['arms'],
  polish_event_spain_aid: ['collect', 'aside'],
  polish_event_spain_arms: ['quiet'],
  polish_event_kowno: ['ultimatum', 'leave'],
  polish_event_zaolzie: ['ultimatum', 'leave', 'march'],
  // Z — 2.31: the concessions to Hitler — the bots never accept the demands and never give up Pomerania.
  polish_event_hitler_demands: ['secret', 'keep', 'demand', 'leave'],
  polish_event_gdansk_ceded: ['protest'],
  polish_event_pomerania_demand: ['refuse', 'demand', 'leave'],
  polish_event_pomerania_ceded: ['protest'],
  // Z — 2.32: the alliance of the authoritarian right with Hitler and the laws against the Jews.
  polish_event_pact: ['all', 'club'],
  polish_event_pact_strike: ['refuse'],
  polish_event_pact_officers: ['refuse'],
  polish_event_pact_coup: ['seen'],
  polish_event_c4_jewish_laws: ['comply'],
  // Z — 2.33: the alliance with Czechoslovakia — the bots keep away from it.
  polish_event_olza: ['reject'],
  polish_event_prague_alliance: ['refuse', 'leave'],
  polish_event_prague_call: ['refuse', 'leave', 'wait'],
  polish_event_last_days: ['wait', 'seen'],
  // Z — 2.34: the army.
  polish_event_army_money: ['none'],
  polish_event_army_command: ['leave'],
  polish_event_army_people: ['propose', 'aside', 'none'],
  polish_event_army_plan: ['border', 'leave'],
  // Z — 2.35: the alliance with the Soviet Union — the bots accept nothing.
  polish_event_comintern: ['refuse'],
  polish_event_soviet_air: ['refuse'],
  polish_event_soviet_garrisons: ['refuse'],
  polish_event_soviet_coup: ['defend'],
  // Z — 2.36: the strong West — the bots take the historical course.
  polish_event_paris_talks: ['accept'],
  polish_event_passage: ['refuse', 'leave'],
  // Z — 1.61: the open letter of the KPP in April 1923 and 1926 — the bots refuse, as PPS did in 1923.
  polish_event_kpp_letter: ['refuse'],
  // Z — 1.69 (decision 3O): the committees of the unemployed — a passive PPS does nothing.
  polish_event_unemployed_committees: ['nothing'],
  polish_event_austerity_1926: ['maintain'],
  polish_event_faction_split: ['accept'],
  // Z — 0.57: the joint list is an event two months before the vote.
  polish_list_agreement: ['alone'],
  polish_speaker_election: ['daszynski'],
  polish_presidential_first: ['decline_daszynski'],
  polish_presidential_second: ['do_not_run_daszynski_second'],
  polish_budget_package: ['refuse', 'later'],
  // Z — 1.12: a strike while PPS governs — a passive PPS does nothing.
  polish_gov_strike: ['nothing'],
  // Z — 1.13: the right on the streets while PPS governs — the bots make concessions.
  polish_gov_right_protests: ['concede'],
  // Z — 1.46: the cuts of spring 1926 while PPS sits in a cabinet — a passive PPS puts its name to them.
  polish_gov_budget_cuts: ['stay'],
  // Z — 1.78: the debate on our bill — a passive PPS votes it as it is and does nothing more outside the Sejm.
  polish_initiative_vote: ['vote', 'plain', 'nothing'],
  // Z — 0.82: the motions PPS supports in the constitutional debate, in its order (none by default); the vote card has one answer.
  constitution_debate: [],
  polish_constitution_vote: ['resolve'],
  polish_government_response: ['maintain', 'motion_refuse', 'later'],
  // Z — 1.87 (decision 3B): the agreement in defence of the Republic is an event of chapter II; a passive PPS joins none.
  polish_event_centrolew: ['without_agreement'],
  // Z — 1.88 (decision 1B): the arrests of the opposition while PPS stands beside the cabinet; a passive PPS says nothing.
  polish_event_brest_cabinet: ['silent'],
  coup_stance: 'mediate', coup_commit: 'none', coup_f9: 'accept',
};

const ACTIVE_EVENTS = Object.assign({}, PASSIVE_EVENTS, {
  polish_event_cabinet_1922: ['formation'],
  // Z — 1.87: an active PPS proposes the broad agreement, else the agreement of the left.
  polish_event_centrolew: ['broad', 'withdraw_broad', 'left', 'withdraw_left', 'without_agreement'],
  polish_event_brest_cabinet: ['protest'],
  polish_event_assassination_response: ['defend', 'restraint'],
  polish_event_niewiadomski_cult: ['condemn', 'stay_out'],
  // Z — 1.04 (decisions 4A and 5A of the event audit): the toleration offer is no longer an answer of the event; without the
  // portfolios an active PPS answers both crises with the party.
  polish_event_stabilization: ['protected', 'gradual', 'campaign', 'wait'],
  // Z — 1.07: an active PPS holds a congress when a characteristic is ready and adopts the first ready one.
  polish_party_congress: ['adopt_unionism', 'adopt_parliamentarism', 'adopt_reformism', 'adopt_worker_peasant', 'adopt_strike_action',
    'adopt_militarism', 'adopt_federalism', 'adopt_radicalism', 'none'],
  polish_event_credit_crisis: ['protection', 'orders', 'credit', 'unions', 'none'],
  polish_event_austerity_1926: ['bargain', 'persuade', 'maintain'],
  // Z — 1.69: an active PPS stays in the relief committee while it has the resource, otherwise it does nothing.
  polish_event_unemployed_committees: ['relief', 'nothing'],
  polish_event_austerity_1926_threat: ['back_down'],
  polish_speaker_election: ['rataj', 'daszynski'],
  polish_budget_package: ['protect', 'support', 'refuse', 'later'],
  polish_gov_strike: ['arbitration', 'meet', 'nothing'],
  polish_gov_right_protests: ['concede'],
  // Z — 1.46: an active PPS fights the cuts while it has the resources, then puts its name to them.
  polish_gov_budget_cuts: ['fight', 'stay'],
  // Z — 1.78: an active PPS makes the first compromise of the card when its bill has no majority.
  polish_initiative_vote: ['vote', 'c0', 'plain', 'nothing'],
  polish_union_agenda: ['threaten', 'small'],
  coup_stance: 'defend_legal', coup_commit: 'both', coup_f9: 'accept',
});

// ---- Formation offers.
// Z — 0.71: an expert of his period as the formation itself judges it (Skrzyński leads only his own broad cabinet).
const inWindowExpert = ctx => {
  const G = globalThis.PolishGovernment;
  return ['ponikowski', 'sliwinski', 'nowak', 'sikorski', 'grabski'].find(id => G.expertPeriodStatus(ctx.Q, id).available) || null;
};

const FORMATION = {
  opposition: () => ({ mode: 'opposition' }),
  // Toleration of an expert in his historical window (8.7); with none in its window PPS stays in opposition and lets the
  // others form, as the M02 scripts do (stage 8, A4).
  tolerate: ctx => inWindowExpert(ctx) ? ({ configuration: 'expert', candidate: inWindowExpert(ctx), mode: 'external_support',
    terms: ctx.after(1923, 12) && ctx.before(1925, 12) ? 'protections' : null }) : { mode: 'opposition' },
  coalition: ctx => ({ configuration: ctx.after(1925, 11) ? 'skrzynski_broad' : 'centre_left', mode: 'member', claim: ['labor'] }),
  lateCoalition: ctx => ctx.after(1925, 11) ? { configuration: 'skrzynski_broad', mode: 'member', claim: ['labor'] } : FORMATION.tolerate(ctx),
};

// ---- Planners: the ordered candidate paths of one month.
const plan = {
  base(ctx) {
    const list = [];
    list.push(P.organize(lowest(ctx, ['industry', 'rail', 'farm_labour'])));
    return list;
  },
  organised(ctx, extra) {
    const list = [];
    list.push(...(extra || []));
    const month = ctx.t % 6;
    if (month === 0) list.push(P.orgs('union_organize_industry', 'union_organize_rail'));
    if (month === 1) list.push(P.orgs('union_organize_rail'));
    // Z — 1.91 (decision 1C): the press distribution left the game; in the third month of six the bots organise a branch instead.
    if (month === 3) list.push(P.talk(['psl_wyzwolenie', 'psl_piast', 'npr', 'other_minorities_rep', 'jewish_rep'][Math.floor(ctx.t / 6) % 5]));
    if (month === 4) list.push(P.orgs('tur', 'union_organize_farm_labour'));
    list.push(P.organize(lowest(ctx, ['industry', 'rail', 'farm_labour'])));
    return list.concat(plan.base(ctx));
  },
  // Z — 0.87: the answer to a dispute comes from the strategy's events (playMonth); a dispute with the leadership is mediated.
  wage(ctx) {
    return ctx.wageCase ? [P.union('mediate')] : [];
  },
  military(ctx) {
    const current = ctx.pilsAgreement ? ctx.S.agreements[ctx.pilsAgreement] : null;
    if (!ctx.militaryCase || (current && current.status === 'active')) return [];
    // The full card with Military Affairs; otherwise the demand that the cabinet carries out (stage 8, 16.7).
    if (ctx.holds('reichswehr')) return [P.gov('polish_gov_pils_agreement', 'military_function')];
    // Persuasion first; after a refused persuasion of this cabinet, the demand with a threat.
    const refused = ctx.S.history.negotiations.some(n => n.postulate_id === 'military_compromise' && n.action === 'persuade' &&
      !n.accepted && ctx.S.cabinet && n.cabinet_id === ctx.S.cabinet.id);
    // Z — 1.91 (decision 5A): the card of a toleration has one condition about the army, a threat when the cabinet needs our votes.
    if (ctx.stance !== 'member') return [P.support('condition_military')];
    return refused ? [P.coalition('bargain_military'), P.coalition('persuade_military')] : [P.coalition('persuade_military'), P.coalition('bargain_military')];
  },
  government(ctx) {
    const list = [];
    if (ctx.holds('labor')) {
      // Z — 0.93 (decision 4A): the works start in the decision that chooses them.
      if (!ctx.projects('public_works').length) list.push(P.gov('polish_gov_public_works', 'employment'));
      if (!ctx.projects('worker_protection', ['operating']).length) list.push(P.gov('polish_gov_social_welfare', 'expand'));
      list.push(P.gov('polish_gov_labor_rights', 'collective'));
    }
    return list;
  },
  // Z — 1.91 (decision 5A): the demand with a threat is the condition of the card while the cabinet needs our votes; the bots do not pay
  // for the request without a threat, as before.
  support(ctx) {
    return ctx.stance === 'supporter' && globalThis.PolishGovernment.conditionThreat(ctx.Q) &&
      !ctx.projects('worker_protection', ['operating', 'enacted', 'launched']).length ? [P.support('condition')] : [];
  },
};

function strategy(id, label, spec) {
  return Object.assign({ id, label, events: ACTIVE_EVENTS, formation: FORMATION.tolerate, free: () => [], month: plan.base }, spec);
}

const STRATEGIES = {
  // The four reference runs of 17.16.7.
  N_A: strategy('N_A', 'N-A: passive PPS', { events: PASSIVE_EVENTS, formation: FORMATION.opposition, month: plan.base }),
  N_B: strategy('N_B', 'N-B: tolerating PPS', {
    formation: FORMATION.tolerate,
    free: () => [], defence: true,
    month: ctx => plan.organised(ctx, [...plan.wage(ctx), ...(ctx.after(1925, 6) ? plan.military(ctx) : []), ...plan.support(ctx)]),
  }),
  N_C: strategy('N_C', 'N-C: co-governing PPS', {
    formation: FORMATION.lateCoalition,
    free: () => [], defence: true,
    month: ctx => plan.organised(ctx, [...(ctx.after(1924, 1) && ctx.before(1925, 12) ? prepare(ctx, 'broad') : []), ...plan.wage(ctx), ...plan.government(ctx), ...(ctx.after(1925, 12) ? plan.military(ctx) : []), ...plan.support(ctx)]),
  }),
  N_H: strategy('N_H', 'N-H: historical intentions', {
    events: Object.assign({}, ACTIVE_EVENTS, {
      polish_union_agenda: ['political', 'small'],
      polish_event_stabilization: ['gradual', 'protected', 'wait'],
      polish_event_austerity_1926: ['withdraw'],
      polish_presidential_first: ['confirm_daszynski'],
      coup_stance: 'support_pils', coup_commit: 'rail', coup_f9: 'accept',
    }),
    formation: FORMATION.lateCoalition,
    month: ctx => plan.organised(ctx, [...(ctx.after(1924, 1) && ctx.before(1925, 12) ? prepare(ctx, 'broad') : []), ...plan.government(ctx)]),
  }),
  // The nine strategies of 21.2.
  passive_opening: strategy('passive_opening', '21.2: passive opening', {
    events: PASSIVE_EVENTS,
    formation: ctx => ctx.before(1922, 12) ? FORMATION.opposition(ctx) : FORMATION.tolerate(ctx),
    month: ctx => ctx.before(1922, 12) ? plan.base(ctx) : plan.organised(ctx, [...plan.wage(ctx), ...plan.support(ctx)]),
  }),
  election_campaign: strategy('election_campaign', '21.2: active election campaign', {
    month: ctx => {
      const pre = (ctx.after(1922, 7) && ctx.before(1922, 11)) || (ctx.after(1927, 9) && ctx.before(1928, 2));
      const extra = pre ? [P.campaign(['work_wages', 'land', 'republic'][ctx.t % 3])] : [];
      return plan.organised(ctx, [...extra, ...plan.wage(ctx), ...plan.support(ctx)]);
    },
    // Z — 0.57: the joint list with PSL Wyzwolenie is the answer to the event before the election.
    events: Object.assign({}, ACTIVE_EVENTS, { polish_list_agreement: ['left_peasant', 'alone'] }),
  }),
  permanent_opposition: strategy('permanent_opposition', '21.2: permanent opposition', {
    formation: FORMATION.opposition,
    events: Object.assign({}, ACTIVE_EVENTS, { polish_budget_package: ['refuse', 'later'] }),
    month: ctx => plan.organised(ctx, [...plan.wage(ctx)]),
  }),
  formal_coalition: strategy('formal_coalition', '21.2: formal coalition', {
    formation: FORMATION.coalition,
    month: ctx => plan.organised(ctx, [...prepare(ctx, ctx.before(1924, 1) ? 'early' : 'broad'), ...plan.government(ctx), ...plan.military(ctx)]),
  }),
  stabilization_protections: strategy('stabilization_protections', '21.2: stabilisation with protections', {
    formation: FORMATION.tolerate,
    events: Object.assign({}, ACTIVE_EVENTS, { polish_event_stabilization: ['protected', 'gradual', 'campaign'] }),
    month: ctx => plan.organised(ctx, [...plan.support(ctx), ...plan.wage(ctx)]),
  }),
  active_employment: strategy('active_employment', '21.2: active employment', {
    formation: FORMATION.coalition,
    free: () => [],
    month: ctx => plan.organised(ctx, [...prepare(ctx, ctx.before(1924, 1) ? 'early' : 'broad'), ...plan.government(ctx), P.initiative('unemployment')]),
  }),
  mass_organizations: strategy('mass_organizations', '21.2: mass organisations', {
    month: ctx => {
      const extra = [];
      if (ctx.militiaStage < 2) {
        // Stage 8 (A4): the AS as soon as it is affordable (10.9: 2 R; since Z — 0.56 without a reserve for upkeep); before that the step
        // it still needs, then money saved for it — not a fixed rotation that misses the affordable month.
        const M = ctx.S.militia;
        if (globalThis.PolishParty.militiaStatus(ctx.Q, 'as').available) extra.push(P.militia('form_as'));
        // Z — 1.89 (decision 12A): one expansion gives the members and the training together.
        else if (globalThis.PolishParty.militiaLevel(M) < 3 || M.strength < 500) extra.push(P.militia('expand'));
        // Z — 1.19: the money for the AS comes from the monthly dues, without a collection.
      }
      // Z — 0.92: the cooperative is founded on the card of the organisations at once; the agenda no longer launches one.
      extra.push(P.orgs('union_organize_industry'), P.orgs('tur', 'cooperative_workers'));
      return plan.organised(ctx, extra);
    },
  }),
  prepared_mediation: strategy('prepared_mediation', '21.2: prepared mediation', {
    events: Object.assign({}, ACTIVE_EVENTS, { coup_stance: 'mediate', coup_commit: 'militia', coup_f9: 'accept' }),
    month: ctx => plan.organised(ctx, [P.militia('expand'), ...plan.wage(ctx)]),
  }),
  constitutional_defense: strategy('constitutional_defense', '21.2: constitutional defence', {
    free: () => [], defence: true,
    events: Object.assign({}, ACTIVE_EVENTS, { constitution_debate: ['democratic_guarantees', 'constructive_vonc', 'referendum'] }),
    month: ctx => plan.organised(ctx, [P.initiative('army_oversight'), P.militia(ctx.t % 2 ? 'expand' : 'form_as'),
      P.campaign('republic'), ...plan.military(ctx)]),
  }),
};

// ---- Answers to a scene that is not the month's main page.
const CONTINUE = ['root', 'polish_event_coup.begin', 'polish_event_coup.f67_seen', 'sejm_election.calculate', 'sejm_election.finish',
  'sejm_election.return_to_play', 'polish_speaker_election.finish', 'polish_presidential_sequence.first_done',
  'polish_presidential_sequence.assassination', 'polish_presidential_sequence.finish', 'polish_cabinet_formation.done'];

// Z — 1.67: the option of the last vote that matches the old vote of PPS (the first finalist on its list, or blank ballots).
const lastVoteSlot = (lv, a, b, blank) => lv.default_pick === lv.finalists[0].id ? a : lv.default_pick === lv.finalists[1].id ? b : blank;

function answer(engine, strat) {
  const Q = engine.state.qualities, sid = engine.state.sceneId, ev = strat.events;
  if (sid === 'polish_cabinet_formation' || sid === 'sejm_election.government') {
    const ctx = context(engine);
    const params = strat.formation(ctx) || { mode: 'opposition' };
    if (form(engine, params)) return true;
    if (form(engine, { mode: 'opposition' })) return true;
  }
  const opts = options(engine).filter(o => o.ok);
  if (!opts.length) return false;
  const base = sid.split('.')[0];
  let prefs = [];
  if (base === 'polish_event_coup') {
    prefs = ['polish_event_coup.' + ev.coup_stance, 'polish_event_coup.commit_' + ev.coup_commit, 'polish_event_coup.f9_' + ev.coup_f9,
      'polish_event_coup.commit_none', 'polish_event_coup.mediate'];
  } else if (sid === 'polish_presidential_sequence.first_nomination') {
    prefs = (ev.polish_presidential_first || []).map(o => 'polish_presidential_sequence.' + o);
  } else if (sid === 'polish_presidential_sequence.second_nomination') {
    prefs = (ev.polish_presidential_second || []).map(o => 'polish_presidential_sequence.' + o);
  } else if (sid === 'polish_presidential_sequence.first_last_vote' || sid === 'polish_presidential_sequence.second_last_vote') {
    // Z — 1.67 (decision 3): in the last vote the bots vote as PPS did before 1.67, for the first finalist on its list.
    const which = sid.endsWith('first_last_vote') ? 'first' : 'second', lv = Q.polish_presidential_pending[which + '_last_vote'];
    prefs = ['polish_presidential_sequence.' + which + '_' + lastVoteSlot(lv, 'pick_a', 'pick_b', 'blank')];
  } else if (sid === 'polish_union_agenda.refused' || sid === 'polish_union_agenda.setup') {
    // Z — 1.92 (decision 10A of 13 XII 2026): right after a refused threat a strategy with a goal starts its strike at once (before: the
    // month after), and one without a goal does not take up the fight; on the strike page it picks its goal and announces the strike.
    const goal = (ev.polish_union_agenda || []).find(o => ['small', 'big', 'political'].includes(o));
    const st = globalThis.PolishUnions.setupState(Q.S);
    prefs = sid.endsWith('.refused') ? [goal ? 'polish_union_agenda.start_now' : 'polish_union_agenda.drop_now', 'polish_union_agenda.drop_now'] :
      (st && goal && st.goal !== goal ? ['polish_union_agenda.g_' + goal] : []).concat(['polish_union_agenda.launch']);
  } else if (sid === 'polish_event_legal_president.last_vote') {
    prefs = ['polish_event_legal_president.last_' + lastVoteSlot(Q.S.chapter_two.legal.president_1929_last.preview, 'a', 'b', 'blank')];
  } else if (sid === 'polish_event_austerity_1926.threat') {
    prefs = (ev.polish_event_austerity_1926_threat || ['back_down']).map(o => 'polish_event_austerity_1926.' + o);
  } else if (sid === 'polish_speaker_election.choice') {
    prefs = (ev.polish_speaker_election || []).map(o => 'polish_speaker_election.' + o);
  } else if (base === 'polish_event_constitution_debate') {
    // Z — 0.82: mark the wanted motions not yet on the list, in order, then announce the position.
    const debate = globalThis.PolishProjects.debateState(Q.S);
    const want = (ev.constitution_debate || []).filter(id => debate && debate.declared_at === null && debate.draft.indexOf(id) < 0);
    prefs = want.map(id => 'polish_event_constitution_debate.m_' + id).concat(['polish_event_constitution_debate.declare']);
  } else if (sid === 'polish_government_support.threat') {
    prefs = ['polish_government_support.back_down'];
  } else if (ev[base]) {
    const key = base === 'polish_government_response' ? 'polish_government_response' : base;
    prefs = ev[key].map(o => (o.includes('.') ? o : (key === 'polish_government_response' && ['maintain', 'extension', 'bargain', 'persuade', 'withdraw'].includes(o)
      ? 'polish_government_support.' : base + '.') + o));
  }
  for (const id of prefs.concat(CONTINUE)) if (pick(engine, id)) return true;
  const fallback = opts.find(o => !['easy_discard', 'cancel_advisor_action'].includes(o.id) && !o.id.endsWith('.later')) || opts[0];
  engine.choose(fallback.i);
  return true;
}

// ---- One month at the main page: free steps, then the first action of the plan that uses the month.
function playMonth(engine, strat, used) {
  const Q = engine.state.qualities, R = globalThis.PolishRules;
  const ctx = context(engine);
  // Z — 0.81: the vote on a bill of the legislative initiative is an urgent card that costs no month; it is answered first.
  // Z — 0.82: so is the vote on a motion of the constitutional debate.
  // Z — 0.87: so is the government's offer in a strike.
  // Z — 1.12: so is the answer of a government of PPS to a strike.
  for (const card of ['polish_initiative_vote', 'polish_constitution_vote', 'polish_strike_offer', 'polish_gov_strike', 'polish_gov_right_protests', 'polish_gov_budget_cuts']) if (runPath(engine, [card])) {
    while (engine.state.sceneId !== 'main' && Q.S.chapter.status !== 'ended' && Q.time === ctx.t) {
      if (!answer(engine, strat)) break;
    }
    if (engine.state.sceneId !== 'main') engine.goToScene('main');
  }
  // Z — 1.07: the congress of PPS is an urgent card that costs the month; a strategy with an answer for it holds it when it is due.
  if (strat.events.polish_party_congress && globalThis.PolishParty.congressAvailable(Q) && runPath(engine, ['polish_party_congress'])) {
    while (engine.state.sceneId !== 'main' && Q.S.chapter.status !== 'ended' && Q.time === ctx.t) {
      if (!answer(engine, strat)) break;
    }
    if (Q.time !== ctx.t || Q.S.chapter.status === 'ended') return 'moved';
    if (engine.state.sceneId !== 'main') engine.goToScene('main');
  }
  for (const path of strat.free(ctx)) {
    const key = path.join('>') + '@' + Q.time;
    if (used.has(key)) continue;
    used.add(key);
    if (runPath(engine, path)) {
      while (engine.state.sceneId !== 'main' && Q.S.chapter.status !== 'ended' && Q.time === ctx.t) {
        if (!answer(engine, strat)) break;
      }
      if (Q.time !== ctx.t || Q.S.chapter.status === 'ended') return 'moved';
      if (engine.state.sceneId !== 'main') engine.goToScene('main');
    }
  }
  const tried = [];
  // Z — 0.87: a waiting dispute is answered first, in the order of the strategy (not taking up the fight costs no month).
  const dispute = globalThis.PolishUnions.disputeUrgent(Q) ? (strat.events.polish_union_agenda || [])
    .map(o => (['small', 'big', 'political'].includes(o) ? P.strike(o) : P.union(o))) : [];
  // Z — 1.42: the strategies that used the defence of democracy of Niedziałkowski play its card when it is open.
  const defence = strat.defence && globalThis.PolishParty.defenceStatus(Q).available ? [P.defence()] : [];
  for (const path of dispute.concat(defence, strat.month(context(engine)))) {
    if (!R.mainActionAvailable(Q)) break;
    tried.push(path[path.length - 1]);
    if (!runPath(engine, path)) continue;
    if (!R.mainActionAvailable(Q) || Q.time !== ctx.t) return path;
    // The path did not use the month (a free answer): carry on from where it left the game.
    while (engine.state.sceneId !== 'main' && Q.S.chapter.status !== 'ended' && Q.time === ctx.t) {
      if (!answer(engine, strat)) break;
    }
    // A free answer that settled the month leaves the game at the next month's events: they are answered by the run.
    if (Q.time !== ctx.t || Q.S.chapter.status === 'ended') return path;
    if (engine.state.sceneId !== 'main') engine.goToScene('main');
  }
  return null;
}

// ---- A whole campaign.
// Options: setup(engine) changes the new game before the first month (a calibration fixture); stopWhen(Q) ends the
// run early, e.g. after the election of 1922; lang 'pl' plays the Polish version of the game.
function runCampaign(strategyId, seed, { maxSteps = 30000, monthSteps = 400, setup = null, stopWhen = null, onMonth = null, lang = 'en', chapterTwo = true } = {}) {
  const strat = STRATEGIES[strategyId];
  if (!strat) throw new Error('unknown strategy ' + strategyId);
  const engine = dendry.startGame(seed, lang, { event: 'keep' });
  if (setup) setup(engine);
  const Q = engine.state.qualities, S = Q.S;
  const months = [];
  const actions = {};
  const used = new Set();
  let steps = 0, lastT = -1, stepsThisMonth = 0, stuck = null;
  const snapshot = () => {
    const E = S.economy, cab = S.cabinet;
    months.push({ t: Q.time, date: ym(Q.time), cabinet: cab ? cab.id : null, pm: cab ? cab.pm_name : null, config: cab ? cab.configuration_id : null,
      pps_mode: cab ? cab.pps_mode : null, cabinet_status: cab ? cab.status : null, inflation: E.inflation_m, output: E.output, unemployment: E.unemployment,
      budget: E.budget, pressure: S.coup.pressure, democracy: S.politics.democracy, violence: S.politics.violence, authority: S.politics.parliament_authority,
      grievance: S.politics.national_grievance, capacity: globalThis.PolishSecurity ? globalThis.PolishSecurity.capacity(S, Q.time) : null,
      cash: S.party_orgs.cash, pps_votes: Q.pps_votes, coup_phase: S.coup.phase });
  };
  while (S.chapter.status !== 'ended' && steps < maxSteps) {
    if (stopWhen && stopWhen(Q)) break;
    steps++;
    if (Q.time !== lastT) { lastT = Q.time; stepsThisMonth = 0; snapshot(); if (onMonth) onMonth(engine); }
    if (++stepsThisMonth > monthSteps) { stuck = { t: Q.time, date: ym(Q.time), scene: engine.state.sceneId }; break; }
    if (engine.state.sceneId === 'main') {
      const done = playMonth(engine, strat, used);
      if (done && done !== 'moved') { const k = done[done.length - 1]; actions[k] = (actions[k] || 0) + 1; }
      if (!done && engine.state.sceneId === 'main' && Q.time === lastT && S.chapter.status !== 'ended') {
        // Nothing of the plan used the month: fall back to organisational work, which is always open.
        if (runPath(engine, P.organize('industry'))) actions['fallback.organize'] = (actions['fallback.organize'] || 0) + 1;
        else { stuck = { t: Q.time, date: ym(Q.time), scene: 'main', reason: 'no action available' }; break; }
      }
      continue;
    }
    if (!answer(engine, strat)) { stuck = { t: Q.time, date: ym(Q.time), scene: engine.state.sceneId, reason: 'no option' }; break; }
  }
  // The chapter ends on the last page of its sequence (F10+F11 or the election result); the report follows.
  for (let n = 0; n < 5 && S.chapter.status === 'ended' && engine.state.sceneId !== 'polish_chapter_report'; n++) {
    if (!pick(engine, 'polish_chapter_report') && !pick(engine, 'sejm_election.chapter_end')) break;
  }
  // Z — 1.47: the coup belongs to chapter I again and is answered in the walk itself; `chapterTwo` is kept for the callers of 1.40–1.46.
  snapshot();
  return { strategy: strategyId, label: strat.label, seed, engine, months, actions, stuck, steps };
}

// ---- The summary of a campaign for the report.
function summarize(run) {
  const Q = run.engine.state.qualities, S = Q.S;
  const seats = Object.fromEntries((S.parliament.clubs || []).map(c => [c.id, c.seats]));
  const history = Q.sejm_history || [];
  const cabinets = S.history.cabinets.concat(S.cabinet ? [S.cabinet] : []).map(c => ({ pm: c.pm_name, config: c.configuration_id, pps_mode: c.pps_mode,
    formed: c.formed_at ? ym(c.formed_at) : null, ended: c.ended_at ? ym(c.ended_at) : null, end: c.end_reason || c.fall_reason || null }));
  const log = S.coup.log || [];
  const crisis = log.find(e => e.kind === 'political_crisis'), attempt = log.find(e => e.kind === 'attempt_declared');
  const presidents = (Q.polish_presidency && Q.polish_presidency.elections || []).map(e => e.winner_name || e.winner_id);
  const at = (y, m) => run.months.find(x => x.t === globalThis.PolishRules.timeOf(y, m)) || null;
  return {
    strategy: run.strategy, seed: run.seed, stuck: run.stuck, steps: run.steps,
    end: S.chapter.status === 'ended' ? S.chapter.reason : 'not_ended', end_date: ym(Q.time),
    sejm_1922: history.length ? seats : null, first_election: history[0] ? history[0].date : null,
    speaker_1922: S.parliament.previous_term && S.parliament.previous_term.speaker ? S.parliament.previous_term.speaker.name
      : (S.parliament.speaker ? S.parliament.speaker.name : null),
    presidents, cabinets, cabinet_count: cabinets.length,
    crisis: crisis ? ym(crisis.t) : null, attempt: attempt ? ym(attempt.t) : null, attempt_t: attempt ? attempt.t : null,
    outcome: S.coup.outcome, stance: S.coup.stance, commitments: S.coup.commitments, pps_contribution: S.coup.pps_contribution,
    pils_agreement: S.actors.pilsudski ? S.actors.pilsudski.agreement_id : null,
    pressure_max: Math.max(...run.months.map(m => m.pressure)), pressure_1926_03: at(1926, 3) ? at(1926, 3).pressure : null,
    democracy_end: S.politics.democracy, violence_end: S.politics.violence,
    pps_votes_end: Q.pps_votes, cash_end: S.party_orgs.cash, militia_stage: S.militia.stage,
    projects_operating: Object.values(S.projects).filter(p => ['operating', 'completed', 'enacted'].includes(p.status)).map(p => p.type),
    actions: run.actions,
  };
}

// Z — 2.40: the player of the whole game (tests/helpers/player.js) plays the months and the answers of these strategies in every chapter.
module.exports = { STRATEGIES, P, runCampaign, summarize, runPath, answer, form, context, ym, playMonth, plan, prepare, pick, options,
  FORMATION, PASSIVE_EVENTS, ACTIVE_EVENTS };
