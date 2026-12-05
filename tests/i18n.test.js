'use strict';

// The Polish version of the game (decisions 1A–7A of 4 October 2026). The English scenes are the only copy of the game
// logic; tools/i18n/build.cjs builds out/html/game_pl.json from them and the translation files in source/i18n/pl/.
// These tests check the translation files, that the Polish game keeps the logic of the English one, the language
// helpers of the rules, the translated screens and that both languages play the same game.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { convertJSONToGame } = require('dendrynexus/lib/engine');
const dendry = require('./helpers/dendry.js');
const strategies = require('./helpers/strategies.js');
const i18n = require('../tools/i18n/build.cjs');

// Plain text of displayed content.
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
// English words that do not occur in the Polish texts.
const ENGLISH = /\b(the|and|of|with|is|are|from|this|that|for|has|have|will|not|month|months|cabinet|government|party)\b/i;
const englishLeft = text => text.split('\n').filter(line => ENGLISH.test(line.replace(/<span[^>]*>|<\/span>/g, '')));

// The scenes translated so far, part by part; each must stay complete.
const COMPLETE = ['scenes/root.scene.dry', 'scenes/main.scene.dry', 'scenes/status.scene.dry', 'scenes/polish_opening_state.scene.dry',
  'scenes/polish_discard.scene.dry', 'qdisplays/month.qdisplay.dry', 'qdisplays/dissent.qdisplay.dry', 'qdisplays/relationships.qdisplay.dry',
  'qdisplays/strength.qdisplay.dry', 'qdisplays/loyalty.qdisplay.dry', 'qdisplays/militancy.qdisplay.dry',
  'qdisplays/coalition_dissent.qdisplay.dry', 'qdisplays/taxation.qdisplay.dry',
  // Part 2: the Library, elections, the Marshal and the President, the formation and the relation to the government.
  'scenes/library.scene.dry', 'scenes/post_event.scene.dry', 'scenes/sejm_election.scene.dry', 'scenes/sejm_election_result.scene.dry',
  'scenes/election_simulation.scene.dry', 'scenes/election_algorithm.scene.dry', 'scenes/polish_speaker_election.scene.dry',
  'scenes/polish_presidential_sequence.scene.dry', 'scenes/polish_cabinet_formation.scene.dry', 'scenes/polish_government_support.scene.dry', 'scenes/polish_coalition_affairs.scene.dry',
  'scenes/polish_government_response.scene.dry', 'scenes/polish_list_agreement.scene.dry', 'scenes/polish_event_router.scene.dry',
  'scenes/polish_advisor_commit.scene.dry', 'scenes/cancel_advisor_action.scene.dry', 'scenes/easy_discard.scene.dry',
  'scenes/polish_incompatible_save.scene.dry', 'scenes/return.scene.dry', 'scenes/set_next_election_time.scene.dry',
  // Part 3: the party cards and agendas, the advisers, the trade unions, strikes and the KPP.
  ...['direction', 'main_opponent', 'pils_influence', 'form_of_power', 'electoral_base', 'slavic_autonomy', 'jewish_cooperation',
    'ussr_position', 'economic_program', 'dues', 'militia', 'media', 'organizations', 'unity', 'advisers']
    .map(id => 'scenes/party_affairs/polish_party_' + id + '.scene.dry'),
  'scenes/party_affairs/inter_party_relationships.scene.dry', 'scenes/polish_party_agenda.scene.dry',
  'scenes/polish_union_agenda.scene.dry', 'scenes/polish_strike_offer.scene.dry', 'scenes/polish_strike_steps.scene.dry', 'scenes/polish_event_strike_1923.scene.dry',
  'scenes/polish_event_strike_response.scene.dry', 'scenes/polish_event_strike_rejection.scene.dry', 'scenes/polish_event_faction_split.scene.dry',
  ...['arciszewski', 'czapinski', 'daszynski', 'drobner', 'dubois', 'jaworowski', 'malinowski', 'moraczewski', 'niedzialkowski', 'perl',
    'prochnik', 'puzak', 'zaremba', 'ziemiecki'].map(id => 'scenes/advisors/' + id + '.scene.dry'),
  // Part 4: the government cards, the projects, the economy, the budget and the bill D.
  ...['labor_rights', 'social_welfare', 'public_works', 'finance', 'currency', 'investment', 'industry', 'agriculture', 'land', 'education',
    'minority_schools', 'heritage', 'interior', 'justice', 'military', 'pils_agreement'].map(id => 'scenes/government_affairs/polish_gov_' + id + '.scene.dry'),
  'scenes/polish_budget_package.scene.dry', 'scenes/polish_unemployment_bill.scene.dry', 'scenes/polish_constitution_project.scene.dry',
  'scenes/polish_legislative_initiative.scene.dry', 'scenes/polish_legislative_initiative_state.scene.dry', 'scenes/polish_initiative_vote.scene.dry',
  // Z — 1.45: the cards of the bills.
  ...['unemployment', 'labor_inspection', 'progressive_tax', 'public_works', 'workers_housing', 'tenants', 'old_age', 'army_oversight', 'secular_school',
    'autonomy', 'land_reform', 'abortion'].map(id => 'scenes/polish_bill_' + id + '.scene.dry'), 'scenes/polish_constitution_vote.scene.dry',
  'scenes/polish_parliament_army_oversight.scene.dry', 'scenes/polish_event_stabilization.scene.dry', 'scenes/polish_event_credit_crisis.scene.dry',
  'scenes/polish_event_austerity_1926.scene.dry',
  // Part 5: politics, security, the coup, the chapter report and the headings of the Credits (their lists stay original, 7A).
  'scenes/polish_event_cabinet_1922.scene.dry', 'scenes/polish_event_pils_criticism.scene.dry', 'scenes/polish_event_niewiadomski_cult.scene.dry',
  'scenes/polish_event_assassination_response.scene.dry', 'scenes/polish_event_coup.scene.dry', 'scenes/polish_chapter_report.scene.dry',
  'scenes/credits.scene.dry'];

