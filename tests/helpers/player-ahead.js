'use strict';
// Z — 2.41 (B5): the look ahead of the good player. Before a decision with at least two open options the player copies the game, chooses each
// option in a copy of its own, plays the copy on by the historical line (tests/helpers/player.js) for some months and scores what it finds;
// the option with the best score is taken in the real game.
//   - What it cannot see. A copy gets another seed (S.meta.seed) and another state of the engine's own generator, so every draw after the
//     decision differs from the one the real game will make: the player learns what usually follows, never what will follow. The draws the
//     game has already made (S.rng.rolls) and the hidden numbers of the state stay in the copy, because the copy could not go on without them.
//     All the options of one decision share the seed of their copies, so they are compared under the same luck.
//   - What it looks at. Every page of an event, of an urgent card or of an election with two options or more, the card of the month with its
//     option, and the cabinet PPS proposes. At most four options are played on; when there are more, the four with the best score right after
//     the choice go on (at equal scores the ones that some line of the tables plays first).
//   - What it leaves alone. The real game: the copies live in an engine of their own, and the globals the rules and the scenes share (the
//     running engine of the page, the rules, the name of the camp in the texts) are put back after every look.
const dendry = require('./dendry.js');
const H = require('./strategies.js');
const cards = require('./player-cards.js');

// How far and how wide the player looks: `months` of a copy, `copies` of an option (each under another luck), `options` played on, `first` —
// the options of the month whose immediate change is measured, `held` — the months a card nobody wants stays in the hand. The few pages that
// settle years (`big`: the coups, the cabinet after May 1926, the elections) are played on for longer and three times. About 400 decisions,
// 1,400 options and 11,000 months of copies a game, about two minutes (97–141 s measured) on one core; `look` of the record of a game has the numbers.
const LOOK = Object.freeze({ months: 8, copies: 1, options: 4, first: 8, held: 2, big_months: 12, big_copies: 3 });
const BIG = /^polish_(event_coup|event_national_coup|event_c4_army_coup|event_revolution|chapter_two_|chapter_three|list_agreement|event_c4_law|event_c4_election38|cabinet_formation)/;

// The score of a state, in points: what the player of PPS wants, with the weights of a player who plays for the strength of the party and for
// the Republic. One point of the poll is worth 3, so a premier of PPS weighs as much as 5 points of the poll.
const SCORE = Object.freeze({
  poll: 3,              // a point of the poll of PPS (per cent)
  seats: 0.1,           // a seat of the Sejm
  premier: 15,          // PPS leads the cabinet
  member: 7,            // PPS sits in the cabinet of another party
  support: 1,           // PPS backs the cabinet from outside
  ministry: 1,          // a ministry of PPS
  credibility: 0.1,     // a point of the credibility of the party (0–100)
  dissent: -0.2,        // a point of the discontent of the factions, by their strength
  members: 0.08,        // a point of the index of the members (100 in July 1922)
  unions: 0.15,         // a point of the mean reach of the unions
  cash: 0.8,            // a unit of money, up to `cash_most`
  cash_most: 6,
  democracy: 0.2,       // a point of democracy (0–100)
  laws: 2,              // a law of PPS in force
  imposed: -15,         // a cabinet imposed by a coup
  jailed: -25,          // the leaders of PPS in prison
  militia_banned: -4,
  no_deputies: -10,     // PPS has no deputies after a boycott
  over: -60,            // the game ended by a purge
  error: -1000,         // the copy did not go on
});
function scoreOf(Q) {
  const S = Q.S, c = S.cabinet, sits = c && (c.status === 'active' || c.status === 'caretaker'), P = S.actors.pps, sec = globalThis.PolishSecurity;
  const factions = Object.values(P.factions || {}), weight = factions.reduce((n, f) => n + (f.strength || 0), 0);
  const unions = Object.values(S.unions || {}).map(u => u.reach).filter(x => typeof x === 'number');
  const seats = ((S.parliament.clubs || []).find(x => x.id === 'pps') || {}).seats || 0;
  let n = SCORE.poll * 100 * (Q.pps_normalized || 0) + SCORE.seats * seats + SCORE.credibility * (P.credibility || 0) + SCORE.democracy * (S.politics.democracy || 0);
  if (sits && !c.imposed) {
    n += c.party === 'pps' ? SCORE.premier : c.pps_mode === 'member' ? SCORE.member : c.pps_mode === 'external_support' ? SCORE.support : 0;
    n += SCORE.ministry * Object.values(c.portfolios || {}).filter(x => x === 'pps').length;
  }
  if (c && c.imposed) n += SCORE.imposed;
  if (weight) n += SCORE.dissent * factions.reduce((x, f) => x + (f.strength || 0) * (f.dissent || 0), 0) / weight;
  n += SCORE.members * ((S.party_orgs.apparatus || {}).member_index || 0);
  if (unions.length) n += SCORE.unions * unions.reduce((x, y) => x + y, 0) / unions.length;
  n += SCORE.cash * Math.max(-SCORE.cash_most, Math.min(SCORE.cash_most, S.party_orgs.cash || 0));
  n += SCORE.laws * Object.values(S.projects || {}).filter(p => ['operating', 'completed', 'enacted'].includes(p.status)).length;
  if (S.militia && S.militia.banned) n += SCORE.militia_banned;
  if (sec && sec.leadersJailed && sec.leadersJailed(S)) n += SCORE.jailed;
  if (Q.pl_no_mps === 1) n += SCORE.no_deputies;
  if (S.chapter.status === 'ended' && S.chapter.reason === 'purge') n += SCORE.over;
  return n;
}

