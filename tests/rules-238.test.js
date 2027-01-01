'use strict';

// Z — 2.38: the leftover of stage 5 of foreign policy (2.34) on the card „Sprawy wojskowe”. The option „Awansuj oficerów wiernych rządowi” no longer speaks of
// Piłsudski after his death (chapter IV), does not change the relation with him then, and names the Piłsudczycy of PPS only while they are in the party.
// By the user's decision of 30 XII 2026 the options with the Milicja on the card „Uzbrojenie ludu” keep their texts of 2.34: the readiness they raise is not named.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { dendry.loadRules(); errors = dendry.watchEngineErrors(); });
afterEach(() => { PolishRules.setLanguage('en'); assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'); });

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') : flat(c.content));
const tidy = text => text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const T = (y, m) => PolishRules.timeOf(y, m);
const local = id => String(id).replace(/^.*\./, '');
const find = (c, id) => (c.engine.getCurrentChoices() || []).find(x => local(x.id) === id);
const sub = (c, id) => tidy(flat(find(c, id).subtitle));
const open = (c, scene) => { c.engine.goToScene('status'); c.engine.goToScene(scene); return c; };
const choose = (c, id) => { c.engine.choose((c.engine.getCurrentChoices() || []).findIndex(x => local(x.id) === id && x.canChoose !== false)); return c; };

let start = null;
const load = () => {
  if (!start) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(dendry.ROOT, 'out', 'chapter4_start.js'), 'utf8'), box);
    start = box.window.PL_CHAPTER4_START;
  }
  return start;
};
const SEATS = {bbwr: 120, pps: 110, psl_wyzwolenie: 60, psl_piast: 50, npr: 20, pschd: 20, zln: 40, jewish_rep: 8, other_minorities_rep: 12, kpp: 4};
// `ours`: a cabinet of a premier of PPS with the portfolio of military affairs; otherwise PPS in opposition to a cabinet of PSL „Piast”.
// `marshal`: Piłsudski lives (the state of chapter III); `faction`: the Piłsudczycy are still in the party.
function at({ours = true, when = [1938, 6], marshal = false, faction = true, lang = 'pl'} = {}) {
  const engine = dendry.restoreState(load(), lang), Q = engine.state.qualities, S = Q.S;
  S.chapter_three.opening_seen = S.chapter_three.opening_seen || Q.time;
  S.chapter_four.opening_seen = Q.time;
  Object.assign(Q, {time: T(when[0], when[1]), year: when[0], month_actions: 0});
  S.negotiation = null;
  S.party_orgs.cash = 5;
  S.economy.budget = 5;
  Object.assign(S.cabinet, {status: 'active', pps_mode: ours ? 'member' : 'opposition', sanacja: false, imposed: null, party: ours ? 'pps' : 'psl_piast',
    pm: ours ? 'daszynski' : 'witos', partner_ids: ours ? ['pps', 'psl_piast', 'npr'] : ['psl_piast'], supporter_ids: [], agreement_ids: [], pps_threat_discounted: false});
  S.cabinet.portfolios = Object.assign({}, S.cabinet.portfolios, {reichswehr: ours ? 'pps' : 'expert'});
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  Object.assign(S.actors.relations, {psl_piast: 50, psl_wyzwolenie: 50, zln: 50, pilsudski: 50, bbwr: 50, kpp: 50, pschd: 50, npr: 50, church: 50});
  for (const f of Object.values(S.actors.pps.factions)) Object.assign(f, {dissent: 30, spent: false});
  if (!faction) Object.assign(S.actors.pps.factions.pilsudczycy, {spent: true, dissent: 0});
  if (marshal) { S.chapter.number = 3; delete S.actors.pilsudski.died_at; Object.assign(Q, {time: T(1931, 2), year: 1931}); }
  for (const u of Object.values(S.unions)) u.trust = 50;
  Object.assign(S.militia, {strength: 200, stage: 1, armed: false, banned: false});
  PolishPolitics.rightState(S).mobilisation = 20;
  PolishGovernment.syncRelations(Q);
  PolishGovernment.writeGovernmentMirrors(Q);
  PolishParty.writeMirrors(Q);
  delete S.foreign;
  PolishForeign.state(S, Q.time - 1);
  return {engine, Q, S, F: S.foreign};
}
const army = S => S.security.forces.find(f => f.id === 'army');
// The result page puts each sentence in a line of its own.
const promote = c => { c.Q.month_actions = 0; c.S.turn.pending = null; c.S.cooldowns = {}; PolishProjects.chooseOption(c.Q, 'military_policy', 'promote_officers'); return tidy(String(c.Q.pl_gc_result).replace(/<[^>]*>/g, ' ')); };
const reason = c => { c.Q.month_actions = 0; c.S.turn.pending = null; c.S.cooldowns = {}; return PolishProjects.optionStatus(c.Q, 'military_policy', 'promote_officers').reason; };
const line = c => { PolishProjects.cardView(c.Q, 'military_policy'); return c.Q.pl_gc_army_promote; };
const mood = S => S.actors.pps.factions.pilsudczycy.dissent;

const GONE = 'Wyższe stanowiska w wojsku obejmują oficerowie wierni legalnym władzom, a oficerowie związani z sanacją tracą wpływy.';
const DONE = 'Awansują oficerowie wierni rządowi; kosztuje to 1 jednostkę budżetu. Oficerowie związani z sanacją tracą wpływy.';
const FACTION = ' Niezadowolenie piłsudczyków w PPS wzrasta (+8).';

// ---- „Uzbrojenie ludu”: the texts of 2.34 stay ------------------------------------------------------------------------------------------------------------

