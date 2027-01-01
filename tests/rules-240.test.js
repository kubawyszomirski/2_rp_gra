'use strict';

// Z — 2.40: the corrections found by the first whole games (tests/helpers/player.js) and the user's decisions W1 A, W2 A, W3 A and W4 B of
// 31 XII 2026. A cabinet imposed by a coup has its own Polish name in every case („rząd narodowców”, „rząd wojskowy”; never „Rząd Narodowy”);
// a month settled under the previous cabinet is told in the past tense; under the government of the military neither the card „Rząd Obrony
// Narodowej” nor the card of our stance comes; after the death of Piłsudski that card is „Stosunek do rządów sanacji” and moves our relation
// with the sanacja; the plot of the national democrats comes a little more rarely.
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const ROOT = path.join(__dirname, '..');
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const local = id => '@' + String(id).replace(/^.*\./, '');
const ids = engine => (engine.getCurrentChoices() || []).map(c => local(c.id));
const option = (engine, id) => (engine.getCurrentChoices() || []).find(c => local(c.id) === id);
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => local(c.id) === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
const T = (y, m) => PolishRules.timeOf(y, m);
const saved = {};
const restore = (file, key, lang) => {
  if (!saved[key]) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', file), 'utf8'), box);
    saved[key] = box.window[key];
  }
  return dendry.restoreState(saved[key], lang);
};
const opened = (engine, scene) => {
  engine.goToScene(scene);
  choose(engine, '@begin');
  const Q = engine.state.qualities, S = Q.S;
  S.party_orgs.cash = 6;
  delete S.cooldowns.sanacja_stance;
  return {engine, Q, S};
};
// June 1935: Piłsudski is dead, the cabinet of Walery Sławek governs, PPS is in opposition.
const june1935 = (lang = 'pl') => opened(restore('chapter4_start.js', 'PL_CHAPTER4_START', lang), 'polish_chapter_four');
// January 1931: Piłsudski lives, the same premier.
const january1931 = (lang = 'pl') => opened(restore('chapter3_start.js', 'PL_CHAPTER3_START', lang), 'polish_chapter_three');
const NAT = {pm: 'national_coup', imposed: 'national_coup', pm_name: 'the National Government', pm_name_pl: 'Rząd narodowców', sanacja: false,
  partner_ids: ['zln', 'pschd'], supporter_ids: []};
const ARMY = {pm: 'army_coup', imposed: 'army_coup', pm_name: 'the Military Government', pm_name_pl: 'Rząd wojskowy', sanacja: true,
  partner_ids: [], supporter_ids: []};
const impose = (S, record) => Object.assign(S.cabinet, JSON.parse(JSON.stringify(record)), {id: record.pm + '_t240', party: null, pps_mode: 'opposition', status: 'active'});
const CASES = ['nom', 'gen', 'dat', 'acc', 'ins'];

test('2.40 cabinetPl names the cabinet of a premier in every case, with the four new genitives, and cabinetEn in English', () => {
  dendry.loadRules().setLanguage('pl');
  const pl = (cabinet, kase) => PolishGovernment.cabinetPl(cabinet, kase);
  const slawek = {pm: 'slawek', pm_name: 'Walery Sławek'};
  assert.deepEqual(CASES.map(k => pl(slawek, k)), ['rząd Walerego Sławka', 'rządu Walerego Sławka', 'rządowi Walerego Sławka', 'rząd Walerego Sławka', 'rządem Walerego Sławka']);
  assert.equal(pl(slawek), 'rząd Walerego Sławka', 'the nominative by default');
  for (const [pm, gen] of [['bartel', 'Kazimierza Bartla'], ['switalski', 'Kazimierza Świtalskiego'], ['koscialkowski', 'Mariana Zyndrama-Kościałkowskiego'],
    ['skladkowski', 'Felicjana Sławoja Składkowskiego']]) assert.equal(pl({pm, pm_name: 'x'}, 'gen'), 'rządu ' + gen);
  assert.equal(pl({pm: null, pm_name: 'Jan Kowalski'}, 'dat'), 'rządowi, na którego czele stoi Jan Kowalski');
  assert.deepEqual(CASES.map(k => pl(null, k)), ['rząd', 'rządu', 'rządowi', 'rząd', 'rządem']);
  assert.equal(PolishGovernment.cabinetEn(slawek), 'the cabinet of Walery Sławek');
  assert.equal(PolishGovernment.cabinetEn(NAT), 'the National Government');
  assert.equal(PolishGovernment.cabinetEn(ARMY), 'the Military Government');
  assert.equal(PolishGovernment.cabinetEn(null), 'the cabinet');
});