// The pages of ticks and steps, where the answer of the line leads on.
const STEPS = /^(polish_union_agenda\.setup|polish_party_campaign(\.menu)?|polish_event_constitution_debate|polish_cabinet_formation.*|sejm_election.*|polish_chapter_report)$/;
const NOTHING = /\.(nothing|skip|silent|keep)$/;
// How much the tables of the lines like an option of a card: the weight of the card, less for the options further down the list.
const LIKED = (() => {
  const best = {};
  for (const line of Object.keys(cards.PLAN_OF_LINE)) for (const [card, entry] of Object.entries(cards.planOf(line))) {
    if (!entry || !entry.options) continue;
    entry.options.forEach((o, i) => {
      const last = o.split('>').pop(), id = last.includes('.') ? last : card + '.' + last;
      best[id] = Math.max(best[id] || 0, entry.w - 0.5 * i);
    });
  }
  return best;
})();
const mix = (...list) => { let h = 2166136261; for (const x of list) { h ^= x >>> 0; h = Math.imul(h, 16777619) >>> 0; h ^= h >>> 13; } return h >>> 0; };

const sandboxes = {};
function createLook({ lang, seed, createPlayer, newLog, options = {} }) {
  const set = Object.assign({}, LOOK, options), stats = { decisions: 0, options: 0, months: 0, errors: [], ms: 0 };
  const line = { id: 'historical+none', base: 'N_H', line: 'historical', foreign: 'none' };
  let serial = 0;

  // Runs `work` with the engine of the copies in place of the real one, then puts back every global the two share.
  function aside(engine, work) {
    const rules = globalThis.PolishRules, window = globalThis.window, running = window.dendryUI.dendryEngine, d3 = globalThis.d3, log = console.log;
    // The engine only prints the errors of a scene: those of a copy are not errors of the real game, and are counted in the report.
    console.log = (...a) => { if (String(a[0]).startsWith('Error') && stats.errors.length < 20) stats.errors.push(a.map(x => String(x && x.message || x)).join(' ').slice(0, 160)); };
    try { return work(); } finally {
      console.log = log;
      globalThis.PolishRules = rules;
      globalThis.window = window;
      window.dendryUI.dendryEngine = running;
      globalThis.d3 = d3;
      if (globalThis.PolishGovernment.syncCampLabel) globalThis.PolishGovernment.syncCampLabel(engine.state.qualities);
    }
  }
  function sandbox(json) {
    if (!sandboxes[lang]) {
      const rules = globalThis.PolishRules;
      sandboxes[lang] = dendry.restoreState(JSON.parse(json), lang);
      globalThis.PolishRules = rules;
    }
    return sandboxes[lang];
  }
  function copyOf(json, luck) {
    const engine = sandbox(json), state = JSON.parse(json);
    state.qualities.S.meta.seed = luck;
    if (Array.isArray(state.currentRandomState)) state.currentRandomState = state.currentRandomState.map((x, i) => (mix(luck, i) & 0x7fffffff) || 1);
    globalThis.window.dendryUI.dendryEngine = engine;
    engine.setState(state);
    return engine;
  }
  // Plays a copy to the month `until`: through the balance of a chapter too, but not past the end of the game.
  function playOn(engine, log, until, most) {
    const player = createPlayer(engine, line, { log }), Q = engine.state.qualities, S = Q.S;
    for (let steps = 0; steps < 150 * most && Q.time < until && !engine.state.gameOver; steps++) {
      const sid = engine.state.sceneId, chapter = globalThis.PolishRules.chapterNumber(S);
      if (S.chapter.status === 'ended') {
        if (sid === 'polish_chapter_report' && (chapter === 4 || ['purge', 'revolution'].indexOf(S.chapter.reason) >= 0)) break;
        if (chapter === 1 && sid !== 'polish_chapter_report' && (H.pick(engine, 'polish_chapter_report') || H.pick(engine, 'sejm_election.chapter_end'))) continue;
      }
      if (sid === 'main') { const move = player.mainMove(); if (!move.urgent && !move.done) break; } else if (!player.pageMove()) break;
    }
  }
  // The options of one decision, each {id, apply(engine)}: the best one, or null when there is nothing to choose.
  function best(api, list, { preselect = set.options } = {}) {
    if (list.length < 2) return list[0] || null;
    const big = BIG.test(api.engine.state.sceneId), months = big ? set.big_months : set.months, copies = big ? set.big_copies : set.copies;
    const t0 = Date.now(), { engine, Q, log } = api, json = JSON.stringify(engine.getExportableState()), started = Q.time;
    serial++;
    stats.decisions++;
    const memory = JSON.stringify(log), luck = k => mix(seed, Q.time, serial, k, 0x474F4F44);
    const chosen = aside(engine, () => {
      const attempt = (option, k, on) => {
        try {
          const copy = copyOf(json, luck(k)), CQ = copy.state.qualities;
          if (option.apply(copy) === false) return SCORE.error;
          if (on) { playOn(copy, JSON.parse(memory), started + months, months); stats.months += CQ.time - started; }
          return scoreOf(CQ);
        } catch (e) {
          if (stats.errors.length < 20) stats.errors.push(option.id + ' at ' + started + ': ' + String(e && e.message).slice(0, 160));
          return SCORE.error;
        }
      };
      let field = list;
      if (field.length > preselect) {
        field = field.map((o, i) => ({ o, i, now: attempt(o, 0, false), liked: o.liked || 0 }))
          .sort((a, b) => b.now - a.now || b.liked - a.liked || a.i - b.i).slice(0, preselect).map(x => x.o);
      }
      const scored = field.map((o, i) => {
        let sum = 0;
        for (let k = 1; k <= copies; k++) sum += attempt(o, k, true);
        return { o, i, score: sum / copies };
      });
      stats.options += scored.length;
      return scored.sort((a, b) => b.score - a.score || a.i - b.i)[0].o;
    });
    stats.ms += Date.now() - t0;
    return chosen;
  }

  // ---- The three decisions.
  // A page: its open options.
  function page(api) {
    const { engine } = api, sid = engine.state.sceneId, m = api.month();
    if (STEPS.test(sid)) return false;
    const n = m.visits[sid] = (m.visits[sid] || 0) + 1;
    const list = api.decisions().map(o => ({ id: o.id, liked: LIKED[o.id] || 0, apply: copy => H.pick(copy, o.id) }));
    if (list.length < 2 || n > 4) return false;
    const chosen = best(api, list);
    return !!chosen && H.pick(engine, chosen.id);
  }
  // The cabinet: opposition and the cabinets the partners accept, each with its ministries.
  function formation(api) {
    const { engine, Q, strat } = api, G = globalThis.PolishGovernment, { claimOf } = require('./player.js');
    if (engine.state.sceneId === 'sejm_election.government' && !H.pick(engine, 'polish_cabinet_formation')) return false;
    const neg = Q.S.negotiation;
    if (engine.state.sceneId !== 'polish_cabinet_formation' || !neg || neg.phase !== 'draft') return false;
    const offers = [{ mode: 'opposition' }];
    for (const id of strat.cabinets(H.context(engine))) {
      if (!G.variantStatus(Q, id).available) continue;
      G.chooseVariant(Q, id);
      const record = G.assessDraft(Q).pps_offer;
      if (!record || !record.accepted) continue;
      const claim = claimOf(Q, strat.ministries);
      offers.push(Object.assign({ configuration: id, mode: 'member' }, claim ? { claim } : {}));
    }
    G.chooseVariant(Q, 'opposition');
    const chosen = best(api, offers.map(o => ({ id: o.configuration || 'opposition', offer: o, apply: copy => H.form(copy, o) })), { preselect: set.options + 1 });
    return H.form(engine, chosen.offer) || H.form(engine, { mode: 'opposition' });
  }
  // The card of the month: every open option of the cards of the hand.
  function month(api) {
    const { engine, Q, log } = api, m = api.month(), held = log.held = log.held || {};
    if (m.free >= 6) return null;
    // A card nobody wanted for some months leaves the hand; one that cannot be discarded is played as the plan has it.
    api.drawHand();
    for (const id of Object.keys(held)) if (!api.hand().some(c => c.id === id)) delete held[id];
    const old = api.inHand().filter(c => held[c.id] !== undefined && Q.time - held[c.id] >= set.held).map(c => c.id);
    if (old.length) {
      api.discard(old);
      for (const id of old) if (api.hand().some(c => c.id === id)) { delete held[id]; m.tried.add(id); if (api.strat.plan[id] && api.tryCard(id, true)) return id; }
      api.drawHand();
    }
    const list = [];
    for (const { id } of api.inHand()) {
      if (held[id] === undefined) held[id] = Q.time;
      const scene = engine.game.scenes[id];
      // A card that cannot be closed again is left to the plan; the cabinet is formed by its own decision.
      if (id === 'polish_cabinet_formation' || !(scene.options || []).some(o => /easy_discard$/.test(o.id))) continue;
      engine.playCard(id);
      if (engine.state.sceneId !== id) return id;
      for (const o of api.decisions()) if (!NOTHING.test(o.id)) list.push({ id: o.id, card: id, liked: (LIKED[o.id] || 0) + (api.strat.plan[id] ? api.weight(id) - api.strat.plan[id].w : 0),
        apply: copy => { copy.playCard(id); return H.pick(copy, o.id); } });
      // Closing the card may open a page that waited for the month; it is answered first.
      if (!H.pick(engine, 'easy_discard') || engine.state.sceneId !== 'main') return id;
    }
    if (!list.length) return null;
    list.sort((a, b) => b.liked - a.liked || (a.id < b.id ? -1 : 1));
    const chosen = best(api, list.slice(0, set.first));
    if (!chosen) return null;
    m.tried.add(chosen.card);
    delete held[chosen.card];
    engine.playCard(chosen.card);
    if (!H.pick(engine, chosen.id)) { api.close(); return null; }
    api.played(chosen.card, chosen.id);
    return chosen.card;
  }
  const report = () => Object.assign({ settings: set }, stats, { seconds: Math.round(stats.ms / 100) / 10 });
  return { page, formation, month, best, report, scoreOf };
}

module.exports = { LOOK, SCORE, scoreOf, createLook };
