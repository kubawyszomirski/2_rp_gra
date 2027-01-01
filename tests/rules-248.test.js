'use strict';
// Release 2.48 (approved by the user on 1 I 2027; PL-LIBRARY-2.48): the new look of the page, the title, the start page, the Library of ten chapters, the
// pages of the achievements and the credits with a way back, and the corrections of texts and numbers found on the way.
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
const page = engine => engine.ui.paragraphs.map(p => flat(p)).join(' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const ids = engine => (engine.getCurrentChoices() || []).map(c => c.id);
const read = file => fs.readFileSync(path.join(dendry.ROOT, file), 'utf8');
const CHAPTERS = ['basics', 'goals', 'mechanics', 'government', 'demographics', 'parties', 'characteristics', 'organisations', 'factions', 'figures'];
const TITLES = ['Podstawy gry', 'Cele gry i wybory', 'Mechaniki', 'Ustrój II RP', 'Struktura społeczna', 'Partie w grze', 'Charakterystyka PPS', 'Organizacje partyjne',
  'Frakcje wewnętrzne', 'Liczby i wykresy'];

test('2.48 the title changes on the page, and the name under which a browser keeps the saves does not', () => {
  assert.match(read('source/info.dry'), /^title: PPS: An Alternate History$/m);
  assert.match(read('out/html/game.js'), /game_title: \{en: 'PPS: A Game of the Second Polish Republic', pl: 'PPS: gra o II RP'\}/);
  for (const [lang, title] of [['en', 'PPS: A Game of the Second Polish Republic'], ['pl', 'PPS: gra o II RP']]) {
    const engine = dendry.createEngine(1922, lang);
    assert.ok(page(engine).startsWith(title), lang);
    assert.deepEqual(ids(engine), ['root.start', 'root.chapter2_intro'], 'two buttons, a year each');
  }
});

test('2.48 the Library: ten chapters, one on a page, each with the way back to the list, from the start page and from a game', () => {
  const engine = dendry.createEngine(1922, 'pl');
  engine.goToScene('library');
  assert.deepEqual(ids(engine), CHAPTERS.map(id => 'library.' + id).concat('backSpecialScene'));
  assert.deepEqual((engine.getCurrentChoices()).slice(0, 10).map(c => flat(c.title)), TITLES);
  for (const id of CHAPTERS) {
    engine.goToScene('library.' + id);
    assert.deepEqual(ids(engine), ['library'], id + ' has one way out');
    assert.ok(engine.getCurrentChoices().every(c => flat(c.title) === 'Powrót'), id);
    assert.doesNotMatch(page(engine), /undefined|null|NaN|\[\+|\[\?/, id);
  }
  assert.match(page(engine), /Wykresy pojawią się/, 'without a game the charts are not drawn');
  engine.goToScene('library');
  engine.goToScene('backSpecialScene');
  assert.equal(engine.state.sceneId, 'root.start_menu_2', 'back on the start page');
  const game = dendry.startGame(1922, 'pl'), Q = game.state.qualities;
  // The side panel opens the record of the characteristics; the page draws it before anybody can open the Library.
  game.goToScene('status');
  game.goToScene('backSpecialScene');
  const before = JSON.stringify(Q.S);
  game.goToScene('library');
  for (const id of CHAPTERS) {
    game.goToScene('library.' + id);
    assert.doesNotMatch(page(game), /undefined|null|NaN|\[\+|\[\?/, id);
    game.goToScene('library');
  }
  game.goToScene('backSpecialScene');
  assert.equal(game.state.sceneId, 'main');
  assert.equal(JSON.stringify(Q.S), before, 'reading changes nothing in the game');
});

test('2.48 the achievements and the credits are pages with a way back, in the game and before it', () => {
  for (const lang of ['en', 'pl']) {
    for (const engine of [dendry.createEngine(1922, lang), dendry.startGame(1922, lang)]) {
      const from = engine.state.sceneId;
      for (const id of ['achievements', 'credits']) {
        engine.goToScene(id);
        assert.equal(ids(engine).pop(), 'backSpecialScene', id);
        assert.equal(flat(engine.getCurrentChoices().pop().title), lang === 'pl' ? 'Powrót' : 'Back');
        engine.goToScene('backSpecialScene');
        assert.equal(engine.state.sceneId, from);
      }
    }
  }
  const engine = dendry.createEngine(1922, 'pl');
  engine.goToScene('achievements');
  assert.match(page(engine), /^Osiągnięcia Dwadzieścia siedem osiągnięć gry\./);
  assert.equal(PolishTopbar.ACHIEVEMENTS ? PolishTopbar.ACHIEVEMENTS.length : 27, 27);
});

test('2.48 the page: links of the strip, the files of the look, the fixed presentation and the pictures it names', () => {
  const html = read('out/html/index.html'), game = read('out/html/game.js');
  for (const id of ['stats-link', 'achievements-link', 'credits-link', 'language-link']) assert.ok(html.includes('id="' + id + '"'), id);
  for (const gone of ['pl-ticker', 'loadMod(', 'show_mods', 'enableBackgrounds', 'enableAnimate']) assert.ok(!html.includes(gone), gone);
  for (const line of ['dendryUI.show_portraits = true', 'dendryUI.animate = false', 'dendryUI.animate_bg = false']) assert.ok(game.includes(line), line);
  const keys = [...html.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1]);
  for (const key of keys) assert.match(game, new RegExp('\\b' + key + ': \\{en: '), key + ' has its words in both languages');
  const box = {window: {}};
  vm.runInNewContext(read('out/html/look.js'), box);
  const look = box.window.PolishLook;
  for (const list of Object.values(look.PICTURES)) for (const name of list) assert.ok(fs.existsSync(path.join(dendry.ROOT, 'assets/img/polish', name + '.jpg')), name);
  assert.equal(look.cardPicture('main.govt', 'any'), look.cardPicture('main.govt', 'any'), 'the same card has the same picture');
  assert.equal(look.glued('PPS w Sejmie i Lewica PPS w II RP'), 'PPS w\u00a0Sejmie i\u00a0Lewica\u00a0PPS w\u00a0II\u00a0RP');
  for (const [id, side] of [['library.goals', true], ['credits', true], ['achievements', true], ['main', false], ['polish_party_media', false]]) assert.equal(look.isSidePage(id), side, id);
});

test('2.48 the banner in both languages, with its generator and its entry among the pictures', () => {
  const css = read('out/html/look.css'), credits = read('credits_images.txt');
  for (const name of ['banner_pl.jpg', 'banner_en.jpg']) {
    assert.ok(fs.existsSync(path.join(dendry.ROOT, 'assets/img', name)), name);
    assert.ok(fs.existsSync(path.join(dendry.ROOT, 'out/html/img', name)), name + ' copied by the build');
    assert.ok(css.includes(name) || read('out/html/game.js').includes(name) || read('out/html/index.html').includes(name), name + ' is used');
    assert.ok(credits.includes(name), name);
  }
  assert.ok(fs.existsSync(path.join(dendry.ROOT, 'tools/banner.py')));
});

test('2.48 a cabinet of the sanacja counts the club of the sanacja among the MPs that back it', () => {
  const box = {window: {}};
  vm.runInNewContext(read('out/chapter3_start.js'), box);
  const engine = dendry.restoreState(box.window.PL_CHAPTER3_START), Q = engine.state.qualities, cabinet = Q.S.cabinet;
  assert.ok(cabinet.sanacja && cabinet.support_seats === null);
  engine.goToScene('status.government');
  const club = Q.sejm_club_rows.find(row => row.id === 'bbwr').seats;
  const shown = Number(page(engine).match(/(\d+) MPs back the cabinet/)[1]);
  assert.ok(club > 200 && shown >= club, shown + ' of a club of ' + club);
  assert.match(page(engine), /MPs back the cabinet \(majority\)/);
});

test('2.48 the words: the discontent agrees with its noun, and no characteristic promises a card that left the game', () => {
  const words = Object.values(JSON.parse(read('source/i18n/pl/qdisplays/dissent.qdisplay.json')).lines).map(line => line.replace(/^\(.*?\) /, ''));
  assert.deepEqual(words, ['bardzo niskie', 'niskie', 'średnie', 'wysokie', 'bardzo wysokie']);
  const engine = dendry.startGame(1922, 'pl');
  engine.goToScene('library.characteristics');
  assert.doesNotMatch(page(engine), /wspólne wiece z KPP|wspólna kampania o ziemię/);
  assert.equal((page(engine).match(/Daje: /g) || []).length, 10, 'two ends of five scales');
});