test('2.40 a cabinet imposed by a coup is „rząd narodowców” or „rząd wojskowy” in every case, also when it is no longer marked as imposed', () => {
  dendry.loadRules().setLanguage('pl');
  for (const [record, forms] of [[NAT, ['rząd narodowców', 'rządu narodowców', 'rządowi narodowców', 'rząd narodowców', 'rządem narodowców']],
    [ARMY, ['rząd wojskowy', 'rządu wojskowego', 'rządowi wojskowemu', 'rząd wojskowy', 'rządem wojskowym']]]) {
    assert.deepEqual(CASES.map(k => PolishGovernment.cabinetPl(record, k)), forms);
    assert.deepEqual(CASES.map(k => PolishGovernment.cabinetPl(Object.assign({}, record, {imposed: null}), k)), forms, 'after the resignation');
  }
});

test('2.40 the words „Rząd Narodowy” stand nowhere in the built game', () => {
  const dir = path.join(ROOT, 'out', 'html');
  const files = fs.readdirSync(dir).filter(f => /^polish_.*\.js$/.test(f)).concat('game_pl.json');
  assert.ok(files.length > 10);
  // The comment of the source that quotes the user's rule writes the words with a small letter.
  for (const f of files) assert.doesNotMatch(fs.readFileSync(path.join(dir, f), 'utf8'), /Rz(ąd|ądu|ądem|ądowi|ądzie) Narodow/, f);
});

// The record of PolishEconomy.settleGovernmentClimate for the month before.
const climate = (c, {kind = 'crisis', sign = -1, weights = {zln: 1, pschd: 1}, cabinet = c.S.cabinet.id} = {}) => {
  c.S.actors.pps.support.notes = [];
  c.S.economy.climate = {t: c.Q.time - 1, kind, sign, began: true, key: JSON.stringify(weights) + '|' + cabinet, weights, moved: {}};
  return PolishParty.supportNotices(c.Q);
};

test('2.40 the month page: the crisis weighs on „rząd narodowców”, good times help „rządowi wojskowemu”', () => {
  const c = june1935('pl');
  assert.equal(climate(c, {weights: {bbwr: 1}}).split('.')[0], 'Kryzys obciąża rząd Walerego Sławka');
  impose(c.S, NAT);
  assert.equal(climate(c), 'Kryzys obciąża rząd narodowców. Wyborców tracą partie, które w nim zasiadają: endecja i chadecja.');
  impose(c.S, ARMY);
  assert.match(climate(c, {kind: 'good', sign: 1, weights: {bbwr: 1}}), /^Dobra koniunktura pomaga rządowi wojskowemu\. /);
  const e = june1935('en');
  impose(e.S, NAT);
  assert.match(climate(e), /^The crisis weighs on the National Government\. /);
});

test('2.40 the month page speaks of the previous cabinet in the past tense when the month was settled under it', () => {
  const c = june1935('pl');
  impose(c.S, NAT);
  const before = {cabinet: 'left_labour_t150', weights: {psl_wyzwolenie: 1, pps: 1}};
  assert.equal(climate(c, before), 'Kryzys obciążył poprzedni rząd. Wyborców straciły partie, które w nim zasiadały: PSL „Wyzwolenie”. ' +
    'Straciliśmy ich także my, bo PPS zasiadała w tamtym rządzie.');
  assert.equal(climate(c, {cabinet: 'x_t150', kind: 'good', sign: 1, weights: {psl_wyzwolenie: 1, npr: 0.5, pps: 0.5}}),
    'Dobra koniunktura pomogła poprzedniemu rządowi. Najwięcej wyborców zyskały partie, które w nim zasiadały: PSL „Wyzwolenie”; mniej zyskały te, ' +
    'które popierały go z zewnątrz: Narodowa Partia Robotnicza. Zyskaliśmy ich także my, bo też popieraliśmy tamten rząd.');
  const e = june1935('en');
  impose(e.S, NAT);
  assert.equal(climate(e, before), 'The crisis weighed on the previous cabinet. The parties that sat in it lost voters: PSL Wyzwolenie. We lost voters too, as PPS sat in that cabinet.');
});

test('2.40 (W1 A) „Rząd Obrony Narodowej” does not come under the government of the military', () => {
  const c = june1935('pl');
  for (const m of [3, 4]) {
    c.Q.time = T(1939, m);
    c.S.cabinet.imposed = null;
    assert.equal(PolishSecurity.rod4Due(c.Q), true, 'an ordinary cabinet, month ' + m);
    c.S.cabinet.imposed = 'army_coup';
    assert.equal(PolishSecurity.rod4Due(c.Q), false, 'the military, month ' + m);
  }
});

