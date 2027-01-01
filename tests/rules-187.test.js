'use strict';

// Z — 1.87 (the user's notes of 13 XII 2026 and the decisions 1A, 3B, 4A, 5B, 6A): the harvest dispute once in a chapter, no works councils
// demanded twice, and a settlement with the help of the peasant party under the worker-peasant alliance (1A); a strike for the resignation
// of the cabinet angers the government (2); the agreement in defence of the Republic as an event on the screen, also for a PPS that backs
// the cabinet (3B); the card „Organizacje PPS” hidden when nothing can be done (4A); the lists of the agreement named by their parties and
// the democratic left of PPS, PSL Wyzwolenie and NPR (5B); and the arrests that always come against a PPS in opposition after the
// dissolution, lighter when the camp is weak (6A).
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const dendry = require('./helpers/dendry');

const { choose } = dendry;
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title).trim(), subtitle: flat(c.subtitle).trim(), ok: c.canChoose !== false}));
const page = engine => flat(engine.ui.paragraphs);
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const T = (y, m) => PolishRules.timeOf(y, m);
const adopt = (Q, ...ids) => { for (const id of ids) { PolishRules.profileState(Q.S).seeds[id] = 20; PolishRules.profileState(Q.S).adopted.push({ id, t: Q.time }); } };
const chapterTwo = lang => {
  const snapshot = JSON.parse(read('out/html/chapter2_start.js').replace(/^[\s\S]*?window\.PL_CHAPTER2_START = /, '').replace(/;\s*$/, ''));
  return dendry.restoreState(snapshot, lang);
};
const quiet = fn => {
  const log = console.log;
  console.log = () => {};
  try { return fn(); } finally { console.log = log; }
};
// Chapter II on the path S, as in rules-chapter2s152: the answers are chosen by the ends of their ids.
function pick(engine, prefer) {
  const open = (engine.getCurrentChoices() || []).map((c, i) => ({ i, id: c.id || '', ok: c.canChoose !== false })).filter(c => c.ok);
  const c = prefer.map(p => open.find(x => x.id.endsWith('.' + p))).find(Boolean) || open.find(x => !/easy_discard|later/.test(x.id)) || open[0];
  engine.choose(c.i);
  return c.id;
}
function enterS(engine, prefer) {
  engine.goToScene('polish_chapter_two');
  for (let n = 0; n < 12 && engine.state.sceneId !== 'main'; n++) pick(engine, prefer);
  assert.equal(engine.state.sceneId, 'main');
  return engine;
}
function playUntil(engine, prefer, until) {
  const Q = engine.state.qualities, H = require('./helpers/strategies');
  quiet(() => {
    for (let steps = 0; steps < 6000 && !until(Q); steps++) {
      if (engine.state.sceneId === 'main') assert.ok(H.runPath(engine, H.P.organize('industry')));
      else pick(engine, prefer);
    }
  });
  assert.ok(until(Q), 'the condition was reached');
}
const OPPOSITION = ['opposition', 'condemn', 'defend', 'refuse', 'against', 'keep_opposition'];
// Chapter II on the path S in opposition, played to August 1930 and then dissolved in September (as in rules-chapter2s153).
function autumn1930(lang) {
  const engine = chapterTwo(lang);
  enterS(engine, OPPOSITION);
  playUntil(engine, OPPOSITION, q => q.time >= T(1930, 8) && engine.state.sceneId === 'main');
  const Q = engine.state.qualities;
  Q.S.cabinet.pps_mode = 'opposition';
  Q.time = T(1930, 9);
  PolishSecurity.dissolveSejm(Q, T(1930, 9));
  return engine;
}

