'use strict';

// Z — 1.85 (the user's notes of 13 XII 2026 on the start of chapter II): a general opening of a game started from chapter II (1); every
// election of the President in two steps — our own candidate or a likely candidate backed from the start, then the last vote only when our
// candidate has dropped out (2); the gains of not taking up a dispute (8A) and a shorter cost line of a strike (9). The month page without
// achievements (3B), „Robotnik” and the merged reportage (4A, 5A) and the amendment with two options (6) are tested in rules-achievements,
// polish-party and rules-176.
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
const HISTORICAL_LIKE = { zln: 22, pschd: 10, psl_piast: 13, psl_wyzwolenie: 11, pps: 10, npr: 5, minorities_bloc: 16, kpp: 1.5, other: 11.5 };

function december1922(engine) {
  const Q = engine.state.qualities;
  Q.year = 1922; Q.month = 11; Q.time = 11;
  for (const group of Q.classes) for (const party of Q.parties) Q[`${group}_${party}`] = HISTORICAL_LIKE[party] || 0;
  PolishElectorate.seedCells(Q);
  PolishElectorate.writeClassMirrors(Q);
  engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
  engine.goToScene('post_event');
  choose(engine, 'sejm_election.calculate');
  dendry.formCabinet(engine, { mode: 'opposition' });
  choose(engine, 'root');
  engine.state.currentHands.main = [{ id: 'campaigning', title: 'Campaigning' }];
  engine.playCard('campaigning');
  choose(engine, 'campaigning.workers');
  choose(engine, 'root');
  choose(engine, 'polish_speaker_election.rataj');
  choose(engine, 'polish_speaker_election.finish');
  assert.equal(engine.state.sceneId, 'polish_presidential_sequence.first_nomination');
}

test('1.85 (1): a game started from chapter II opens with the years before, the coup, its results and the situation now', () => {
  const intro = read('source/scenes/root.scene.dry'), start = read('source/scenes/polish_chapter_two_start.scene.dry');
  const text = 'Since 1922 the cabinets of Poland changed often, because no side had a lasting majority in the Sejm.';
  assert.ok(intro.includes(text) && start.includes(text), 'the page of the menu and the first page say the same');
  assert.ok(!intro.includes('Józef Piłsudski took power') && !start.includes('Józef Piłsudski took power'));
  const map = JSON.parse(read('source/i18n/pl/scenes/polish_chapter_two_start.scene.json')).lines;
  assert.equal(map[Object.keys(map).find(k => k.startsWith('Since 1922'))],
    'Od 1922 roku rządy w Polsce zmieniały się często, bo w Sejmie żadna strona nie miała trwałej większości. Po inflacji i reformie walutowej ' +
    'przyszły kryzys, bezrobocie i cięcia, a PPS wyszła z rządu, bo nie zgodziła się na cięcia. W maju 1926 roku wierne Józefowi Piłsudskiemu ' +
    'oddziały ruszyły na Warszawę, a PPS stanęła po jego stronie: ogłosiła strajk generalny, a kolejarze wstrzymali transporty wojsk idących ' +
    'rządowi z pomocą. Po trzech dniach walk, w których zginęło kilkaset osób, prezydent i rząd ustąpili. Nowy rząd utworzył Kazimierz Bartel, ' +
    'z Piłsudskim jako ministrem spraw wojskowych. Teraz Zgromadzenie Narodowe ma wybrać nowego prezydenta, a PPS musi zdecydować, jak stanąć ' +
    'wobec sanacji, czyli ludzi Piłsudskiego, których pomogła wynieść do władzy.');
});

test('1.85 (2): in 1922 PPS puts forward Daszyński or backs Narutowicz or Wojciechowski from the start; the backed candidate in the last vote needs no page', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  december1922(engine);
  assert.deepEqual(choices(engine).map(c => c.title), ['Zgłoś Ignacego Daszyńskiego jako kandydata PPS.', 'Poprzyj od początku Gabriela Narutowicza.',
    'Poprzyj od początku Stanisława Wojciechowskiego.']);
  assert.ok(choices(engine).every(c => c.subtitle.startsWith('Koszt: 0 jednostek środków.')));
  assert.match(page(engine), /PPS może zgłosić \*?\*?Ignacego Daszyńskiego\*?\*? albo od początku poprzeć jednego z dwóch kandydatów, którzy mają realne szanse\./);
  const wyzwolenie = S.actors.relations.psl_wyzwolenie;
  choose(engine, 'polish_presidential_sequence.decline_daszynski');
  assert.equal(S.actors.relations.psl_wyzwolenie, Math.min(100, wyzwolenie + 2), 'backing from the start improves the relations once');
  assert.equal(engine.state.sceneId, 'polish_presidential_sequence.first_final', 'Narutowicz is in the last vote, so PPS votes for him');
  const run = Q.polish_presidency.elections[0];
  assert.equal(run.pps_backed, 'gabriel_narutowicz');
  assert.equal(run.pps_last_vote, null);
  assert.ok(run.final_ballot.find(row => row.candidate_id === 'gabriel_narutowicz').supporters.includes('pps'));
  assert.match(page(engine), /PPS od początku popierała Gabriela Narutowicza\./);
  assert.equal(S.history.reasons.filter(r => r.kind === 'presidential_back').length, 1);
}));

