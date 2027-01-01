'use strict';

// Z — 1.86 (the user's notes of 13 XII 2026 and the decisions 1A, 2A, 5A, 6B): the strike page with one option to tick for the
// communists, the Milicja and the solidarity strike, without the general strike, the communists from relations „chłodne” (1A); the card
// „Piłsudski krytykuje parlament” with one option for the reform and the silence, and its own options when the camp governs (2A); the
// landowners without „Uznaj to za sprawę państwa” (3); one housing cooperative (4); a bill with a majority voted at once (5A); and
// „niezadowolenie … wzrasta/spada” instead of „… są bardziej/mniej niezadowoleni” (6B).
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
const adopt = (Q, ...ids) => { for (const id of ids) { PolishRules.profileState(Q.S).seeds[id] = 20; PolishRules.profileState(Q.S).adopted.push({ id, t: Q.time }); } };
const chapterTwo = () => {
  const snapshot = JSON.parse(read('out/html/chapter2_start.js').replace(/^[\s\S]*?window\.PL_CHAPTER2_START = /, '').replace(/;\s*$/, ''));
  return dendry.restoreState(snapshot, 'pl');
};
// Chapter II on the path S: the card of the cabinet (support) and the elections of the President, as in rules-chapter2s150.
function enterS() {
  const engine = chapterTwo();
  engine.goToScene('polish_chapter_two');
  for (let n = 0; n < 12 && engine.state.sceneId !== 'main'; n++) {
    const open = (engine.getCurrentChoices() || []).map((c, i) => ({ i, id: c.id || '', ok: c.canChoose !== false })).filter(c => c.ok);
    const pick = ['support', 'pilsudski', 'sanacja'].map(p => open.find(c => c.id.endsWith('.' + p))).find(Boolean) || open[0];
    engine.choose(pick.i);
  }
  assert.equal(engine.state.sceneId, 'main');
  return engine;
}
function kppAmongWorkers(Q) {
  const old = { kpp: 11.04, pps: 38.64, npr: 18.4, psl_wyzwolenie: 1.84, psl_piast: 0.92, pschd: 9.2, zln: 7.36, minorities_bloc: 4.6, other: 8 };
  for (const party of Q.parties) Q['workers_' + party] = old[party];
  PolishElectorate.seedCells(Q);
  PolishElectorate.writeClassMirrors(Q);
}

