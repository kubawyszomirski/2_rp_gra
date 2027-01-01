'use strict';

// Z — 2.41, part F (31 XII 2026): the historical sentences corrected after the sources (PL-FACTS-2.41), where the text depends on the date and on the
// state of the game: the rents, the insurance for old age after the act of 1933, the strike of the crisis years, the radio, and the Committee.
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { dendry.loadRules(); errors = dendry.watchEngineErrors(); });
afterEach(() => { PolishRules.setLanguage('en'); assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'); });

const ROOT = path.join(__dirname, '..');
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const tidy = text => text.replace(/<[^>]*>/g, '').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim();
const local = id => String(id).replace(/^.*\./, '');
const ids = engine => (engine.getCurrentChoices() || []).map(c => local(c.id));
const option = (engine, id) => (engine.getCurrentChoices() || []).find(c => local(c.id) === id);
const title = (engine, id) => tidy(flat(option(engine, id).title));
const line = (engine, id) => { const c = option(engine, id); return tidy(flat(c.canChoose === false && c.unavailableSubtitle ? c.unavailableSubtitle : c.subtitle)); };
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => local(c.id) === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => tidy(flat(engine.ui.paragraphs));
const T = (y, m) => PolishRules.timeOf(y, m);
const quietly = fn => { const log = console.log; console.log = () => {}; try { return fn(); } finally { console.log = log; } };
const clone = x => JSON.parse(JSON.stringify(x));
const saved = {};
const start = (file, key) => {
  if (!saved[key]) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', file), 'utf8'), box);
    saved[key] = box.window[key];
  }
  return saved[key];
};
const wrap = engine => ({engine, Q: engine.state.qualities, S: engine.state.qualities.S});
const opened = (engine, scene) => {
  engine.goToScene(scene);
  choose(engine, 'begin');
  const c = wrap(engine);
  c.S.party_orgs.cash = 6;
  delete c.S.cooldowns.sanacja_stance;
  return c;
};
// June 1935: Piłsudski is dead, the cabinet of Walery Sławek governs, PPS is in opposition.
const june1935 = (lang = 'pl') => opened(dendry.restoreState(start('chapter4_start.js', 'PL_CHAPTER4_START'), lang), 'polish_chapter_four');
// January 1931: Piłsudski lives, the same premier, PPS is in opposition.
const january1931 = (lang = 'pl') => opened(dendry.restoreState(start('chapter3_start.js', 'PL_CHAPTER3_START'), lang), 'polish_chapter_three');
const lies = (c, id) => Object.assign(PolishProjects.lawCardRecord(c.S, id), {window_from: c.Q.time, window_until: c.Q.time + 3});
const billCard = (c, id) => { lies(c, id); PolishProjects.billCardView(c.Q, id); return c.Q; };

test('2.41 F: the rents rise until 1929, are back at the old level in the 1930s, and are lowered for a time by the sanacja from December 1935', () => {
  const c = january1931('pl');
  c.Q.time = T(1928, 5);
  assert.match(billCard(c, 'tenants').pl_bill_intro, /^Czynsze rosną niemal co kwartał, a po dwóch niezapłaconych ratach właściciel może żądać eksmisji rodziny\./);
  c.Q.time = T(1931, 2);
  assert.match(billCard(c, 'tenants').pl_bill_intro, /^Po latach podwyżek czynsze wróciły do poziomu sprzed wojny,/);
  const late = june1935('pl');
  late.Q.time = T(1936, 2);
  assert.match(billCard(late, 'tenants').pl_bill_intro, /^Rząd obniżył czynsze tylko na pewien czas\./);
  // Without the sanacja in power in December 1935 there was no such decree.
  for (const cabinet of late.S.history.cabinets.concat([late.S.cabinet])) cabinet.sanacja = false;
  assert.match(billCard(late, 'tenants').pl_bill_intro, /^Po latach podwyżek czynsze wróciły/);
});

test('2.41 F: after the insurance act of 1933 the bill on old age speaks of the farm workers, and the boards of the sickness funds are gone', () => {
  const c = january1931('pl');
  assert.match(billCard(c, 'old_age').pl_bill_intro, /^Robotnik, który nie może już pracować, zostaje bez środków do życia/);
  assert.equal(c.Q.pl_bill_o1_show, 1);
  c.S.chapter_three.insurance = {choice: 'good', t: T(1933, 3)};
  c.Q.time = T(1933, 6);
  assert.match(billCard(c, 'old_age').pl_bill_intro, /^Ustawa z 1933 roku ubezpiecza na starość robotników poza rolnictwem, ale robotników rolnych nie\./);
  assert.equal(c.Q.pl_bill_o1_show, 0);
  assert.match(c.Q.pl_bill_file_line, /Robotnicy rolni, którzy nie mogą już pracować/);
});

test('2.41 F: in the years of falling prices the one-day strike is against the cuts of wages', () => {
  const c = january1931('pl');
  billCard(c, 'progressive_tax');
  assert.equal(c.Q.pl_bill_o1_title, 'Wzywamy związki do jednodniowego strajku powszechnego przeciw obniżkom płac');
  c.Q.time = T(1929, 6);
  billCard(c, 'progressive_tax');
  assert.equal(c.Q.pl_bill_o1_title, 'Wzywamy związki do jednodniowego strajku powszechnego przeciw drożyźnie');
});

test('2.41 F: the radio is built before August 1925, taken over later, and from 1936 brought to the villages when the sanacja has bought it', () => {
  const c = june1935('pl'), at = t => { c.Q.time = t; PolishProjects.cardView(c.Q, 'heritage_restoration'); return c.Q.pl_gc_radio_title; };
  assert.equal(at(T(1925, 7)), 'Zbuduj publiczne radio');
  assert.equal(at(T(1925, 8)), 'Przejmij Polskie Radio na własność państwa');
  assert.equal(at(T(1935, 12)), 'Przejmij Polskie Radio na własność państwa');
  assert.equal(at(T(1936, 1)), 'Ustaw głośniki radiowe w świetlicach i na wsi');
  for (const cabinet of c.S.history.cabinets.concat([c.S.cabinet])) cabinet.sanacja = false;
  assert.equal(at(T(1936, 1)), 'Przejmij Polskie Radio na własność państwa');
});

test('2.41 F: under the rule of the sanacja Moraczewski is no candidate of the Piłsudczycy for the Committee from 1927 on', () => {
  const c = january1931('pl'), {Q, S} = c;
  S.actors.pps.ckw = {seats: ['pilsudczycy', 'pilsudczycy', 'pilsudczycy'], since: 1};
  S.chapter_two = Object.assign({}, S.chapter_two, {path: 'S'});
  for (const id of ['jaworowski', 'moraczewski', 'ziemiecki', 'malinowski']) delete Q[id + '_left_adviser_pool'];
  PolishParty.ckwPortraits(Q);
  assert.equal(Q.moraczewski_advisor, 0);
  S.chapter_two.path = 'L';
  PolishParty.ckwPortraits(Q);
  assert.equal(Q.moraczewski_advisor, 1);
});

test('2.41: the election of the Marshal shows no lone zero for a candidate nobody may back, and no space before a full stop', () => {
  const c = opened(dendry.restoreState(start('chapter3_start.js', 'PL_CHAPTER3_START'), 'pl'), 'polish_chapter_three'), {engine, S} = c;
  S.parliament.speaker = null;
  S.parliament.speaker_elections = [];
  S.parliament.speaker_pending = true;
  c.Q.pl_speaker_fc_daszynski = '';
  engine.goToScene('polish_speaker_election');
  const text = JSON.stringify(engine.getCurrentChoices() || []) + page(engine);
  assert.doesNotMatch(text, /[.!?] 0( |"|$)/);
  assert.doesNotMatch(text, / \./);
});

test('2.41: in the Polish cards no space stands between a conditional text and the full stop or the comma after it', () => {
  const bad = [], walk = dir => fs.readdirSync(dir, {withFileTypes: true}).forEach(e => {
    const file = path.join(dir, e.name);
    if (e.isDirectory()) walk(file);
    else if (/\.scene\.json$/.test(e.name) && / \?\][.,;]/.test(fs.readFileSync(file, 'utf8'))) bad.push(e.name);
  });
  walk(path.join(ROOT, 'source/i18n/pl/scenes'));
  assert.deepEqual(bad, []);
});

test('2.41: the stance towards the rule of the sanacja shows no lone zero when the option changes nothing more', () => {
  const c = opened(dendry.restoreState(start('chapter3_start.js', 'PL_CHAPTER3_START'), 'pl'), 'polish_chapter_three'), {engine} = c;
  engine.goToScene('polish_party_sanacja_stance');
  const text = (engine.getCurrentChoices() || []).map(x => tidy(flat(x.subtitle))).join('\n');
  assert.match(text, /PPS trzyma się swojego kursu/);
  assert.doesNotMatch(text, /[.!?] 0(\s|$)/);
});