test('2.40 (W2 A) the card of our stance does not come under the government of the military', () => {
  const {Q, S} = june1935('pl');
  assert.equal(PolishSecurity.sanacjaStanceAvailable(Q), true, 'the cabinet of Walery Sławek');
  assert.equal(PolishSecurity.sanacjaStanceStatus(Q, 'support').available, true);
  impose(S, ARMY);
  assert.equal(S.cabinet.sanacja, true);
  assert.equal(PolishSecurity.sanacjaStanceAvailable(Q), false);
  assert.equal(PolishSecurity.sanacjaStanceStatus(Q, 'support').available, false);
});

test('2.40 (after W2 A) the Piłsudczycy do not demand the support of the government of the military', () => {
  const {Q, S} = june1935('pl');
  S.actors.pps.factions.pilsudczycy.reactions = [{t: Q.time - 1, amount: 20, reverse: {kind: 'sanacja_support'}, closed: false}];
  assert.equal(PolishParty.factionDemand(Q, 'pilsudczycy').reverse.kind, 'sanacja_support', 'the cabinet of Walery Sławek');
  impose(S, ARMY);
  assert.equal(PolishParty.factionDemand(Q, 'pilsudczycy'), null);
});

const STANCE = 'polish_party_sanacja_stance', OLD = 'Stosunek do rządów Piłsudskiego', LATE = 'Stosunek do rządów sanacji';
const inHand = engine => {
  engine.state.currentHands.main = [{id: STANCE, title: 'drawn earlier', deck: 'main.party'}];
  return PolishEngineHooks.deckView(engine, 'main.party').cards.find(card => card.id === STANCE).title;
};

test('2.40 (W3 A) the title of the card in the hand: the rule of the sanacja after the death of Piłsudski, his own rule before', () => {
  const late = june1935('pl');
  assert.equal(PolishRules.cardTitle(STANCE, OLD, late.S), LATE);
  assert.equal(PolishRules.cardTitle('polish_union_agenda', 'Związki', late.S), 'Związki', 'the other cards keep their titles');
  assert.equal(inHand(late.engine), LATE);
  const early = january1931('pl');
  assert.equal(PolishRules.cardTitle(STANCE, OLD, early.S), OLD);
  assert.equal(inHand(early.engine), OLD);
  assert.equal(inHand(june1935('en').engine), 'Towards the Rule of the Sanacja');
  assert.equal(inHand(january1931('en').engine), 'Towards the Rule of Piłsudski');
});

test('2.40 (W3 A) the page of the card speaks of the sanacja after the death of Piłsudski and of him before', () => {
  for (const [start, title, whom, other] of [[june1935, LATE, 'sanacją', 'Piłsudskim'], [january1931, OLD, 'Piłsudskim', 'sanacją']]) {
    const {engine, Q} = start('pl');
    PolishSecurity.sanacjaStanceView(Q);
    assert.deepEqual([Q.pl_c2_s_title, Q.pl_c2_s_whom], [title, whom]);
    engine.goToScene(STANCE);
    assert.equal(page(engine).split('\n')[0], title);
    const text = flat(option(engine, '@support').subtitle);
    assert.ok(text.includes('Stosunki z ' + whom + ' się poprawiają (+2)'), text);
    assert.ok(!text.includes(other), text);
    choose(engine, '@support');
    assert.equal(page(engine).split('\n')[0], title, 'the page of the result');
  }
  const en = june1935('en');
  en.engine.goToScene(STANCE);
  assert.equal(page(en.engine).split('\n')[0], 'Towards the rule of the sanacja');
  assert.match(flat(option(en.engine, '@support').subtitle), /our relations with the sanacja improve \(\+2\)/i);
});

test('2.40 (W3 A) the choice moves the relation with the sanacja after the death of Piłsudski and the relation with him before', () => {
  for (const [start, moved, still] of [[june1935, 'bbwr', 'pilsudski'], [january1931, 'pilsudski', 'bbwr']]) {
    for (const [choice, mode, change] of [['support', 'opposition', 2], ['opposition', 'external_support', -6]]) {
      const {Q, S} = start('pl');
      S.cabinet.pps_mode = mode;
      Object.assign(S.actors.relations, {bbwr: 40, pilsudski: 40});
      PolishSecurity.sanacjaStanceChoose(Q, choice);
      assert.equal(S.actors.relations[moved], 40 + change, moved + ' ' + choice);
      assert.equal(S.actors.relations[still], 40, still + ' ' + choice);
    }
  }
});