test('1.87 (1A): the harvest dispute comes once in a chapter; works councils are not demanded twice; the worker-peasant alliance settles it with PSL Wyzwolenie', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  S.unions.farm_labour.reach = 50;
  S.unions.farm_labour.readiness = 50;
  // The first harvest of the chapter with the farm union at 40 or more opens the dispute, in July.
  const rec = PolishUnions.watchHarvest(Q, T(1922, 6));
  assert.ok(rec && rec.kind === 'harvest');
  assert.equal(rec.chapter, 1);
  // A branch that won works councils earlier is not offered them again.
  S.unions.farm_labour.councils_won = { t: T(1921, 8), strike_id: 'earlier' };
  const big = PolishUnions.goalStatus(Q, 'big');
  assert.equal(big.available, false);
  assert.equal(big.reason, 'Załogi już wybrały rady zakładowe po jednym z wcześniejszych strajków.');
  assert.equal(PolishUnions.goalStatus(Q, 'small').available, true);
  // Without the worker-peasant alliance there is no settlement with the help of the peasant party.
  dendry.playCard(engine, 'polish_union_agenda');
  assert.ok(!choices(engine).some(c => c.id.endsWith('.peasant_settle')));
  adopt(Q, 'worker_peasant');
  assert.equal(PolishUnions.peasantSettleStatus(Q).available, true);
  dendry.playCard(engine, 'polish_union_agenda');
  const option = choices(engine).find(c => c.id.endsWith('.peasant_settle'));
  assert.ok(option && option.ok);
  assert.equal(option.title, 'Ugoda z pomocą ludowców');
  assert.match(option.subtitle, /^Koszt: decyzja miesiąca\. PSL „Wyzwolenie” pomaga nam/);
  const before = { relation: S.actors.relations.psl_wyzwolenie, trust: S.unions.farm_labour.trust };
  choose(engine, 'polish_union_agenda.peasant_settle');
  assert.equal(S.actors.relations.psl_wyzwolenie, Math.min(100, before.relation + 3));
  assert.equal(S.unions.farm_labour.trust, Math.min(100, before.trust + 2));
  assert.equal(PolishUnions.disputeRecord(S), null, 'the dispute is settled without a strike');
  assert.equal(PolishRules.mainActionAvailable(Q), false, 'it is the decision of the month');
  assert.match(page(engine), /PSL „Wyzwolenie” pomaga nam porozumieć się z właścicielami majątków: przez dwa miesiące płace robotników rolnych rosną o połowę tego, co dałby wygrany strajk/);
  // The next harvest of chapter I brings no dispute.
  assert.equal(PolishUnions.watchHarvest(Q, T(1923, 6)), null);
  assert.equal(PolishUnions.watchHarvest(Q, T(1925, 7)), null);
}));

test('1.87 (1A): in chapter II the harvest dispute comes again, once', () => {
  const engine = chapterTwo('en'), Q = engine.state.qualities, S = Q.S;
  enterS(engine, ['support', 'pilsudski', 'sanacja']);
  S.unions.farm_labour.reach = 50;
  for (const r of Object.values(S.strikes.records || {})) if (['negotiating', 'prepared'].indexOf(r.status) >= 0) r.status = 'lapsed';
  assert.equal(PolishRules.chapterNumber(S), 2);
  const rec = PolishUnions.watchHarvest(Q, T(1926, 6));
  assert.ok(rec && rec.chapter === 2, 'a dispute of chapter I does not block chapter II');
  rec.status = 'lapsed';
  assert.equal(PolishUnions.watchHarvest(Q, T(1927, 6)), null);
});

test('1.87 (2): a strike for the resignation of the cabinet angers the government', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  for (const id of ['industry', 'rail', 'farm_labour']) { S.unions[id].reach = 50; S.unions[id].readiness = 50; }
  S.party_orgs.cash = 10;
  S.economy.real_wage = 75;
  for (const t of [Q.time, Q.time + 1, Q.time + 2]) PolishUnions.watchWages(Q, t);
  const rec = PolishUnions.disputeRecord(S);
  assert.ok(rec, 'a wage dispute');
  const actor = PolishProjects.governmentActor(S);
  assert.ok(actor);
  dendry.playCard(engine, 'polish_union_agenda');
  choose(engine, 'polish_union_agenda.start');
  const political = choices(engine).find(c => c.id.endsWith('.g_political'));
  assert.match(political.subtitle, /Rząd uzna to za wrogi krok, więc nasze stosunki z nim się pogorszą \(−5\)\./);
  choose(engine, 'polish_union_agenda.g_political');
  choose(engine, 'polish_union_agenda.launch');
  assert.ok(S.history.reasons.some(r => r.kind === 'relation' && r.actor === actor && r.delta === -5 && r.reason === 'strike.political:' + rec.id));
  assert.match(page(engine), /Rząd uznaje to za wrogi krok, a nasze stosunki z nim się pogarszają \(−5\)\./);
}));