test('1.86 (1A): the strike page ticks the communists, the Milicja and the solidarity strike, has no general strike, and the communists join from relations „chłodne”', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  kppAmongWorkers(Q);
  for (const id of ['industry', 'rail', 'farm_labour']) { S.unions[id].reach = 50; S.unions[id].readiness = 50; }
  adopt(Q, 'unionism');
  PolishRules.profileState(S).adopted[0].t = S.turn.last_settled_time - 2 * PolishRules.PROFILE_STAGE_MONTHS;
  S.party_orgs.cash = 10;
  S.economy.real_wage = 75;
  for (const t of [Q.time, Q.time + 1, Q.time + 2]) PolishUnions.watchWages(Q, t);
  const rec = PolishUnions.disputeRecord(S);
  assert.ok(rec && PolishUnions.communistsActive(S, rec), 'a wage dispute with the communists among the workers');
  PolishGovernment.changeRelation(Q, 'kpp', 10 - S.actors.relations.kpp, 'fixture');
  dendry.playCard(engine, 'polish_union_agenda');
  choose(engine, 'polish_union_agenda.start');
  let list = choices(engine);
  assert.deepEqual(list.map(c => c.id.split('.').pop()), ['g_small', 'g_big', 'g_political', 'c_yes', 'p_yes', 's_yes', 'launch', 'polish_union_agenda'],
    'one option each for the communists, the Milicja and the solidarity strike; no general strike even with unionism of two years');
  assert.match(page(engine), /Wybierz cel strajku i zaznacz, kto ma nam w nim pomóc, a potem ogłoś strajk\./);
  const c = list.find(x => x.id.endsWith('c_yes'));
  assert.deepEqual([c.title, c.ok], ['□ Razem z komunistami', false]);
  assert.equal(c.subtitle, 'Wymaga co najmniej chłodnych stosunków z KPP; dziś są lodowate.');
  for (const id of ['p_yes', 's_yes']) assert.match(list.find(x => x.id.endsWith(id)).subtitle, /^Koszt: /);
  // Relations „chłodne” (15) are enough for the coordination; until 1.85 it needed 20.
  PolishGovernment.changeRelation(Q, 'kpp', 15 - S.actors.relations.kpp, 'fixture');
  assert.equal(PolishUnions.cooperationMode(S, rec), 'limited');
  PolishUnions.setupView(Q);
  engine.goToScene('polish_union_agenda.setup');
  list = choices(engine);
  const c2 = list.find(x => x.id.endsWith('c_yes'));
  assert.ok(c2.ok);
  assert.match(c2.subtitle, /^Koszt: 0 jednostek środków\. Koordynacja z komunistami/);
  // Choosing an option ticks it; choosing it again unticks it.
  choose(engine, 'polish_union_agenda.p_yes');
  assert.equal(choices(engine).find(x => x.id.endsWith('p_yes')).title, '■ Pod ochroną Milicji');
  assert.equal(S.strikes.setup.protection, true);
  choose(engine, 'polish_union_agenda.p_yes');
  assert.equal(choices(engine).find(x => x.id.endsWith('p_yes')).title, '□ Pod ochroną Milicji');
  assert.equal(S.strikes.setup.protection, false);
  choose(engine, 'polish_union_agenda.c_yes');
  choose(engine, 'polish_union_agenda.s_yes');
  assert.deepEqual([S.strikes.setup.communists, S.strikes.setup.solidarity], [true, true]);
  choose(engine, 'polish_union_agenda.launch');
  assert.ok(rec.solidarity && !rec.general);
  assert.equal(rec.communist_cooperation.mode, 'limited');
  assert.doesNotMatch(page(engine), /strajku powszechnego/);
}));

test('1.86 (2A): when the camp governs, the card answers the government against the Sejm; the reform and the silence are one option', () => pl(() => {
  const engine = enterS(), Q = engine.state.qualities, S = Q.S;
  assert.deepEqual([S.chapter_two.path, S.chapter.status], ['S', 'active']);
  Q.time += 6;
  assert.ok(PolishPolitics.sanacjaSpeech(Q, 'test'));
  assert.equal(PolishPolitics.criticismEventDue(Q), true);
  engine.goToScene('polish_event_pils_criticism');
  const list = choices(engine);
  assert.deepEqual(list.map(c => c.id.split('.').pop()), ['camp_defend', 'camp_support', 'reform']);
  assert.deepEqual(list.map(c => c.title), ['Broń praw Sejmu wobec rządu', 'Stań po stronie rządu w sporze z Sejmem', 'Nie wchodź w spór: parlament trzeba usprawnić']);
  assert.ok(list.every(c => /^Koszt: 0 jednostek środków\./.test(c.subtitle)));
  assert.match(page(engine), /Od zamachu stanu rządzi sanacja, a Józef Piłsudski znów atakuje Sejm, tym razem w sprawie władzy partii nad rządami\. PPS musi zdecydować, czy stanąć po stronie Sejmu, czy rządu\./);
  const f = S.actors.pps.factions;
  const before = [S.actors.relations.pilsudski, f.lewica.dissent, f.centrum.dissent, f.pilsudczycy.dissent];
  choose(engine, 'polish_event_pils_criticism.camp_support');
  assert.match(page(engine), /PPS staje po stronie rządu w sporze z Sejmem\. Nasze stosunki z Piłsudskim się poprawiają, ale Centrum i Lewica PPS protestują\./);
  const after = [S.actors.relations.pilsudski, f.lewica.dissent, f.centrum.dissent, f.pilsudczycy.dissent];
  assert.equal(after[0], Math.min(100, before[0] + 4));
  assert.ok(after[1] > before[1], 'the Left protests');
  assert.ok(after[2] > before[2], 'the Centre protests');
  assert.ok(after[3] <= before[3], 'the Piłsudczycy are not displeased');
}));