test('2.38, uzbrojenie ludu: the options with the Milicja keep the texts of 2.34 and their effects', () => {
  const c = open(at({ours: false}), 'polish_event_army_people');
  assert.equal(sub(c, 'train'), 'Koszt: 2 jednostki środków. Nie czekamy na zgodę wojska: szkolenie wojskowe robotników prowadzą instruktorzy Milicji. Milicja rośnie (+100 ludzi), ' +
    'ale oficerowie uznają ją za partyjne wojsko.');
  const before = [c.F.army, c.S.militia.strength, c.F.army_goodwill || 0, c.S.party_orgs.cash];
  choose(c, 'train');
  assert.deepEqual([c.F.army, c.S.militia.strength, c.F.army_goodwill, c.S.party_orgs.cash], [before[0] + 1, before[1] + 100, before[2] - 3, before[3] - 2]);
  const a = open(at(), 'polish_event_army_people');
  assert.equal(sub(a, 'arm'), 'Koszt: 1 jednostka budżetu. Milicja otrzymuje karabiny z magazynów wojska i sama szkoli robotników. Milicja rośnie (+100 ludzi) i jest odtąd uzbrojona, ' +
    'niezadowolenie Lewicy PPS spada (−5), ale oficerowie uznają ją za partyjne wojsko, a wzburzenie prawicy rośnie (+5).');
});

// ---- „Sprawy wojskowe”: the promotions of officers -----------------------------------------------------------------------------------------------------------

test('2.38 „Sprawy wojskowe”, chapter IV: the promotions speak of the sanacja, not of Piłsudski', () => {
  const c = open(at(), 'polish_gov_military');
  assert.equal(sub(c, 'promote_officers'), 'Koszt: 1 jednostka budżetu i decyzja miesiąca. ' + GONE + FACTION);
  const a = army(c.S), before = [a.loyalty_legal, a.loyalty_pils, c.S.actors.relations.pilsudski, c.S.actors.relations.bbwr, mood(c.S), c.S.economy.budget];
  const shares = PolishSecurity.natShares(c.S).government;
  assert.equal(promote(c), DONE + FACTION);
  assert.ok(Math.abs(a.loyalty_legal - before[0] - 0.03) < 1e-9 && Math.abs(a.loyalty_pils - before[1] + 0.03) < 1e-9, 'three points of the army move to the legal authorities');
  assert.deepEqual([c.S.actors.relations.pilsudski, c.S.actors.relations.bbwr, mood(c.S), c.S.economy.budget], [before[2], before[3], before[4] + 8, before[5] - 1],
    'no relation changes, the Piłsudczycy protest, one budget unit');
  assert.ok(PolishSecurity.natShares(c.S).government > shares, 'the effect of 1.02 stays: in a coup more of the army stands by the government');
  assert.equal(c.S.history.reasons.filter(r => r.kind === 'relation' && r.actor === 'pilsudski' && r.t === c.Q.time).length, 0);
});

test('2.38 „Sprawy wojskowe”, chapter IV: without the Piłsudczycy in the party nobody protests, and an army without men of the sanacja closes the option', () => {
  const c = open(at({faction: false}), 'polish_gov_military');
  assert.equal(sub(c, 'promote_officers'), 'Koszt: 1 jednostka budżetu i decyzja miesiąca. ' + GONE);
  assert.equal(promote(c), DONE);
  assert.equal(mood(c.S), 0);
  army(c.S).loyalty_pils = 0;
  assert.equal(reason(c), 'Wojsko nie sprzyja już sanacji.');
  const en = at({lang: 'en'});
  assert.equal(line(en), 'Officers loyal to the legal authorities take the higher posts in the army, and the officers tied to the sanacja lose their influence. ' +
    'The discontent of the Piłsudczycy in PPS rises (+8).');
});

test('2.38 „Sprawy wojskowe”, while Piłsudski lives: the text and the effects of the earlier chapters stay', () => {
  const c = open(at({marshal: true}), 'polish_gov_military');
  assert.equal(sub(c, 'promote_officers'), 'Koszt: 1 jednostka budżetu i decyzja miesiąca. Wojsko słabiej sprzyja Piłsudskiemu (−3), ale stosunki z Piłsudskim się psują (−10), a piłsudczycy w PPS protestują (+8).');
  const relation = c.S.actors.relations.pilsudski, dissent = mood(c.S);
  assert.equal(promote(c), 'Awansują oficerowie wierni rządowi; kosztuje to 1 jednostkę budżetu. Wojsko słabiej sprzyja Piłsudskiemu (−3). Stosunki z Piłsudskim się psują (−10), a piłsudczycy w PPS protestują (+8).');
  assert.deepEqual([c.S.actors.relations.pilsudski, mood(c.S)], [relation - 10, dissent + 8]);
  army(c.S).loyalty_pils = 0;
  assert.equal(reason(c), 'Wojsko nie sprzyja już Piłsudskiemu.');
  // The Piłsudczycy who left the party are not named.
  const alone = at({marshal: true, faction: false});
  assert.equal(line(alone), 'Wojsko słabiej sprzyja Piłsudskiemu (−3), ale stosunki z Piłsudskim się psują (−10).');
  assert.equal(promote(alone), 'Awansują oficerowie wierni rządowi; kosztuje to 1 jednostkę budżetu. Wojsko słabiej sprzyja Piłsudskiemu (−3). Stosunki z Piłsudskim się psują (−10).');
  for (const number of [1, 2]) { const early = at({marshal: true}); early.S.chapter.number = number; assert.match(line(early), /^Wojsko słabiej sprzyja Piłsudskiemu \(−3\), ale stosunki z Piłsudskim się psują \(−10\), a piłsudczycy w PPS protestują \(\+8\)\.$/); }
});