test('1.87 (2): when the camp governs through BBWR, Piłsudski is angered too', () => {
  const engine = autumn1930('en'), Q = engine.state.qualities, S = Q.S;
  assert.equal(PolishProjects.governmentActor(S), 'bbwr');
  Object.assign(S.actors.relations, { bbwr: 50, pilsudski: 50 });
  assert.deepEqual(PolishUnions.politicalAnger(Q, { id: 'test' }), ['bbwr', 'pilsudski']);
  assert.deepEqual([S.actors.relations.bbwr, S.actors.relations.pilsudski], [45, 45]);
});

test('1.87 (3B): „W obronie Republiki” is an event; declined, it comes back after a change of stance; a PPS that backs the cabinet withdraws its support with it', () => {
  const engine = chapterTwo('en'), Q = engine.state.qualities, S = Q.S;
  enterS(engine, OPPOSITION);
  playUntil(engine, OPPOSITION, () => engine.state.sceneId === 'polish_event_centrolew');
  assert.ok(Q.time >= T(1928, 11));
  assert.equal(S.cabinet.pps_mode, 'opposition');
  // Only when a partner is ready: never a card with the one option of declining.
  const saved = Object.assign({}, S.actors.relations);
  Object.assign(S.actors.relations, { psl_wyzwolenie: 40, psl_piast: 40 });
  assert.equal(PolishSecurity.centrolewAvailable(Q), false);
  Object.assign(S.actors.relations, saved, { psl_wyzwolenie: 60, psl_piast: 60 });
  engine.goToScene('polish_event_centrolew');
  let list = choices(engine);
  assert.deepEqual(list.map(c => c.id.split('.').pop()), ['left', 'broad', 'without_agreement']);
  assert.equal(list[2].title, 'Stay in opposition without an agreement');
  const actions = Q.month_actions;
  choose(engine, 'polish_event_centrolew.without_agreement');
  assert.equal(Q.month_actions, actions, 'the event does not use the decision of the month');
  assert.equal(S.chapter_two.centrolew_declined.mode, 'opposition');
  assert.equal(PolishSecurity.centrolewAvailable(Q), false, 'not again while PPS stays in opposition');
  // PPS goes over to backing the cabinet: the event comes again, with the withdrawal of the support.
  S.cooldowns.sanacja_stance = 0;
  S.turn.pending = null;
  Q.month_actions = 0;
  PolishSecurity.sanacjaStanceChoose(Q, 'support');
  assert.equal(S.cabinet.pps_mode, 'external_support');
  assert.equal(S.chapter_two.centrolew_declined, undefined);
  assert.equal(PolishSecurity.centrolewAvailable(Q), true);
  engine.goToScene('polish_event_centrolew');
  list = choices(engine);
  assert.deepEqual(list.map(c => c.id.split('.').pop()), ['withdraw_left', 'withdraw_broad', 'without_agreement']);
  assert.equal(list[2].title, 'Go on backing the cabinet');
  assert.match(page(engine), /PPS still backs the cabinet from outside: to join the agreement it must withdraw its support and go into opposition\./);
  choose(engine, 'polish_event_centrolew.withdraw_left');
  assert.equal(S.cabinet.pps_mode, 'opposition');
  // Z — 1.90 (11B): NPR joins the agreement of the left, called „Lewica w obronie Republiki”.
  assert.deepEqual(S.chapter_two.centrolew.partners, ['psl_wyzwolenie', 'npr']);
  assert.match(page(engine), /^In defence of the Republic\nPPS withdraws its support from the cabinet and goes into opposition\. PPS, PSL Wyzwolenie and NPR form the agreement “The Left in Defence of the Republic”\./);
  assert.equal(PolishSecurity.centrolewAvailable(Q), false, 'once');
  assert.ok(!fs.existsSync(path.join(__dirname, '..', 'source', 'scenes', 'party_affairs', 'polish_party_centrolew.scene.dry')), 'no card in the party deck');
});