test('2.40 the balance of a chapter says that a coup ended the rule of the Sejm, on the path L too', () => {
  for (const chapterPath of ['S', 'L']) {
    for (const [lang, nat, army] of [
      ['pl', 'narodowcy przejęli władzę w zamachu stanu i rządzą bez kontroli Sejmu', 'wojskowi obalili rząd w zamachu stanu i rządzą bez kontroli Sejmu'],
      ['en', 'the nationalists seized power in a coup and govern without the control of the Sejm', 'the military overthrew the government in a coup and govern without the control of the Sejm']]) {
      const {Q, S} = january1931(lang);
      S.chapter_two.path = chapterPath;
      assert.doesNotMatch(PolishSecurity.chapterTwoRepublicVerdict(Q), /zamachu stanu|in a coup/);
      impose(S, NAT);
      assert.equal(PolishSecurity.chapterTwoRepublicVerdict(Q), nat);
      impose(S, ARMY);
      assert.equal(PolishSecurity.chapterTwoRepublicVerdict(Q), army);
    }
  }
});

test('2.40 the opening of chapter II says in a whole Polish sentence what Piłsudski holds under the agreement', () => {
  for (const [variant, sentence] of [['military_function', 'Na mocy porozumienia Piłsudski pełni funkcję wojskową pod kontrolą cywilną.'],
    ['inspectorate', 'Na mocy porozumienia Piłsudski kieruje niezależnym inspektoratem ze swobodniejszymi nominacjami.'],
    ['pils_premier', 'Na mocy porozumienia Piłsudski jest premierem legalnego gabinetu.']]) {
    const {Q, S} = january1931('pl');
    S.agreements.fixture = {id: 'fixture', status: 'active', variant};
    S.actors.pilsudski.agreement_id = 'fixture';
    PolishSecurity.chapterTwoOpeningView(Q);
    assert.ok(Q.pl_c2_o_pils.startsWith(sentence + ' Nastroje w wojsku: '), Q.pl_c2_o_pils);
  }
});

test('2.40 the results of the election: the Stronnictwo Ludowe is no joint list, and a joint list has its Polish name', () => {
  for (const [lang, name] of [['pl', 'Lewica w obronie Republiki'], ['en', 'The Left in Defence of the Republic']]) {
    const {engine, Q} = june1935(lang);
    const show = () => engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
    const lists = Q.sejm_results.at(-1).lists, joint = lists.find(l => l.members.length > 1);
    assert.deepEqual([joint.name, joint.name_pl], ['The Left in Defence of the Republic', 'Lewica w obronie Republiki']);
    joint.vote_share = 60;
    show();
    assert.equal(Q.pl_joint_lists_display, name);
    assert.equal(Q.sejm_largest_lists, name);
    joint.merged = true;
    show();
    assert.equal(Q.pl_joint_lists_display, '', 'one party, not a joint list');
  }
});

test('2.40 the formation after an imposed cabinet: „Rząd narodowców upadł.”, „Rząd wojskowy upadł.”', () => {
  for (const [record, name] of [[NAT, 'Rząd narodowców'], [ARMY, 'Rząd wojskowy']]) {
    const {Q, S} = june1935('pl');
    impose(S, record);
    S.cabinet.imposed = null;
    S.negotiation = {context: {reason: 'cabinet_fall'}};
    assert.equal(PolishGovernment.formationIntro(Q).why, name + ' upadł. Do czasu powołania nowego rządu pełni obowiązki jako rząd tymczasowy.');
    S.negotiation.context.reason = 'post_election';
    assert.ok(PolishGovernment.formationIntro(Q).why.endsWith('urzęduje dotychczasowy ' + name.replace('Rząd', 'rząd') + '.'));
  }
});

test('2.40 (W4 B) the plot of the national democrats: 0.0015 for each point of the agitation, at most 0.06 a month', () => {
  dendry.loadRules();
  assert.deepEqual([PolishSecurity.NAT.per_point, PolishSecurity.NAT.chance_max], [0.0015, 0.06]);
});

test('2.40 the top bar in a civil war names the cabinet on the other side in its Polish case', () => {
  const bar = (lang, record) => {
    const {Q, S} = january1931(lang);
    if (record) impose(S, record);
    S.chapter_three.revolution = {status: 'war', front: 'even', kpp_path: false, ludowcy: false, cards: {}};
    PolishTopbar.overviewView(Q);
    return Q.pl_top_cabinet;
  };
  assert.match(bar('pl'), / w wojnie z rządem Walerego Sławka$/);
  assert.match(bar('pl', NAT), / w wojnie z rządem narodowców$/);
  assert.match(bar('pl', ARMY), / w wojnie z rządem wojskowym$/);
  assert.match(bar('en'), /, at war with the government of Walery Sławek$/);
  assert.match(bar('en', NAT), /, at war with the National Government$/);
});