test('1.85 (2): in May and June 1926 PPS puts forward Marek or backs the candidate of Piłsudski; after Marek the last vote, with blank ballots too', () => pl(() => {
  const snapshot = JSON.parse(read('out/html/chapter2_start.js').replace(/^[\s\S]*?window\.PL_CHAPTER2_START = /, '').replace(/;\s*$/, ''));
  const engine = dendry.restoreState(snapshot, 'pl'), Q = engine.state.qualities, S = Q.S;
  PolishSecurity.chapterTwoGovernmentChoose(Q, 'support');
  engine.goToScene('polish_chapter_two_president');
  assert.deepEqual(choices(engine).map(c => c.title), ['Zgłoś własnego kandydata', 'Poprzyj od początku Piłsudskiego']);
  assert.match(page(engine), /Kandydatem większości jest Józef Piłsudski, a prawica wystawia Adolfa Bnińskiego\. PPS może zgłosić własnego kandydata albo od początku poprzeć Piłsudskiego\./);
  choose(engine, 'polish_chapter_two_president.own');
  assert.equal(engine.state.sceneId, 'polish_chapter_two_president.first_last');
  assert.match(page(engine), /Ostatnie głosowanie\nNasz kandydat Zygmunt Marek zdobył tylko głosy lewicy i odpada\. W ostatnim głosowaniu zostali Józef Piłsudski i Adolf Bniński, kandydat prawicy\./);
  assert.deepEqual(choices(engine).map(c => c.title), ['Głosuj na Józefa Piłsudskiego', 'Głosuj na Adolfa Bnińskiego', 'Oddaj puste kartki']);
  const relation = S.actors.relations.pilsudski;
  choose(engine, 'polish_chapter_two_president.first_last_blank');
  assert.equal(S.actors.relations.pilsudski, relation, 'blank ballots change nothing');
  assert.match(page(engine), /PPS oddała puste kartki, a Zgromadzenie wybrało Piłsudskiego głosami innych klubów\. Piłsudski nie przyjął jednak urzędu\./);
  choose(engine, 'polish_chapter_two_president.second');
  assert.deepEqual(choices(engine).map(c => c.title), ['Zgłoś własnego kandydata', 'Poprzyj od początku Ignacego Mościckiego']);
  choose(engine, 'polish_chapter_two_president.second_own');
  assert.equal(engine.state.sceneId, 'polish_chapter_two_president.final_last');
  assert.match(page(engine), /W ostatnim głosowaniu zostali Ignacy Mościcki, kandydat Piłsudskiego, i Adolf Bniński, kandydat prawicy\./);
  assert.deepEqual(choices(engine).map(c => c.title), ['Głosuj na Ignacego Mościckiego', 'Głosuj na Adolfa Bnińskiego', 'Oddaj puste kartki']);
  choose(engine, 'polish_chapter_two_president.final_sanacja');
  assert.equal(engine.state.sceneId, 'polish_chapter_two_president.result');
  assert.equal(S.chapter_two.president.final, 'sanacja');
  assert.deepEqual([S.chapter_two.president.nominee, S.chapter_two.president.first_last, S.chapter_two.president.second], ['own', 'blank', 'own']);
}));

test('1.85 (8A, 9): not taking up a dispute improves the relations with the government and, in industry and on the railways, satisfies the industrialists; a shorter cost line', () => pl(() => {
  // The opening of July 1922: the cabinet of experts sits with the support of PSL „Piast”.
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  for (const id of ['industry', 'rail']) { S.unions[id].reach = 30; S.unions[id].readiness = 70; S.unions[id].trust = 50; }
  S.economy.real_wage = 75;
  for (const t of [Q.time, Q.time + 1, Q.time + 2]) PolishUnions.watchWages(Q, t);
  S.economy.business_pressure = 20;
  PolishUnions.disputeView(Q);
  assert.equal(Q.pl_dsp_has_dispute, 1);
  const actor = PolishProjects.governmentActor(S);
  assert.ok(actor, 'a cabinet sits');
  assert.equal(Q.pl_dsp_drop_line, 'Koszt: 0 jednostek środków. Stosunki z rządem się poprawiają (+3), a niezadowolenie przemysłowców spada (−3). Zaufanie związków ' +
    'spada (−3); spór może wrócić za trzy miesiące, jeśli będzie trwał.');
  assert.match(Q.pl_dsp_strike_cost, /^\S+ jednostki środków na miesiąc strajku w każdej branży$/);
  const relation = S.actors.relations[actor];
  const text = PolishUnions.dropDispute(Q);
  assert.equal(S.actors.relations[actor], Math.min(100, relation + 3));
  assert.equal(S.economy.business_pressure, 17);
  assert.match(String(Q.pl_union_result || text), /Stosunki z rządem się poprawiają \(\+3\), a niezadowolenie przemysłowców spada \(−3\)\./);

  // The harvest: one branch, no industrialists.
  const harvest = dendry.startGame(1922, 'pl'), H = harvest.state.qualities;
  H.S.unions.farm_labour.reach = 45;
  assert.ok(PolishUnions.watchHarvest(H, H.time), 'the harvest case opens');
  H.S.economy.business_pressure = 20;
  PolishUnions.disputeView(H);
  const farmActor = PolishProjects.governmentActor(H.S);
  assert.equal(H.pl_dsp_drop_line, 'Koszt: 0 jednostek środków. ' + (farmActor ? 'Stosunki z rządem się poprawiają (+3). ' : '') + 'Zaufanie związku spada (−3).');
  assert.match(H.pl_dsp_strike_cost, /^\S+ jednostki środków na miesiąc strajku$/);
  PolishUnions.dropDispute(H);
  assert.equal(H.S.economy.business_pressure, 20, 'the landowners have no measure in the game');
}));