test('1.87 (4A): „Organizacje PPS” leaves the hand while none of its investments can be made', () => {
  const engine = dendry.startGame(1922, 'en'), Q = engine.state.qualities, S = Q.S;
  S.party_orgs.cash = 0;
  assert.equal(PolishParty.organizationsAvailable(Q), true, 'a lack of resources does not hide it');
  // Z — 1.90 (decision 3A): the options of the Milicja are on the card too; a banned Milicja offers none.
  S.militia.banned = true;
  S.party_orgs.press.reach = 60;
  S.party_orgs.tur.level = 3;
  S.party_orgs.cooperatives = { founded_at: T(1921, 1) };
  assert.equal(PolishParty.organizationsAvailable(Q), false);
  // Z — 1.89 (decision 13B): a working TUR at any level of an older save has nothing to expand; only an unfounded one opens the card.
  S.party_orgs.tur.level = 2;
  assert.equal(PolishParty.organizationsAvailable(Q), false, 'TUR works');
  S.party_orgs.tur.level = 0;
  S.party_orgs.tur.active_build = { level: 1, started_at: Q.time };
  assert.equal(PolishParty.organizationsAvailable(Q), false, 'TUR being founded in an older save');
  S.party_orgs.tur.active_build = null;
  assert.equal(PolishParty.organizationsAvailable(Q), true);
  const scene = JSON.parse(read('source/i18n/pl/scenes/party_affairs/polish_party_organizations.scene.json')).lines;
  assert.ok(!Object.values(scene).some(v => /Milicja ma własną kartę/.test(v)));
});

test('1.87 (5B): the democratic left at every election, and the lists of the agreement named by their parties', () => pl(() => {
  const engine = autumn1930('pl'), Q = engine.state.qualities, S = Q.S;
  // Chapter I: the democratic left of PPS, PSL Wyzwolenie and NPR beside the other lists.
  const G = PolishGovernment;
  assert.deepEqual(G.LIST_OPTIONS.dem_left.members, ['pps', 'psl_wyzwolenie', 'npr']);
  assert.ok(G.LIST_ORDER.indexOf('dem_left') >= 0);
  const scene = JSON.parse(read('source/i18n/pl/scenes/polish_list_agreement.scene.json')).lines;
  assert.ok(Object.values(scene).some(v => v === 'title: Wspólna lista lewicy demokratycznej: PPS, PSL „Wyzwolenie” i NPR'));
  // Chapter II after the dissolution, with the broad agreement that PSL Piast and the Christian Democrats left after the congress.
  S.chapter_two.centrolew = { kind: 'broad', partners: ['psl_wyzwolenie', 'npr', 'psl_piast', 'pschd'], list_partners: ['psl_wyzwolenie', 'npr'], t: T(1928, 11) };
  assert.equal(PolishSecurity.agreementListsShown(Q), true);
  PolishSecurity.agreementListView(Q);
  assert.equal(Q.pl_list_agreement_lists, 1);
  assert.equal(Q.pl_list_centrolew_gone, ' PSL „Piast” i chadecja odeszły z porozumienia po kongresie.');
  assert.equal(Q.pl_list_centrolew_members, 'PPS, PSL „Wyzwolenie” i NPR');
  assert.equal(PolishSecurity.campListStatus(Q, 'centrolew_left').available, false, 'only the left is left in it: no separate list of the left');
  // With PSL Piast and the Christian Democrats still in it, the list of the left alone costs their goodwill.
  S.chapter_two.centrolew.list_partners = ['psl_wyzwolenie', 'npr', 'psl_piast', 'pschd'];
  PolishSecurity.agreementListView(Q);
  assert.equal(Q.pl_list_centrolew_gone, '');
  assert.equal(PolishSecurity.campListStatus(Q, 'centrolew_left').available, true);
  assert.equal(Q.pl_list_centrolew_left_cut, 'PSL „Piast” i chadecja przyjmą to źle, a nasze stosunki z nimi się pogorszą.');
  assert.equal(Q.pl_list_centrolew_left_members, 'PPS, PSL „Wyzwolenie” i NPR');
  const before = [S.actors.relations.psl_piast, S.actors.relations.pschd];
  PolishSecurity.campListChoose(Q, 'centrolew_left');
  assert.ok(S.actors.relations.psl_piast <= Math.max(0, before[0] - 5) + 1e-9, 'PSL Piast');
  assert.ok(S.actors.relations.pschd < before[1], 'the Christian Democrats');
}));