test('Tłumaczenia: każdy wpis ma swoją angielską linię, a pliki kompletne nie mają braków', () => {
  const cov = i18n.coverage('pl');
  for (const [file, c] of Object.entries(cov)) {
    assert.ok(!c.noSource, `${file}: the source file exists`);
    assert.deepEqual(c.stale, [], `${file}: entries whose English line has changed`);
    if (c.status === 'complete') assert.deepEqual(c.missing, [], `${file}: untranslated lines`);
  }
  for (const file of COMPLETE) assert.equal(cov[file] && cov[file].status, 'complete', `${file} is complete`);
});

// Z — 0.80 (decision 4A and the user's notes of 20 X 2026): outside the Library the Polish texts keep the player in the period —
// no notes of the workshop (test profiles, simplifications, section numbers, the German original) — and name the Society of
// the Workers' University in full; the abbreviation TUR stays only in the titles of cards.
test('Immersja 0.80: polskie teksty scen bez uwag warsztatowych, a TUR tylko w tytułach kart', () => {
  const META = /profil\w* testow|uproszczeni|\(Z — |\bM\d\d\b|referencj\w* techniczn|kalendarz\w* prawn\w* gry|alternatyw\w* gry|syntetyczn|\bw tej grze\b|zatwierdzon\w* (przybliżen|wynik)|niemieck\w* (progów|scenariusz)|nie jest (w tym rozdziale )?modelowan|\(\d+\.\d+\)/i;
  const CODE = /^\s*(Q\.|Q\[|S\.|var |const |let |if \(|\}|'|"|return|function|PolishRules|\(|\/\/)/;
  const root = path.join(__dirname, '..', 'source', 'i18n', 'pl', 'scenes');
  const files = fs.readdirSync(root, { recursive: true }).filter(f => f.endsWith('.json') && !/library|credits/.test(f));
  const meta = [], tur = [];
  for (const file of files) {
    for (const value of Object.values(JSON.parse(fs.readFileSync(path.join(root, file), 'utf8')).lines)) {
      if (!value || CODE.test(value)) continue;
      if (META.test(value)) meta.push(file + ': ' + value.slice(0, 120));
      if (/\bTUR\b/.test(value) && !/^(title:|= )/.test(value.trim())) tur.push(file + ': ' + value.slice(0, 120));
    }
  }
  assert.deepEqual(meta, [], 'notes of the workshop in the Polish scenes');
  assert.deepEqual(tur, [], 'the abbreviation TUR outside the titles of cards');
  assert.ok(files.length > 90, 'the Polish scenes are read');
});

// Z — 0.83 (the user's notes of 24 X 2026): the opening page tells the situation in the voice of the game, without notes on the Library,
// approximations, actions or rules. Z — 1.63 (decisions 1A, 2A of 5 XII 2026): the game opens in July 1922, after the dispute of the summer
// over the cabinet, with the cabinet of Nowak and PPS outside it.
test('Otwarcie 0.83 (1.63): dwie strony otwarcia bez uwag o Bibliotece, przybliżeniach i akcjach; spór o rząd latem 1922 i rząd Nowaka', () => {
  const root = path.join(__dirname, '..', 'source', 'i18n', 'pl', 'scenes', 'root.scene.json');
  const lines = Object.values(JSON.parse(fs.readFileSync(root, 'utf8')).lines);
  // Z — 1.66 (decision 1A of 5 XII 2026): the page says who governs, that PPS is in opposition, what the constitution gives the Sejm
  // and what follows the election, without the dispute of the summer and without the Senate.
  const at = lines.findIndex(v => /^Jest połowa 1922 roku\. Premierem jest bezpartyjny krakowski konserwatysta Julian Nowak, na czele rządu fachowców; jego gabinet to kompromis Naczelnika Państwa Józefa Piłsudskiego z Sejmem\.$/.test(v));
  assert.ok(at >= 0, 'the opening page');
  const page = lines.slice(at, at + 3).join(' ');
  assert.match(page, /\*\*PPS jest w opozycji: nie wchodzimy do rządu Nowaka i nie wiążemy się z nim żadnym porozumieniem\.\*\*/);
  assert.match(page, /Od 1921 roku Polska ma konstytucję marcową, która daje dużą władzę Sejmowi: to on uchwala ustawy i może odwołać rząd\. W pełni zacznie działać po wyborach do Sejmu 5 listopada 1922 roku\. Nowy parlament wybierze wtedy prezydenta, który zastąpi Naczelnika Państwa\./);
  assert.doesNotMatch(page, /Senat|Korfant|Śliwińsk|[Cc]eny/);
  assert.doesNotMatch(page, /Bibliote|przybliżen|zwykłych zasad|a nie prezydentem|akcji|nadal|Ponikowsk|stycz/);
  // The second page ("July 1922") opens the play without repeating the offices and the rules.
  const second = lines.findIndex(v => /^Do wyborów zostały cztery miesiące\./.test(v));
  assert.ok(second > at);
  assert.doesNotMatch(lines.slice(second, second + 2).join(' '), /Premier:|akcj|agend|Kampania zaczyna się/);
});

test('Wersja polska: te same sceny, jakości i logika co angielska', () => {
  const en = JSON.parse(fs.readFileSync(path.join(dendry.ROOT, 'out', 'game.json'), 'utf8'));
  let pl;
  // The conversion builds every script of the Polish game, so a broken translated script fails here.
  convertJSONToGame(fs.readFileSync(path.join(dendry.ROOT, 'out', 'html', 'game_pl.json'), 'utf8'), (error, game) => {
    if (error) throw error;
    pl = game;
  });
  assert.deepEqual(Object.keys(pl.scenes).sort(), Object.keys(en.scenes).sort());
  assert.deepEqual(Object.keys(pl.qualities).sort(), Object.keys(en.qualities).sort());
  assert.deepEqual(Object.keys(pl.qdisplays).sort(), Object.keys(en.qdisplays).sort());
  // Everything but the texts and the scripts that write texts is identical: conditions, jumps, options, tags, limits.
  const TEXT = new Set(['title', 'subtitle', 'unavailableSubtitle', 'content', 'onArrival', 'onDeparture', 'onDisplay']);
  const logic = scene => JSON.parse(JSON.stringify(scene, (key, value) => (TEXT.has(key) ? undefined :
    typeof value === 'function' ? value.source : value)));
  const enGame = (() => { let g; convertJSONToGame(JSON.stringify(en), (e, r) => { g = r; }); return g; })();
  for (const id of Object.keys(en.scenes)) assert.deepEqual(logic(pl.scenes[id]), logic(enGame.scenes[id]), `scene ${id}`);
});

test('Język reguł: wybór tekstu, odmiana liczebników, przecinek i daty', () => {
  const rules = dendry.loadRules();
  try {
    rules.setLanguage('pl');
    assert.equal(rules.getLanguage(), 'pl');
    assert.equal(rules.L('Opposition', 'opozycja'), 'opozycja');
    assert.deepEqual([1, 2, 4, 5, 12, 14, 22, 25, 112].map(n => rules.plural(n, 'miesiąc', 'miesiące', 'miesięcy')),
      ['miesiąc', 'miesiące', 'miesiące', 'miesięcy', 'miesięcy', 'miesięcy', 'miesiące', 'miesięcy', 'miesięcy']);
    assert.equal(rules.plural(1.5, 'miesiąc', 'miesiące', 'miesięcy', 'miesiąca'), 'miesiąca');
    assert.equal(rules.num(0.5, 1), '0,5');
    assert.equal(rules.num(12.25), '12,25');
    assert.equal(rules.monthYear(51), 'marzec 1926');
    assert.equal(rules.monthYear(51, 'gen'), 'marca 1926');
    assert.equal(rules.monthYear(51, 'loc'), 'marcu 1926');
    assert.equal(rules.dateText('1928-02-19'), '19 lutego 1928');
    rules.setLanguage('en');
    assert.equal(rules.L('Opposition', 'opozycja'), 'Opposition');
    assert.equal(rules.num(0.5, 1), '0.5');
    assert.equal(rules.monthYear(51, 'gen'), 'March 1926');
    assert.equal(rules.dateText('1928-02-19'), '19 February 1928');
  } finally {
    rules.setLanguage('en');
  }
});

test('Pilotaż: ekran tytułowy, strona miesiąca i pasek boczny po polsku', () => {
  const errors = dendry.watchEngineErrors();
  const engine = dendry.createEngine(1922, 'pl');
  assert.match(flat(engine.ui.paragraphs), /PPS: historia alternatywna/);
  // Z — 1.47: the start menu offers the chapters; the third is in preparation.
  assert.deepEqual(engine.getCurrentChoices().map(c => flat(c.title)).slice(0, 5), ['Rozdział I: od lipca 1922', 'Rozdział II: Rzeczpospolita po zamachu, maj 1926', 'Rozdział III', 'Symulacja wyborów', 'Twórcy i licencje']);
  dendry.choose(engine, 'root.start');
  assert.match(flat(engine.ui.paragraphs), /Polska, lipiec 1922/);
  dendry.choose(engine, 'root.1928_main');
  // Z — 1.66 (decision 2): first the event of Piłsudski's speech, which PPS may leave without a reaction.
  assert.match(flat(engine.ui.paragraphs), /Piłsudski krytykuje parlament/);
  assert.deepEqual(engine.getCurrentChoices().map(c => flat(c.title)).slice(-1), ['Nie reaguj']);
  dendry.choose(engine, 'polish_event_pils_criticism.silent');
  dendry.choose(engine, 'root');
  const month = flat(engine.ui.paragraphs);
  assert.match(month, /Lipiec 1922/);
  assert.deepEqual(englishLeft(month), [], 'the month page');
  const titles = engine.getCurrentChoices().map(c => flat(c.title));
  // Z — 0.60: no separate card for discarding; the three decks are always shown, a closed one cannot be chosen.
  for (const title of ['Sprawy partii', 'Sprawy rządu', 'Parlament']) assert.ok(titles.includes(title), title);
  assert.ok(!titles.includes('Odrzuć kartę'), 'a card is discarded on the card itself');
  // Z — 0.57: the party agenda and the unions are cards of the Party deck, no longer pinned on the month page.
  for (const title of ['Praca partyjna', 'Związki zawodowe: spór']) assert.ok(!titles.includes(title), title);
  // Z — 0.87: the card of the unions is the card of a dispute.
  assert.deepEqual(['polish_party_agenda', 'polish_union_agenda'].map(id => flat(engine.game.scenes[id].title)), ['Praca partyjna', 'Związki zawodowe: spór']);
  // Z — 1.63 (decision 3B): Piłsudski's speech of the summer is answered in the first month. Z — 1.66 (decision 2): as the event B2 before
  // this page, so the Parliament deck holds no card of it.
  assert.ok(!engine._compileChoices(engine.game.scenes['main.parliament']).some(c => c.id === 'polish_event_pils_criticism'), 'B2 is not a card');
  const sidebar = {};
  for (const id of ['status', 'status.politics', 'status.government', 'status.economy', 'status.paramilitaries', 'status.polls']) {
    const scene = engine.game.scenes[id];
    engine._runActions(scene.onArrival);
    sidebar[id] = flat(engine._makeDisplayContent(scene.content, true));
    assert.deepEqual(englishLeft(sidebar[id]), [], `sidebar ${id}`);
  }
  assert.match(sidebar.status, /Środki partii: 3,9\s*\nWpływy ze składek co miesiąc: 0,2\s*\n/, 'Z — 1.29: the Polish sidebar shows the money of the party without the unit R; Z — 1.19: the monthly dues; Z — 1.64: a ninth of a collection');
  // Z — 1.61 (decision 6): the government is on the State tab.
  assert.match(sidebar['status.government'], /Głowa państwa: Józef Piłsudski — Naczelnik Państwa/);
  assert.doesNotMatch(sidebar.status, /Głowa państwa|Cele rozdziału|Kierunek:/, 'Z — 1.61 (decisions 5, 6 and 8): no government, goals or line on the Party tab');
  // Z — 0.65: the sidebar gives only the number of MPs; the share of seats stays in the Library.
  assert.match(sidebar['status.politics'], /\nPPS: 35 posłów ?\n/);
  assert.match(sidebar['status.politics'], /\nPSL Piast: 99 posłów ?\n/);
  assert.doesNotMatch(sidebar['status.politics'], /mandatów/);
  assert.match(sidebar['status.economy'], /Budżet: 4\b(?! B)/); // Z — 1.29: without the unit B in Polish
  // The top bar (7 XI 2026): bars and scales are drawn from markers in the lines, and the relations are in the Party tab.
  const plain = id => sidebar[id].replace(/<[^>]*>/g, '');
  // Z — 1.61 (decision 10A): the police left the State tab, which begins with the army.
  assert.doesNotMatch(plain('status.paramilitaries'), /Policja|posłuszna rządowi/);
  assert.match(plain('status.paramilitaries'), /(?:^|\n)\s*Wojsko ?\n/);
  assert.match(plain('status'), /PSL Wyzwolenie: przyjazne/);
  // Z — 1.61 (decision 3C): the relation with Piłsudski among the relations, in the same words.
  assert.match(plain('status'), /Józef Piłsudski: ciepłe/);
  assert.deepEqual(errors, []);
});

// Z — 0.52: the advisers are shown as the Central Executive Committee (CKW). Z — 1.43 (the user's note of 28 XI 2026): the month
// page has no column of the Committee; the Party tab lists its members with their currents, in both languages.
// Z — 1.61 (decision 7 of 5 XII 2026): only the name and the current, without the short biography.
test('Centralny Komitet Wykonawczy: zakładka Partia (Z — 1.43) lists the members with their currents, without biographies since 1.61, in both languages', () => {
  for (const [lang, head, line, bio] of [['en', 'Central Executive Committee', 'Ignacy Daszyński — The Centre of PPS', 'Provisional People’s Government'],
    ['pl', 'Centralny Komitet Wykonawczy', 'Ignacy Daszyński — Centrum PPS', 'Tymczasowego Rządu Ludowego']]) {
    const engine = dendry.startGame(1922, lang);
    try {
      const scene = engine.game.scenes.status;
      engine._runActions(scene.onArrival);
      const text = flat(engine._makeDisplayContent(scene.content, true)).replace(/<[^>]*>/g, '');
      assert.ok(text.includes(head), head);
      assert.ok(text.includes(line), line);
      assert.ok(!text.includes(bio), 'no biography');
      assert.ok(text.indexOf(head) > text.indexOf('Piłsudczycy'), 'under the factions');
    } finally {
      globalThis.PolishRules.setLanguage('en');
    }
  }
});

// Z — 0.53: the present choice of a stance card opens its description with a bold label, in both languages.
test('Obecna linia: opis obecnego wyboru zaczyna się od pogrubionej etykiety w obu językach', () => {
  const errors = dendry.watchEngineErrors();
  const labels = {en: 'Present line', pl: 'To nasza obecna linia.'};
  const strong = c => (c == null || typeof c === 'string' ? [] : Array.isArray(c) ? c.flatMap(strong) : c.type === 'emphasis-2' ? [flat(c.content)] : strong(c.content));
  for (const lang of ['en', 'pl']) {
    const engine = dendry.startGame(1922, lang);
    engine.state.currentHands.main = [{id: 'polish_party_pils_influence', title: 'polish_party_pils_influence'}];
    engine.playCard('polish_party_pils_influence');
    const choices = engine.getCurrentChoices();
    assert.deepEqual(strong(choices.find(c => c.id === 'polish_party_pils_influence.conditional').subtitle), [labels[lang]], `${lang}: the present line`);
    assert.deepEqual(strong(choices.find(c => c.id === 'polish_party_pils_influence.support').subtitle), [], `${lang}: another line has no label`);
  }
  globalThis.PolishRules.setLanguage('en');
  assert.deepEqual(errors, []);
});

test('Ta sama rozgrywka w obu językach: strategia N-C do grudnia 1923 daje identyczny stan gry', () => {
  const run = lang => strategies.runCampaign('N_C', 8001, { lang, stopWhen: Q => Q.time >= 24 });
  const en = run('en');
  const pl = run('pl');
  dendry.loadRules().setLanguage('en');
  assert.equal(pl.stuck, null);
  assert.equal(en.stuck, null);
  assert.deepEqual(clone(pl.engine.state.qualities.S), clone(en.engine.state.qualities.S));
});

// Decision 5A guarded over the whole chapter: every strategy of the test suite, to its end (the election or the coup),
// leaves the same state S in both languages, and the Polish run shows no English line.
test('Ta sama rozgrywka w obu językach: każda strategia do końca rozdziału, bez angielskich tekstów', () => {
  for (const name of Object.keys(strategies.STRATEGIES)) {
    const shown = [];
    const en = strategies.runCampaign(name, 8001, { lang: 'en' });
    const pl = strategies.runCampaign(name, 8001, { lang: 'pl', setup: engine => {
      const display = engine.ui.displayContent;
      engine.ui.displayContent = function(content) { shown.push(...englishLeft(flat(content))); return display.apply(this, arguments); };
    } });
    dendry.loadRules().setLanguage('en');
    assert.equal(pl.stuck, null, `${name}: the Polish run is stuck`);
    assert.equal(pl.engine.state.qualities.S.chapter.status, 'ended', `${name}: the Polish run reaches the end of the chapter`);
    assert.deepEqual(clone(pl.engine.state.qualities.S), clone(en.engine.state.qualities.S), `${name}: the same state in both languages`);
    assert.deepEqual([...new Set(shown)], [], `${name}: English lines on the Polish screens`);
  }
});

const clone = value => JSON.parse(JSON.stringify(value));