test('1.86 (3): Piłsudski with the landowners has two options, condemnation and silence', () => pl(() => {
  const engine = chapterTwo();
  engine.goToScene('polish_event_landowners');
  assert.deepEqual(choices(engine).map(c => [c.id.split('.').pop(), c.title]), [['condemn', 'Potęp sojusz z ziemiaństwem'], ['silent', 'Przemilcz spotkanie']]);
}));

test('1.86 (4, 5A): one housing cooperative for 3 resources; a bill with a majority is voted as soon as its card is played', () => pl(() => {
  // July 1922: the Sejm of 1919 has a majority for the workers' housing.
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  Q.sejm_first_election_completed = 1;
  S.party_orgs.cash = 6;
  const r = PolishProjects.lawCardRecord(S, 'workers_housing'); r.window_from = Q.time; r.window_until = Q.time + 3;
  dendry.playCard(engine, 'polish_bill_workers_housing');
  const list = choices(engine);
  const outside = list.filter(c => /\.o\d$/.test(c.id));
  assert.deepEqual(outside.map(c => [c.id.split('.').pop(), c.title]), [['o0', 'Zakładamy spółdzielnię mieszkaniową']]);
  assert.match(outside[0].subtitle, /^Koszt: 3 jednostki środków i decyzja miesiąca\. Spółdzielnia buduje tanie mieszkania z kuchnią dla robotników i większe, z łazienką, dla urzędników i nauczycieli\./);
  assert.match(list.find(c => c.id.endsWith('.file')).subtitle, /Gdyby Sejm głosował dziś, ustawa /);
  adopt(Q, 'unionism');
  PolishProjects.billCardView(Q, 'workers_housing');
  assert.match(Q.pl_bill_o0_line, /^Koszt: 2 jednostki środków i decyzja miesiąca\./, 'unionism: one less');
  // Z — 1.92 (8A, 9A): the filing leads at once to the vote, in the same month; a passed bill ends the card on its result.
  const forecast = PolishProjects.initiativeVoteView(Q);
  assert.equal(forecast, null, 'nothing filed yet');
  choose(engine, 'polish_bill_workers_housing.file');
  assert.equal(engine.state.sceneId, 'polish_initiative_vote.result', 'no page with a single option');
  assert.match(page(engine), /PPS wnosi projekt ustawy „[^”]+”\. Sejm rozpoczyna debatę\./);
  assert.match(page(engine), /Sejm (przyjął|odrzucił) nasz projekt: za \d+ posłów, przeciw \d+/);
  if (S.parliament.laws.at(-1).status === 'enacted') assert.deepEqual(choices(engine).map(c => c.id), ['polish_initiative_vote.finish']);
  else assert.ok(choices(engine).some(c => c.id.endsWith('.nothing')));
}));

test('1.86 (6B): the discontent of a group grows or falls; no „są bardziej/mniej niezadowoleni” is left in the Polish texts', () => {
  const files = ['out/html/game_pl.json', ...fs.readdirSync(path.join(__dirname, '..', 'source/rules')).map(f => 'source/rules/' + f)];
  for (const file of files) assert.doesNotMatch(read(file), /(bardziej|mniej) niezadowolen/, file);
  // Z — 1.92 (12): the measures of the cabinet in the future tense.
  // Z — 1.94 (decision 11A): the progressive tax also stirs the right and the National and the Christian Democrats.
  assert.match(read('source/rules/polish_projects.js'), /budżet zyska, niezadowolenie przemysłowców wyraźnie wzrośnie, prawica się wzburzy, endecja i chadecja będą nam bardziej wrogie, a Lewica PPS będzie zadowolona/);
  const land = JSON.parse(read('source/i18n/pl/scenes/government_affairs/polish_gov_land.scene.json')).lines;
  assert.ok(Object.values(land).some(v => v.includes('więc niezadowolenie przemysłowców wzrasta mniej (+5)')));
});