test('1.87 (6A): the arrests always come against a PPS in opposition after the dissolution; a weak camp arrests fewer', () => pl(() => {
  const engine = chapterTwo('pl'), Q = engine.state.qualities, S = Q.S;
  enterS(engine, OPPOSITION);
  S.cabinet.pps_mode = 'opposition';
  Q.time = T(1930, 9);
  delete S.chapter_two.centrolew;
  PolishSecurity.dissolveSejm(Q, T(1930, 9));
  const army = S.security.forces.find(f => f.id === 'army');
  const saved = JSON.stringify(S);
  // A weak camp: light arrests. Z — 2.01 (3A): Piłsudski takes over the cabinet at the dissolution, and under him the light arrests cost
  // three quarters of the full losses instead of a half (rules-201).
  army.loyalty_pils = 0;
  assert.ok(PolishSecurity.sanacjaStrength(Q) < 55, 'weak: ' + PolishSecurity.sanacjaStrength(Q));
  assert.equal(S.cabinet.pm, 'pilsudski');
  const cash = S.party_orgs.cash = 8, militia = S.militia ? S.militia.strength : 0;
  const light = PolishSecurity.arrestsRoll(Q, T(1930, 9));
  assert.deepEqual([light.happened, light.heavy, light.share], [true, false, 0.75]);
  assert.equal(S.party_orgs.cash, cash - 1.5);
  if (S.militia) assert.equal(S.militia.strength, Math.round(militia * (1 - 0.15 * 0.75)));
  assert.equal(PolishSecurity.brestDue(Q), true);
  engine.goToScene('polish_event_brest');
  assert.match(page(engine), /policja aresztowała kilku przywódców opozycji/);
  assert.doesNotMatch(page(engine), /Setki działaczy/);
  // A strong camp: the arrests of 1930.
  Q.S = JSON.parse(saved);
  Q.S.security.forces.find(f => f.id === 'army').loyalty_pils = 1;
  assert.ok(PolishSecurity.sanacjaStrength(Q) >= 55);
  Q.S.party_orgs.cash = 8;
  const heavy = PolishSecurity.arrestsRoll(Q, T(1930, 9));
  assert.deepEqual([heavy.happened, heavy.heavy], [true, true]);
  assert.equal(Q.S.party_orgs.cash, 6);
  engine.goToScene('polish_event_brest');
  assert.match(page(engine), /Setki działaczy opozycji siedzą w więzieniach/);
  // Z — 1.88 (decision 1B): against a PPS that backs the cabinet they hit only the rest of the opposition (rules-188).
  Q.S = JSON.parse(saved);
  Q.S.cabinet.pps_mode = 'external_support';
  Q.S.party_orgs.cash = 8;
  assert.equal(PolishSecurity.arrestsRoll(Q, T(1930, 9)).pps_mode, 'external_support');
  assert.equal(Q.S.party_orgs.cash, 8);
}));
